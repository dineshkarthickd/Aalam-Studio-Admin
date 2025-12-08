import { useState } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { FileText, Download, Send, Plus, Trash2, Eye } from 'lucide-react';
import { addInvoice, deleteInvoice } from '../services/db';
import type { Invoice, InvoiceItem } from '../types';
import { InvoicePreview } from '../components/invoices/InvoicePreview';
import { Skeleton } from '../components/ui/Skeleton';
import { useData } from '../context/DataContext';

export const Invoices = () => {
    const { invoices, loading, setInvoices, refreshInvoices } = useData();
    const [generating, setGenerating] = useState(false);

    // Preview State
    const [showPreview, setShowPreview] = useState(false);
    const [previewData, setPreviewData] = useState<Partial<Invoice>>({});

    // Form Stats
    const [clientName, setClientName] = useState('');
    const [clientEmail, setClientEmail] = useState('');
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<InvoiceItem[]>([
        { description: '', quantity: 1, price: 0 }
    ]);

    const handleAddItem = () => {
        setItems([...items, { description: '', quantity: 1, price: 0 }]);
    };

    const handleRemoveItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleItemChange = (index: number, field: keyof InvoiceItem, value: string | number) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        setItems(newItems);
    };

    const calculateTotal = () => {
        return items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    };

    const getFormData = (): Partial<Invoice> => ({
        invoiceNumber: `INV-DRAFT`,
        date: invoiceDate,
        clientName,
        clientEmail,
        items,
        totalAmount: calculateTotal(),
        status: 'Unpaid'
    });

    const handlePreview = () => {
        setPreviewData(getFormData());
        setShowPreview(true);
    };

    const handleViewInvoice = (invoice: Invoice) => {
        setPreviewData(invoice);
        setShowPreview(true);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this invoice?')) {
            // Optimistic deletion
            setInvoices(prev => prev.filter(i => i.id !== id));
            try {
                await deleteInvoice(id);
                // Sync with server
                await refreshInvoices();
            } catch (error) {
                console.error("Error deleting invoice:", error);
                alert("Failed to delete invoice");
                // Revert is hard without tracking deleted item, but refresh will fix it
                refreshInvoices();
            }
        }
    };

    const handleGenerateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        setGenerating(true);

        const newInvoice: Omit<Invoice, 'id'> = {
            invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
            date: invoiceDate,
            clientName,
            clientEmail,
            items,
            totalAmount: calculateTotal(),
            status: 'Unpaid'
        };

        try {
            // Add a timeout to prevents indefinite hanging
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Request timed out')), 10000)
            );

            const docRef = await Promise.race([
                addInvoice(newInvoice),
                timeoutPromise
            ]) as any;

            // Optimistically update
            setInvoices([{ ...newInvoice, id: docRef.id }, ...invoices]);

            // Reset form
            setClientName('');
            setClientEmail('');
            setItems([{ description: '', quantity: 1, price: 0 }]);

            // Show preview
            setPreviewData({ ...newInvoice, id: docRef.id });
            setShowPreview(true);

            // Reload page if requested (Wait for preview close? User asked to refresh site)
            // We will stick to state refresh for now to allow previewing.

        } catch (error: any) {
            console.error("Error creating invoice:", error);
            alert(`Failed to create invoice: ${error.message || 'Unknown error'}`);
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-40" />
                </div>
                <GlassCard className="p-0 overflow-hidden">
                    <div className="p-4 border-b border-border flex gap-4">
                        <Skeleton className="h-10 flex-1" />
                        <Skeleton className="h-10 w-24" />
                    </div>
                    <div className="p-6 space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex items-center space-x-4">
                                <Skeleton className="h-12 w-full rounded-xl" />
                            </div>
                        ))}
                    </div>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <InvoicePreview
                isOpen={showPreview}
                onClose={() => setShowPreview(false)}
                invoice={previewData}
            />

            <div className="space-y-6">
                <h1 className="text-3xl font-bold text-foreground">Create Invoice</h1>

                <GlassCard>
                    <form onSubmit={handleGenerateInvoice} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground">Invoice Number</label>
                                <input
                                    type="text"
                                    className="glass-input bg-muted text-muted-foreground cursor-not-allowed opacity-70"
                                    value="Auto-generated"
                                    readOnly
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground">Date</label>
                                <input
                                    type="date"
                                    className="glass-input"
                                    value={invoiceDate}
                                    onChange={(e) => setInvoiceDate(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-muted-foreground">Client Name</label>
                            <input
                                type="text"
                                className="glass-input"
                                placeholder="Enter client name"
                                value={clientName}
                                onChange={(e) => setClientName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-muted-foreground">Client Email</label>
                            <input
                                type="email"
                                className="glass-input"
                                placeholder="client@example.com"
                                value={clientEmail}
                                onChange={(e) => setClientEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-4">
                            <label className="text-sm text-muted-foreground">Line Items</label>
                            <div className="space-y-2">
                                {items.map((item, index) => (
                                    <div key={index} className="flex flex-col sm:grid sm:grid-cols-12 gap-2 pb-4 sm:pb-0 border-b sm:border-0 border-border/50">
                                        <div className="sm:col-span-6 w-full">
                                            <input
                                                type="text"
                                                className="glass-input w-full"
                                                placeholder="Description"
                                                value={item.description}
                                                onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 sm:col-span-5 w-full">
                                            <div className="sm:col-span-2">
                                                <input
                                                    type="number"
                                                    className="glass-input w-full"
                                                    placeholder="Qty"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                                                    required
                                                />
                                            </div>
                                            <div className="sm:col-span-3">
                                                <input
                                                    type="number"
                                                    className="glass-input w-full"
                                                    placeholder="Price"
                                                    min="0"
                                                    value={item.price}
                                                    onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="sm:col-span-1 flex items-center justify-end sm:justify-center mt-2 sm:mt-0">
                                            {items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveItem(index)}
                                                    className="text-destructive hover:text-destructive/80 p-2 sm:p-0 bg-destructive/10 sm:bg-transparent rounded sm:rounded-none w-full sm:w-auto flex items-center justify-center"
                                                >
                                                    <Trash2 size={16} /> <span className="sm:hidden ml-2">Remove</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={handleAddItem}
                                className="text-sm text-primary hover:text-primary/80 flex items-center gap-1"
                            >
                                <Plus size={16} /> Add Item
                            </button>
                        </div>

                        <div className="pt-4 border-t border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="w-full sm:w-auto flex justify-between sm:block">
                                <p className="text-sm text-muted-foreground">Total Amount</p>
                                <p className="text-2xl font-bold text-foreground">${calculateTotal().toFixed(2)}</p>
                            </div>
                            <div className="flex gap-3 w-full sm:w-auto">
                                <button type="button" onClick={handlePreview} className="flex-1 sm:flex-none glass-button text-muted-foreground hover:text-foreground justify-center">
                                    <Eye size={18} /> <span className="ml-2">Preview</span>
                                </button>
                                <button type="submit" disabled={generating} className="flex-1 sm:flex-none glass-button bg-primary/20 text-primary border-primary/30 hover:bg-primary/30 flex items-center justify-center gap-2">
                                    {generating ? 'Generating...' : <><Send size={18} /> Generate Invoice</>}
                                </button>
                            </div>
                        </div>
                    </form>
                </GlassCard>
            </div>

            <div className="space-y-6">
                <h2 className="text-xl font-bold text-foreground">Recent Invoices</h2>
                <div className="space-y-4">
                    {invoices.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">No invoices generated yet.</p>
                    ) : (
                        invoices.map((invoice) => (
                            <GlassCard key={invoice.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors cursor-pointer group">
                                <div className="flex items-center gap-4" onClick={() => handleViewInvoice(invoice)}>
                                    <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:text-foreground transition-colors">
                                        <FileText size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-foreground">{invoice.invoiceNumber}</h4>
                                        <p className="text-sm text-muted-foreground">{invoice.clientName} • ${invoice.totalAmount.toFixed(2)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`
                                        px-2 py-1 rounded text-xs border
                                        ${invoice.status === 'Paid' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                            'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}
                                    `}>
                                        {invoice.status}
                                    </span>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(invoice.id);
                                        }}
                                        className="p-2 hover:bg-destructive/10 rounded-full text-muted-foreground hover:text-destructive transition-colors"
                                        title="Delete Invoice"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleViewInvoice(invoice)}
                                        className="p-2 hover:bg-muted rounded-full text-muted-foreground hover:text-foreground"
                                        title="View/Download"
                                    >
                                        <Download size={18} />
                                    </button>
                                </div>
                            </GlassCard>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
