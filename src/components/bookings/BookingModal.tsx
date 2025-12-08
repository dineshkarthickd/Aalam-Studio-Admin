import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, User, Mail, Tag, AlignLeft, Phone } from 'lucide-react';
import type { Booking } from '../../types';


import { useData } from '../../context/DataContext';

interface BookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (booking: Omit<Booking, 'id'>) => Promise<void>;
    booking?: Booking | null; // Optional booking for editing
}

export const BookingModal = ({ isOpen, onClose, onSubmit, booking }: BookingModalProps) => {
    const { services } = useData();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        clientName: '',
        clientEmail: '',
        phoneNumber: '',
        eventCategory: [] as string[],
        eventType: [] as string[], // Usage: Requirements (Services)
        date: '',
        status: 'Pending' as Booking['status'],
        notes: ''
    });

    useEffect(() => {
        if (booking) {
            setFormData({
                clientName: booking.clientName,
                clientEmail: booking.clientEmail,
                phoneNumber: booking.phoneNumber || '',
                eventCategory: Array.isArray(booking.eventCategory) ? booking.eventCategory : (booking.eventCategory ? [booking.eventCategory] : []),
                eventType: Array.isArray(booking.eventType) ? booking.eventType : [booking.eventType],
                date: booking.date,
                status: booking.status,
                notes: booking.notes || ''
            });
        } else {
            // Reset for new booking
            setFormData({
                clientName: '',
                clientEmail: '',
                phoneNumber: '',
                eventCategory: [],
                eventType: [],
                date: '',
                status: 'Pending',
                notes: ''
            });
        }
    }, [booking, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit(formData);
            setLoading(false);
            onClose();
        } catch (error) {
            console.error("Error saving booking:", error);
            setLoading(false);
            alert("Failed to save booking.");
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
                            <h2 className="text-xl font-bold text-foreground">{booking ? 'Edit Booking' : 'New Booking'}</h2>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-muted rounded-full text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto max-h-[70vh] pr-2 custom-scrollbar">
                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Client Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                    <input
                                        type="text"
                                        required
                                        className="glass-input pl-10"
                                        placeholder="Your Name"
                                        value={formData.clientName}
                                        onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm text-muted-foreground ml-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                        <input
                                            type="tel"
                                            className="glass-input pl-10"
                                            placeholder="+91 00000 00000"
                                            value={formData.phoneNumber}
                                            onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-muted-foreground ml-1">Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                        <input
                                            type="date"
                                            required
                                            className="glass-input pl-10"
                                            value={formData.date}
                                            onChange={e => setFormData({ ...formData, date: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                    <input
                                        type="email"
                                        required
                                        className="glass-input pl-10"
                                        placeholder="YourMail@example.com"
                                        value={formData.clientEmail}
                                        onChange={e => setFormData({ ...formData, clientEmail: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Event Category</label>
                                <div className="relative">
                                    <Tag className="absolute left-3 top-3 text-muted-foreground" size={18} />
                                    <div className="glass-input pl-10 min-h-[60px] flex flex-wrap gap-2 py-3 h-auto items-center">
                                        {[
                                            "Wedding",
                                            "Engagement",
                                            "Ear Piercing",
                                            "Model",
                                            "Portrait",
                                            "Other"
                                        ].map(category => {
                                            const isSelected = formData.eventCategory.includes(category);
                                            return (
                                                <button
                                                    key={category}
                                                    type="button"
                                                    onClick={() => {
                                                        const current = formData.eventCategory;
                                                        const updated = isSelected
                                                            ? current.filter(t => t !== category)
                                                            : [...current, category];
                                                        setFormData({ ...formData, eventCategory: updated });
                                                    }}
                                                    className={`
                                                        text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1
                                                        ${isSelected
                                                            ? 'bg-purple-500/20 border-purple-500 text-purple-400'
                                                            : 'bg-muted/30 border-white/5 text-muted-foreground hover:bg-muted/50 hover:border-white/10'}
                                                    `}
                                                >
                                                    {category}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Requirements (Services)</label>
                                <div className="relative">
                                    <Tag className="absolute left-3 top-3 text-muted-foreground" size={18} />
                                    <div className="glass-input pl-10 min-h-[60px] flex flex-wrap gap-2 py-3 h-auto items-center">
                                        {services.map(service => {
                                            const isSelected = Array.isArray(formData.eventType)
                                                ? formData.eventType.includes(service.title)
                                                : formData.eventType === service.title;

                                            return (
                                                <button
                                                    key={service.id}
                                                    type="button"
                                                    onClick={() => {
                                                        const current = Array.isArray(formData.eventType)
                                                            ? formData.eventType
                                                            : (formData.eventType ? [formData.eventType] : []);

                                                        const updated = isSelected
                                                            ? current.filter(t => t !== service.title)
                                                            : [...current, service.title];

                                                        setFormData({ ...formData, eventType: updated });
                                                    }}
                                                    className={`
                                                        text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1
                                                        ${isSelected
                                                            ? 'bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(var(--primary),0.3)]'
                                                            : 'bg-muted/30 border-white/5 text-muted-foreground hover:bg-muted/50 hover:border-white/10'}
                                                    `}
                                                >
                                                    {service.title}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {(Array.isArray(formData.eventType) && formData.eventType.length === 0) && (
                                        <p className="text-xs text-destructive mt-1 ml-1 bg-destructive/10 px-2 py-1 rounded inline-block">Please select at least one requirement</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-muted-foreground ml-1">Notes</label>
                                <div className="relative">
                                    <AlignLeft className="absolute left-3 top-3 text-muted-foreground" size={18} />
                                    <textarea
                                        className="glass-input pl-10 min-h-[100px]"
                                        placeholder="Additional details..."
                                        value={formData.notes}
                                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Saving...' : (booking ? 'Update Booking' : 'Create Booking')}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
