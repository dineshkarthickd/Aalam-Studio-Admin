import { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Outlet, useLocation } from 'react-router-dom';
import { useData } from '../../context/DataContext';

export const DashboardLayout = () => {
    const location = useLocation();
    const { refreshAll } = useData();

    // Silent refresh on navigation to ensure data is fresh
    useEffect(() => {
        refreshAll(true);
    }, [location.pathname]);

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <Sidebar />
            <main className="lg:ml-64 min-h-screen p-4 lg:p-8 transition-all duration-300">
                <div className="max-w-7xl mx-auto space-y-8 pt-16 lg:pt-0">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
