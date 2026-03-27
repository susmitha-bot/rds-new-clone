export const numberToWords = (num: number): string => {
    if (num === 0) return "Zero Only"

    const a = [
        '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
        'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ]
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

    const formatNumber = (n: number): string => {
        if (n < 20) return a[n]
        if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '')
        if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + formatNumber(n % 100) : '')
        return ''
    }

    let words = ''

    // Crores
    if (num >= 10000000) {
        const crores = Math.floor(num / 10000000)
        words += formatNumber(crores) + ' Crore '
        num %= 10000000
    }

    // Lakhs
    if (num >= 100000) {
        const lakhs = Math.floor(num / 100000)
        words += formatNumber(lakhs) + ' Lakh '
        num %= 100000
    }

    // Thousands
    if (num >= 1000) {
        const thousands = Math.floor(num / 1000)
        words += formatNumber(thousands) + ' Thousand '
        num %= 1000
    }

    // Remaining
    if (num > 0) {
        words += formatNumber(num)
    }

    return (words.trim() + ' Only').replace(/\s+/g, ' ')
}
