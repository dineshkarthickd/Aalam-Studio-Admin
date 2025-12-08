import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Type, DollarSign, AlignLeft, ListPlus } from 'lucide-react';
import type { Service } from '../../types';

interface ServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (service: Omit<Service, 'id'>) => Promise<void>;
}

export const ServiceModal = ({ isOpen, onClose, onSubmit }: ServiceModalProps) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        price: '',
        description: '',
        features: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const serviceData = {
            title: formData.title,
            price: formData.price,
            description: formData.description,
            features: formData.features.split('\n').filter(f => f.trim() !== '')
        };

        try {
            await onSubmit(serviceData);
            setLoading(false);
            onClose();
            // Reset form
            setFormData({
                title: '',
                price: '',
                description: '',
                features: ''
            });
        } catch (error) {
            console.error("Error creating service:", error);
            setLoading(false);
            alert("Failed to create service.");
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg glass-panel p-6 rounded-2xl border border-white/10 shadow-xl"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-foreground">New Service</h2>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-muted rounded-full text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Service Title</label>
                                <div className="relative">
                                    <Type className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                    <input
                                        type="text"
                                        required
                                        className="glass-input pl-10"
                                        placeholder="Wedding Photography"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Price</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                    <input
                                        type="text"
                                        required
                                        className="glass-input pl-10"
                                        placeholder="$2000 or 'Custom'"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Description</label>
                                <div className="relative">
                                    <AlignLeft className="absolute left-3 top-3 text-muted-foreground" size={18} />
                                    <textarea
                                        className="glass-input pl-10 min-h-[80px]"
                                        placeholder="Brief description of the service..."
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Features (One per line)</label>
                                <div className="relative">
                                    <ListPlus className="absolute left-3 top-3 text-muted-foreground" size={18} />
                                    <textarea
                                        className="glass-input pl-10 min-h-[120px]"
                                        placeholder="8 Hours Coverage&#10;High-Res Photos&#10;Online Gallery"
                                        value={formData.features}
                                        onChange={e => setFormData({ ...formData, features: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Creating...' : 'Add Service'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
