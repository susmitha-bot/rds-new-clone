import jsPDF from "jspdf"
// html2canvas-pro is a maintained fork that supports modern CSS color functions
// (oklch, lab, lch, color()) used by Tailwind v4. The upstream html2canvas v1
// throws "Attempting to parse an unsupported color function 'oklch'".
import html2canvas from "html2canvas-pro"
import { PDFDocument } from "pdf-lib"

// A4 portrait: 210mm x 297mm
const A4_WIDTH_MM = 210
const A4_HEIGHT_MM = 297

/**
 * Clone the given element into an off-screen sandbox so html2canvas sees it at its natural
 * layout (no parent zoom transform, no flex/scroll clipping from the modal's viewport).
 * Returns a cleanup function the caller must invoke after capture.
 */
function mountOffscreenClone(el: HTMLElement): { clone: HTMLElement; cleanup: () => void } {
    const sandbox = document.createElement("div")
    sandbox.style.position = "fixed"
    sandbox.style.left = "-10000px"
    sandbox.style.top = "0"
    sandbox.style.width = "210mm"
    sandbox.style.background = "#ffffff"
    sandbox.style.pointerEvents = "none"
    sandbox.style.zIndex = "-1"

    const clone = el.cloneNode(true) as HTMLElement
    // Strip any shadow/rounding that the wrapper adds; we want a clean A4 on PDF
    clone.style.boxShadow = "none"
    clone.style.borderRadius = "0"
    sandbox.appendChild(clone)
    document.body.appendChild(sandbox)
    return {
        clone,
        cleanup: () => {
            if (sandbox.parentNode) sandbox.parentNode.removeChild(sandbox)
        },
    }
}

/**
 * Slice a potentially-tall canvas into A4-sized page chunks and append each
 * chunk as a new page to the given jsPDF instance. Keeps horizontal scale
 * intact (image fills page width) so text never squishes.
 */
function appendCanvasAsPages(pdf: jsPDF, canvas: HTMLCanvasElement, addFirstPage: boolean) {
    const pxPerMm = canvas.width / A4_WIDTH_MM
    const pageHeightPx = Math.floor(A4_HEIGHT_MM * pxPerMm)
    let y = 0
    let first = true
    // Ignore less than 5px of overflow (sub-pixel artifacts and border rounding)
    // to prevent spawning an entirely blank extra page at the end of the PDF.
    while (y < canvas.height - 5) {
        const chunkHeight = Math.min(pageHeightPx, canvas.height - y)
        const sliceCanvas = document.createElement("canvas")
        sliceCanvas.width = canvas.width
        sliceCanvas.height = chunkHeight
        const ctx = sliceCanvas.getContext("2d")!
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height)
        ctx.drawImage(canvas, 0, y, canvas.width, chunkHeight, 0, 0, canvas.width, chunkHeight)
        const sliceData = sliceCanvas.toDataURL("image/png")

        if (addFirstPage || !first) pdf.addPage()
        const sliceHeightMm = chunkHeight / pxPerMm
        // Anchor at 0,0 with width 210mm; height matches the slice so nothing gets stretched.
        pdf.addImage(sliceData, "PNG", 0, 0, A4_WIDTH_MM, sliceHeightMm, undefined, "FAST")

        y += chunkHeight
        first = false
    }
}

/**
 * Render one or more DOM nodes (each representing the source of an A4 page — or a taller
 * document that should flow across multiple A4 pages) into a single PDF Blob.
 */
async function renderPagesToPdfBlob(pageElements: HTMLElement[]): Promise<Blob> {
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" })
    // jsPDF starts with a blank first page; use a flag so we don't emit an extra blank.
    let hasAnyPage = false

    for (const el of pageElements) {
        const { clone, cleanup } = mountOffscreenClone(el)
        try {
            // Give the cloned subtree a tick to lay out fonts/webfonts before capture
            await new Promise<void>(r => requestAnimationFrame(() => r()))

            const canvas = await html2canvas(clone, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: "#ffffff",
                // Force capture width to the clone's natural width so text is not reflowed
                width: clone.offsetWidth,
                height: clone.offsetHeight,
                windowWidth: clone.offsetWidth,
                windowHeight: clone.offsetHeight,
            })

            appendCanvasAsPages(pdf, canvas, /* addFirstPage */ hasAnyPage)
            hasAnyPage = true
        } finally {
            cleanup()
        }
    }

    return pdf.output("blob")
}

/**
 * Load quote file bytes (from object URL or base64 data URL) so pdf-lib can parse them.
 * Only PDF quote files are merged directly; images are ignored here (caller falls back).
 */
async function loadQuotePdfBytes(source: string): Promise<ArrayBuffer | null> {
    try {
        const res = await fetch(source)
        const contentType = res.headers.get("content-type") || ""
        const blob = await res.blob()
        const isPdf =
            contentType.includes("pdf") ||
            source.toLowerCase().endsWith(".pdf") ||
            source.startsWith("data:application/pdf")
        if (!isPdf) return null
        return await blob.arrayBuffer()
    } catch (e) {
        console.error("Failed to load quote PDF bytes:", e)
        return null
    }
}

/**
 * Build a single merged PDF consisting of:
 *   1. The purchase-order page(s) rendered from the given root DOM node
 *   2. The pages of an optionally attached quote PDF
 *
 * Returns a Blob suitable for download or print.
 */
export async function buildMergedPurchaseOrderPdf(
    poRoot: HTMLElement,
    quoteFile?: { name?: string; url?: string; base64?: string } | null,
): Promise<Blob> {
    // Each A4 "page" in the PO form has the classes: w-[210mm] min-h-[297mm]
    // We prefer those if found; otherwise fall back to the root node itself.
    const pageNodes = Array.from(
        poRoot.querySelectorAll<HTMLElement>(".w-\\[210mm\\].min-h-\\[297mm\\], .po-print-page"),
    )
    const pages: HTMLElement[] = pageNodes.length > 0 ? pageNodes : [poRoot]

    const poPdfBlob = await renderPagesToPdfBlob(pages)
    const poPdfBytes = await poPdfBlob.arrayBuffer()

    const merged = await PDFDocument.create()
    const poDoc = await PDFDocument.load(poPdfBytes)
    const poPages = await merged.copyPages(poDoc, poDoc.getPageIndices())
    poPages.forEach(p => merged.addPage(p))

    const quoteSource = quoteFile?.base64 || quoteFile?.url
    if (quoteSource) {
        const quoteBytes = await loadQuotePdfBytes(quoteSource)
        if (quoteBytes) {
            try {
                const quoteDoc = await PDFDocument.load(quoteBytes)
                const quotePages = await merged.copyPages(quoteDoc, quoteDoc.getPageIndices())
                quotePages.forEach(p => merged.addPage(p))
            } catch (e) {
                console.error("Failed to embed quote PDF; continuing without it:", e)
            }
        }
    }

    const mergedBytes = await merged.save()
    return new Blob([mergedBytes as unknown as BlobPart], { type: "application/pdf" })
}

/**
 * Download a blob with a given filename.
 */
export function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    // Revoke after a tick so Safari can still read it
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Open a PDF blob in a hidden iframe and trigger the browser print dialog.
 * The user sees the usual print preview containing the merged PDF.
 */
export function printPdfBlob(blob: Blob) {
    const url = URL.createObjectURL(blob)
    const iframe = document.createElement("iframe")
    iframe.style.position = "fixed"
    iframe.style.right = "0"
    iframe.style.bottom = "0"
    iframe.style.width = "0"
    iframe.style.height = "0"
    iframe.style.border = "0"
    iframe.src = url
    document.body.appendChild(iframe)
    iframe.onload = () => {
        try {
            iframe.contentWindow?.focus()
            iframe.contentWindow?.print()
        } catch (e) {
            console.error("Failed to open print dialog:", e)
        }
        // Clean up after the print dialog closes (best-effort)
        setTimeout(() => {
            try { document.body.removeChild(iframe) } catch {}
            URL.revokeObjectURL(url)
        }, 60_000)
    }
}
