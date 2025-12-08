import { GlassCard } from '../components/ui/GlassCard';
import { User, Moon, Sun, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Settings = () => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>

            {/* Profile Section */}
            <GlassCard>
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-blue-100 dark:bg-blue-500/10 rounded-full text-blue-600 dark:text-blue-400">
                        <User size={32} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-foreground">Profile Settings</h2>
                        <p className="text-muted-foreground">Manage your account information</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm text-muted-foreground">Email Address</label>
                            <input
                                type="email"
                                value={user?.email || ''}
                                disabled
                                className="glass-input cursor-not-allowed opacity-60"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-muted-foreground">Role</label>
                            <input
                                type="text"
                                value="Administrator"
                                disabled
                                className="glass-input cursor-not-allowed opacity-60"
                            />
                        </div>
                    </div>
                    <div className="pt-4">
                        <button className="text-primary text-sm hover:underline">Change Password (via Firebase Console)</button>
                    </div>
                </div>
            </GlassCard>

            {/* Appearance Section */}
            <GlassCard>
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-purple-100 dark:bg-purple-500/10 rounded-full text-purple-600 dark:text-purple-400">
                        <Moon size={32} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-foreground">Appearance</h2>
                        <p className="text-muted-foreground">Customize the admin interface</p>
                    </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-muted border border-border">
                    <div className="flex items-center gap-3">
                        {theme === 'dark' ? <Moon size={20} className="text-purple-500" /> : <Sun size={20} className="text-orange-500" />}
                        <div>
                            <p className="font-medium text-foreground">Dark Mode</p>
                            <p className="text-xs text-muted-foreground">Toggle between light and dark themes</p>
                        </div>
                    </div>
                    <button
                        onClick={toggleTheme}
                        className={`
                            relative w-14 h-8 rounded-full transition-colors duration-300
                            ${theme === 'dark' ? 'bg-purple-600' : 'bg-gray-300'}
                        `}
                    >
                        <div className={`
                            absolute top-1 w-6 h-6 rounded-full bg-white transition-transform duration-300 shadow-md
                            ${theme === 'dark' ? 'left-7' : 'left-1'}
                        `} />
                    </button>
                </div>
            </GlassCard>

            {/* Notifications (Placeholder) */}
            <GlassCard>
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-pink-100 dark:bg-pink-500/10 rounded-full text-pink-600 dark:text-pink-400">
                        <Bell size={32} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-foreground">Notifications</h2>
                        <p className="text-muted-foreground">Manage email alerts</p>
                    </div>
                </div>
                <div className="p-4 border border-yellow-500/20 bg-yellow-500/10 rounded-lg text-yellow-600 dark:text-yellow-500 text-sm">
                    Notification settings are managed by the system administrator.
                </div>
            </GlassCard>
        </div>
    );
};
