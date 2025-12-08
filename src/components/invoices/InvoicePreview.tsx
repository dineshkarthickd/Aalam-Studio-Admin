import { useRef } from 'react';
import { X, Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Invoice } from '../../types';

interface InvoicePreviewProps {
    isOpen: boolean;
    onClose: () => void;
    invoice: Partial<Invoice>;
}

export const InvoicePreview = ({ isOpen, onClose, invoice }: InvoicePreviewProps) => {
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        const printContent = printRef.current?.innerHTML;
        const originalContents = document.body.innerHTML;

        if (printContent) {
            document.body.innerHTML = printContent;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload(); // Reload to restore state listeners (simple workaround for SPA print)
        }
    };

    const calculateTotal = () => {
        return invoice.items?.reduce((sum, item) => sum + (item.quantity * item.price), 0) || 0;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-4xl bg-white text-black rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        {/* Toolbar */}
                        <div className="bg-gray-800 text-white p-4 flex justify-between items-center no-print">
                            <h2 className="text-lg font-bold">Invoice Preview</h2>
                            <div className="flex gap-4">
                                <button onClick={handlePrint} className="flex items-center gap-2 hover:text-neon-blue transition-colors">
                                    <Printer size={20} /> Print / Save PDF
                                </button>
                                <button onClick={onClose} className="hover:text-red-400 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Printable Content */}
                        <div className="overflow-y-auto overflow-x-hidden p-4 sm:p-8 bg-gray-100 flex-1">
                            <div ref={printRef} className="bg-white p-6 sm:p-12 max-w-3xl mx-auto shadow-sm min-h-[800px] text-sm" id="invoice-print">
                                {/* Header */}
                                <div className="flex flex-col sm:flex-row justify-between items-start gap-8 mb-8 sm:mb-12">
                                    <div className="order-2 sm:order-1">
                                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">AALAM STUDIO</h1>
                                        <p className="text-gray-500">123 Creative Avenue</p>
                                        <p className="text-gray-500">Tech City, TC 90210</p>
                                        <p className="text-gray-500">contact@aalamstudiopalani.com</p>
                                        <p className="text-gray-500">+1 (555) 123-4567</p>
                                    </div>
                                    <div className="text-left sm:text-right w-full sm:w-auto order-1 sm:order-2 flex flex-row sm:flex-col justify-between items-center sm:items-end">
                                        <h2 className="text-3xl sm:text-4xl font-black text-gray-200 uppercase tracking-widest">Invoice</h2>
                                        <div className="mt-0 sm:mt-4">
                                            <div className="w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center ml-auto">
                                                <img src="/favicon.png" alt="Logo" className="w-full h-full object-contain" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Info Grid */}
                                <div className="flex flex-col sm:flex-row justify-between mb-8 sm:mb-12 gap-8">
                                    <div className="w-full sm:w-1/3">
                                        <h3 className="text-gray-500 font-bold uppercase text-xs mb-2">Bill To</h3>
                                        <p className="font-bold text-gray-800 text-lg">{invoice.clientName || 'Client Name'}</p>
                                        <p className="text-gray-600 break-words">{invoice.clientEmail}</p>
                                    </div>
                                    <div className="w-full sm:w-1/3 text-left sm:text-right">
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                            <span className="text-gray-500 font-bold sm:text-right">Invoice No:</span>
                                            <span className="text-gray-800 font-medium">#{invoice.invoiceNumber || 'PENDING'}</span>

                                            <span className="text-gray-500 font-bold sm:text-right">Date:</span>
                                            <span className="text-gray-800 font-medium">{invoice.date || new Date().toLocaleDateString()}</span>

                                            <span className="text-gray-500 font-bold sm:text-right">Due Date:</span>
                                            <span className="text-gray-800 font-medium text-red-500">On Receipt</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Table */}
                                <div className="overflow-x-auto -mx-6 sm:mx-0 px-6 sm:px-0 mb-8 sm:mb-12">
                                    <table className="w-full min-w-[500px]">
                                        <thead>
                                            <tr className="border-b-2 border-gray-800">
                                                <th className="text-left py-3 font-bold text-gray-800 uppercase text-xs">Description</th>
                                                <th className="text-center py-3 font-bold text-gray-800 uppercase text-xs w-20">Qty</th>
                                                <th className="text-right py-3 font-bold text-gray-800 uppercase text-xs w-32">Price</th>
                                                <th className="text-right py-3 font-bold text-gray-800 uppercase text-xs w-32">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {invoice.items?.map((item, index) => (
                                                <tr key={index} className="border-b border-gray-200">
                                                    <td className="py-4 text-gray-700">{item.description}</td>
                                                    <td className="py-4 text-center text-gray-700">{item.quantity}</td>
                                                    <td className="py-4 text-right text-gray-700">${item.price.toFixed(2)}</td>
                                                    <td className="py-4 text-right text-gray-800 font-medium">${(item.quantity * item.price).toFixed(2)}</td>
                                                </tr>
                                            ))}
                                            {(!invoice.items || invoice.items.length === 0) && (
                                                <tr className="border-b border-gray-200"><td colSpan={4} className="py-8 text-center text-gray-400">No items</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Totals */}
                                <div className="flex justify-end mb-8 sm:mb-12">
                                    <div className="w-full sm:w-64 space-y-3">
                                        <div className="flex justify-between text-gray-600">
                                            <span>Subtotal</span>
                                            <span>${calculateTotal().toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-gray-600">
                                            <span>Tax (0%)</span>
                                            <span>$0.00</span>
                                        </div>
                                        <div className="flex justify-between text-gray-800 font-bold text-xl border-t-2 border-gray-800 pt-3">
                                            <span>Total</span>
                                            <span>${calculateTotal().toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-gray-800 font-bold border-t border-gray-200 pt-2 mt-4">
                                            <span>Balance Due</span>
                                            <span>${invoice.status === 'Paid' ? '0.00' : calculateTotal().toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="pt-12 border-t border-gray-200">
                                    <h4 className="font-bold text-gray-800 mb-2">Terms & Conditions</h4>
                                    <p className="text-gray-500 text-xs mb-8">Payment is due upon receipt. Please make checks payable to Aalam Studio.</p>

                                    <div className="text-center">
                                        <p className="text-lg font-serif italic text-gray-400">Thank you for your business!</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
