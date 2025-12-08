import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    CalendarDays,
    Camera,
    FileText,
    Settings,
    LogOut,
    Palette,
    Menu,
    X,
    Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedText } from '../ui/AnimatedText';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Home, label: 'Home Page', path: '/home-manager' },
    { icon: CalendarDays, label: 'Bookings', path: '/bookings' },
    { icon: Camera, label: 'Services', path: '/services' },
    { icon: Palette, label: 'Gallery', path: '/gallery' },
    { icon: FileText, label: 'Invoices', path: '/invoices' },
    { icon: Settings, label: 'Settings', path: '/settings' },
];

export const Sidebar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    // Close sidebar on route change (mobile)
    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const SidebarContent = () => (
        <>
            <div className="p-8 flex flex-col items-center border-b border-border/50">
                <AnimatedText />
            </div>

            <nav className="flex-1 px-3 py-6 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200
              ${isActive
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'text-muted-foreground hover:bg-secondary hover:text-secondary-foreground'}
            `}
                    >
                        <item.icon size={18} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-border/50 flex items-center justify-between gap-2">
                <ThemeToggle />
                <button
                    onClick={handleLogout}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-destructive hover:bg-destructive/10 transition-colors group text-sm font-medium h-9"
                >
                    <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Logout</span>
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* Mobile Hamburger */}
            <div className="lg:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setIsOpen(true)}
                    className="p-2 rounded-md bg-card border border-border shadow-sm text-foreground"
                >
                    <Menu size={24} />
                </button>
            </div>

            {/* Mobile Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Mobile Drawer */}
            <motion.aside
                initial={false}
                animate={{ x: isOpen ? 0 : '-100%' }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed left-0 top-0 h-screen w-64 bg-card border-r border-border flex flex-col z-50 lg:hidden shadow-2xl"
            >
                <div className="absolute top-4 right-4">
                    <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground">
                        <X size={20} />
                    </button>
                </div>
                <SidebarContent />
            </motion.aside>

            {/* Desktop Sidebar (Fixed) */}
            <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-card border-r border-border flex-col z-50">
                <SidebarContent />
            </aside>
        </>
    );
};
