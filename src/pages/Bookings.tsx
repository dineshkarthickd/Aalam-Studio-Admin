import { useState } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { Search, Filter, Trash2, Check, X, Mail, Edit2 } from 'lucide-react';
import { updateBookingStatus, addBooking, deleteBooking } from '../services/db';
import type { Booking } from '../types';
import { BookingModal } from '../components/bookings/BookingModal';
import { Skeleton } from '../components/ui/Skeleton';
import { useData } from '../context/DataContext';

export const Bookings = () => {
    const { bookings, loading, setBookings, refreshBookings, updateBooking } = useData();
    const [filter, setFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

    const formatDate = (timestamp: string | number) => {
        if (!timestamp) return 'N/A';
        const date = new Date(Number(timestamp));
        return date instanceof Date && !isNaN(date.getTime())
            ? date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            })
            : String(timestamp);
    };

    const handleStatusChange = async (id: string, newStatus: Booking['status']) => {
        // Optimistic update
        const originalBookings = [...bookings];
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));

        try {
            await updateBookingStatus(id, newStatus);
        } catch (error) {
            console.error("Error updating status:", error);
            // Revert if failed
            setBookings(originalBookings);
        }
    };



    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this booking permanently?')) {
            const originalBookings = [...bookings];
            setBookings(prev => prev.filter(b => b.id !== id));
            try {
                await deleteBooking(id);
            } catch (error: any) {
                console.error("Error deleting booking:", error);
                alert("Failed to delete booking");
                setBookings(originalBookings);
            }
        }
    };

    const handleCreateOrUpdate = async (bookingData: any) => {
        try {
            if (editingBooking) {
                await updateBooking(editingBooking.id, bookingData);
            } else {
                await addBooking({
                    ...bookingData,
                    date: bookingData.date,
                    status: 'Pending'
                });
            }
            await refreshBookings();
            setIsModalOpen(false);
            setEditingBooking(null);
        } catch (error) {
            console.error("Error saving booking:", error);
            alert("Failed to save booking");
        }
    };

    const filteredBookings = bookings.filter(b =>
        b.clientName.toLowerCase().includes(filter.toLowerCase()) ||
        (Array.isArray(b.eventType) ? b.eventType.join(' ').toLowerCase() : b.eventType.toLowerCase()).includes(filter.toLowerCase())
    );
    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-32" />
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
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground">Bookings</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="w-full sm:w-auto glass-button bg-primary/10 text-primary hover:bg-primary/20"
                >
                    + New Booking
                </button>
            </div>

            <BookingModal
                isOpen={isModalOpen || !!editingBooking}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingBooking(null);
                }}
                onSubmit={handleCreateOrUpdate}
                booking={editingBooking}
            />

            <GlassCard className="p-0 overflow-hidden">
                {/* Toolbar */}
                <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        <input
                            type="text"
                            placeholder="Search bookings..."
                            className="glass-input pl-10 py-2 text-sm w-full"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                    <button className="glass-button flex items-center justify-center gap-2 w-full sm:w-auto">
                        <Filter size={18} />
                        <span>Filter</span>
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/50 text-muted-foreground text-sm uppercase">
                            <tr>
                                <th className="px-6 py-4 font-medium">Client</th>
                                <th className="px-6 py-4 font-medium">Category</th>
                                <th className="px-6 py-4 font-medium text-xs w-64">Requirements (Services)</th>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredBookings.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                                        No bookings found.
                                    </td>
                                </tr>
                            ) : (
                                filteredBookings.map((booking) => (
                                    <tr key={booking.id} className="hover:bg-muted/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium text-foreground">{booking.clientName}</div>
                                                <div className="text-xs text-muted-foreground">{booking.clientEmail}</div>
                                                {booking.phoneNumber && <div className="text-xs text-muted-foreground">{booking.phoneNumber}</div>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {Array.isArray(booking.eventCategory)
                                                ? booking.eventCategory.map(c => (
                                                    <span key={c} className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs px-2 py-1 rounded-full mr-1 mb-1 inline-block">
                                                        {c}
                                                    </span>
                                                ))
                                                : <span className="text-muted-foreground">{booking.eventCategory || 'N/A'}</span>
                                            }
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground text-xs max-w-xs break-words">
                                            {Array.isArray(booking.eventType)
                                                ? <div className="flex flex-wrap gap-1">
                                                    {booking.eventType.map(type => (
                                                        <span key={type} className="bg-white/5 border border-white/10 px-1.5 py-0.5 rounded">
                                                            {type}
                                                        </span>
                                                    ))}
                                                </div>
                                                : booking.eventType}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground font-mono text-sm">{formatDate(booking.date)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`
                        px-3 py-1 rounded-full text-xs font-medium border
                        ${booking.status === 'Confirmed' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                    booking.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                                                        'bg-red-500/10 text-red-500 border-red-500/20'}
                      `}>
                                                {booking.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setEditingBooking(booking)}
                                                    className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-500"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusChange(booking.id, 'Confirmed')}
                                                    className="p-2 rounded-lg hover:bg-green-500/20 text-green-500"
                                                    title="Confirm"
                                                >
                                                    <Check size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusChange(booking.id, 'Cancelled')}
                                                    className="p-2 rounded-lg hover:bg-red-500/20 text-red-500"
                                                    title="Cancel"
                                                >
                                                    <X size={18} />
                                                </button>
                                                <button
                                                    onClick={() => window.location.href = `mailto:${booking.clientEmail}`}
                                                    className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-500"
                                                    title="Send Email"
                                                >
                                                    <Mail size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(booking.id)}
                                                    className="p-2 rounded-lg hover:bg-destructive/10 text-destructive hover:bg-red-500/10 hover:text-red-500 transition-colors"
                                                    title="Delete Booking"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
};
