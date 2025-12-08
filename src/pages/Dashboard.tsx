import { useMemo } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { Skeleton } from '../components/ui/Skeleton';
import {
    Users, Calendar, DollarSign, Image as ImageIcon,
    ArrowUpRight, ArrowRight, Download, Upload, Plus, FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';

export const Dashboard = () => {
    const navigate = useNavigate();
    const { bookings, invoices, galleryItems, loading } = useData();

    const stats = useMemo(() => {
        const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
        const uniqueClients = new Set(bookings.map(b => b.clientEmail));

        return {
            bookings: bookings.length,
            revenue: totalRevenue,
            galleryItems: galleryItems.length,
            activeUsers: uniqueClients.size
        };
    }, [bookings, invoices, galleryItems]);

    const recentBookings = useMemo(() => bookings.slice(0, 3), [bookings]);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="glass-panel p-6 h-32 flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-20" />
                                    <Skeleton className="h-8 w-12" />
                                </div>
                                <Skeleton className="h-10 w-10 rounded-lg" />
                            </div>
                            <Skeleton className="h-3 w-24 mt-2" />
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="glass-panel p-6 h-64">
                        <Skeleton className="h-6 w-32 mb-4" />
                        <div className="space-y-4">
                            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                        </div>
                    </div>
                    <div className="glass-panel p-6 h-64">
                        <Skeleton className="h-6 w-32 mb-4" />
                        <div className="grid grid-cols-2 gap-4">
                            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400">Overview of your studio performance</p>
                </div>
                <button className="glass-button flex items-center gap-2" onClick={() => window.print()}>
                    <Download size={18} /> Download Report
                </button>
            </div>

            {/* Stats Grid */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
                <GlassCard hoverEffect>
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-100 dark:bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400">
                            <Calendar size={24} />
                        </div>
                        <span className="text-green-600 dark:text-green-400 text-xs font-medium bg-green-100 dark:bg-green-500/10 px-2 py-1 rounded-full flex items-center gap-1">
                            +12% <ArrowUpRight size={12} />
                        </span>
                    </div>
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm mb-1">Total Bookings</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.bookings}</p>
                </GlassCard>

                <GlassCard hoverEffect>
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-green-100 dark:bg-green-500/10 rounded-lg text-green-600 dark:text-green-400">
                            <DollarSign size={24} />
                        </div>
                        <span className="text-green-600 dark:text-green-400 text-xs font-medium bg-green-100 dark:bg-green-500/10 px-2 py-1 rounded-full flex items-center gap-1">
                            +8% <ArrowUpRight size={12} />
                        </span>
                    </div>
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm mb-1">Revenue</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">${stats.revenue.toLocaleString()}</p>
                </GlassCard>

                <GlassCard hoverEffect>
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-purple-100 dark:bg-purple-500/10 rounded-lg text-purple-600 dark:text-purple-400">
                            <ImageIcon size={24} />
                        </div>
                        <span className="text-green-600 dark:text-green-400 text-xs font-medium bg-green-100 dark:bg-green-500/10 px-2 py-1 rounded-full flex items-center gap-1">
                            +24% <ArrowUpRight size={12} />
                        </span>
                    </div>
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm mb-1">Gallery Items</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.galleryItems}</p>
                </GlassCard>

                <GlassCard hoverEffect>
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-pink-100 dark:bg-pink-500/10 rounded-lg text-pink-600 dark:text-pink-400">
                            <Users size={24} />
                        </div>
                        <span className="text-green-600 dark:text-green-400 text-xs font-medium bg-green-100 dark:bg-green-500/10 px-2 py-1 rounded-full flex items-center gap-1">
                            +18% <ArrowUpRight size={12} />
                        </span>
                    </div>
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm mb-1">Active Clients</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.activeUsers}</p>
                </GlassCard>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Bookings */}
                <div className="lg:col-span-2">
                    <GlassCard className="h-full">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Bookings</h2>
                            <button
                                onClick={() => navigate('/bookings')}
                                className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                                View All <ArrowRight size={16} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            {recentBookings.length === 0 ? (
                                <p className="text-gray-500 dark:text-gray-400">No recent bookings.</p>
                            ) : (
                                recentBookings.map((booking) => (
                                    <div key={booking.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors gap-4">
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                                                {booking.clientName.charAt(0)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-gray-900 dark:text-white font-medium text-sm sm:text-base break-words line-clamp-2 pr-2">
                                                    {Array.isArray(booking.eventType) ? booking.eventType.join(', ') : booking.eventType}
                                                </h3>
                                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">
                                                    {booking.clientName} • {booking.date}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`
                      px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap
                      ${booking.status === 'Confirmed' ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-500/20' :
                                                booking.status === 'Pending' ? 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/20' :
                                                    'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20'}
                    `}>
                                            {booking.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </GlassCard>
                </div>

                {/* Quick Actions */}
                <div>
                    <GlassCard className="h-full">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Quick Actions</h2>
                        <div className="space-y-4">
                            <button
                                onClick={() => navigate('/bookings')}
                                className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-all flex items-center gap-4 group"
                            >
                                <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-200 dark:group-hover:bg-blue-500/20">
                                    <Plus size={20} />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-gray-900 dark:text-white font-medium">New Booking</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Schedule a new event</p>
                                </div>
                            </button>

                            <button
                                onClick={() => navigate('/gallery')}
                                className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-all flex items-center gap-4 group"
                            >
                                <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:bg-purple-200 dark:group-hover:bg-purple-500/20">
                                    <Upload size={20} />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-gray-900 dark:text-white font-medium">Upload Media</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Add photos or videos</p>
                                </div>
                            </button>

                            <button
                                onClick={() => navigate('/invoices')}
                                className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-all flex items-center gap-4 group"
                            >
                                <div className="p-3 rounded-lg bg-pink-100 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400 group-hover:bg-pink-200 dark:group-hover:bg-pink-500/20">
                                    <FileText size={20} />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-gray-900 dark:text-white font-medium">Create Invoice</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Send bill to client</p>
                                </div>
                            </button>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};
