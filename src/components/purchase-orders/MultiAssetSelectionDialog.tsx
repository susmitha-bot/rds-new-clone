import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AssetForm, type AssetFormValues, initialAssetFormValues } from "../assets/AssetForm";
import { type Asset, type SoftwareAsset } from "../assets/asset-types";
import { Plus, Trash2, ArrowRight, Package, Pencil } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/utils/currencyUtils";

interface MultiAssetSelectionDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onProceed: (items: AssetFormValues[]) => void;
    existingAssets: (Asset | SoftwareAsset)[];
    initialItems?: AssetFormValues[];
}

export function MultiAssetSelectionDialog({ isOpen, onOpenChange, onProceed, existingAssets, initialItems }: MultiAssetSelectionDialogProps) {
    const [step, setStep] = useState<"list" | "form">("list");
    const [items, setItems] = useState<AssetFormValues[]>(initialItems ?? []);
    const [currentForm, setCurrentForm] = useState<AssetFormValues>(initialAssetFormValues);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);

    // When dialog opens with initialItems (re-entering from PO form back-edit), seed the list
    useEffect(() => {
        if (isOpen && initialItems && initialItems.length > 0) {
            setItems(initialItems);
        }
    }, [isOpen, initialItems]);

    const handleAddItem = () => {
        if (editingIndex !== null) {
            const updated = [...items];
            updated[editingIndex] = currentForm;
            setItems(updated);
            setEditingIndex(null);
        } else {
            setItems([...items, currentForm]);
        }
        setCurrentForm(initialAssetFormValues);
        setStep("list");
    };

    const handleEditItem = (index: number) => {
        setCurrentForm(items[index]);
        setEditingIndex(index);
        setStep("form");
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItemQuantity = (index: number, qty: number) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], poQty: Math.max(1, qty) };
        setItems(newItems);
    };

    const handleProceed = () => {
        onProceed(items);
        // Do NOT reset here — the flash happens because items=[],step="list" renders
        // briefly before navigation completes. Reset is done in onOpenChange instead.
    };

    const isCurrentFormValid = !!currentForm.type && Number(currentForm.poQty) > 0 && Number(currentForm.poRate) > 0;

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            // Reset only when dialog is truly closed (after navigation or cancel)
            setItems([]);
            setStep("list");
            setCurrentForm(initialAssetFormValues);
            setEditingIndex(null);
        }
        onOpenChange(open);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[850px] overflow-hidden p-0 gap-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b bg-muted/40">
                    <DialogTitle className="text-xl font-semibold tracking-tight">
                        {step === "list" ? "Create Multi-Asset Purchase Order" : "Add Asset Specification"}
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground text-sm">
                        {step === "list"
                            ? "Add multiple assets to your purchase order before selecting a vendor."
                            : "Define the specifications for the asset you want to purchase."}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col h-[500px]">
                    {step === "list" ? (
                        <div className="flex-1 overflow-hidden flex flex-col p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">PO Items ({items.length})</h3>
                                <Button size="sm" onClick={() => setStep("form")} className="gap-2">
                                    <Plus className="h-4 w-4" /> Add Item
                                </Button>
                            </div>

                            <ScrollArea className="flex-1 border rounded-lg bg-muted/10">
                                {items.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2 py-10">
                                        <Package className="h-10 w-10 opacity-20" />
                                        <p className="text-sm italic">No items added yet.</p>
                                    </div>
                                ) : (
                                    <div className="p-4 space-y-3">
                                        {items.map((item, index) => (
                                            <div key={index} className="flex items-center justify-between p-4 bg-background border rounded-lg shadow-sm group">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-sm">
                                                            {item.purchaseType === "software" ? item.swName : (item.model || item.brand || item.type)}
                                                        </span>
                                                        <Badge variant="outline" className="text-[10px] uppercase">
                                                            {item.purchaseType}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center gap-4 text-xs">
                                                        <div className="flex items-center gap-1.5 px-2 py-1 bg-muted/70 rounded border border-transparent group-hover:border-muted-foreground/20 transition-colors">
                                                            <span className="text-muted-foreground font-medium uppercase tracking-tighter">Qty:</span>
                                                            <Input
                                                                type="number"
                                                                value={item.poQty}
                                                                onChange={(e) => updateItemQuantity(index, parseInt(e.target.value) || 1)}
                                                                className="w-12 h-5 p-0 text-xs! shadow-none border-none bg-transparent font-bold focus-visible:ring-0 focus-visible:ring-offset-0 text-center"
                                                                min="1"
                                                            />
                                                        </div>
                                                        <span className="text-muted-foreground">
                                                            Rate: {formatCurrency(item.poRate, 'INR')} • Total: {formatCurrency(item.poQty * item.poRate, 'INR')}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleEditItem(index)}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => removeItem(index)}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-6">
                            <AssetForm
                                values={currentForm}
                                onChange={setCurrentForm}
                                existingAssets={existingAssets}
                                isPO={true}
                            />
                        </div>
                    )}
                </div>

                <DialogFooter className="px-6 py-4 border-t bg-muted/40">
                    {step === "list" ? (
                        <>
                            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button
                                onClick={handleProceed}
                                disabled={items.length === 0}
                                className="gap-2"
                            >
                                Proceed<ArrowRight className="h-4 w-4" />
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline" onClick={() => { setStep("list"); setEditingIndex(null); setCurrentForm(initialAssetFormValues); }}>Back</Button>
                            <Button 
                                onClick={handleAddItem}
                                disabled={!isCurrentFormValid}
                            >
                                {editingIndex !== null ? "Save Changes" : "Add to PO"}
                            </Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
