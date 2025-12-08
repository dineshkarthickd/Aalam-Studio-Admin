import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { getBookings, getServices, getGalleryItems, getInvoices, updateBooking as updateBookingDB } from '../services/db';
import type { Booking, Service, GalleryItem, Invoice } from '../types';

interface DataContextType {
    bookings: Booking[];
    services: Service[];
    galleryItems: GalleryItem[];
    invoices: Invoice[];
    loading: boolean;
    refreshBookings: () => Promise<void>;
    refreshServices: () => Promise<void>;
    refreshGallery: () => Promise<void>;
    refreshInvoices: () => Promise<void>;
    refreshAll: (silent?: boolean) => Promise<void>;
    updateBooking: (id: string, data: Partial<Booking>) => Promise<void>;
    setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
    setServices: React.Dispatch<React.SetStateAction<Service[]>>;
    setGalleryItems: React.Dispatch<React.SetStateAction<GalleryItem[]>>;
    setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);

    const refreshBookings = async () => {
        try {
            const data = await getBookings();
            setBookings(data);
        } catch (error) {
            console.error("Error refreshing bookings:", error);
        }
    };

    const refreshServices = async () => {
        try {
            const data = await getServices();
            setServices(data);
        } catch (error) {
            console.error("Error refreshing services:", error);
        }
    };

    const refreshGallery = async () => {
        try {
            const data = await getGalleryItems();
            setGalleryItems(data);
        } catch (error) {
            console.error("Error refreshing gallery:", error);
        }
    };

    const refreshInvoices = async () => {
        try {
            const data = await getInvoices();
            setInvoices(data);
        } catch (error) {
            console.error("Error refreshing invoices:", error);
        }
    };

    const updateBooking = async (id: string, data: Partial<Booking>) => {
        try {
            await updateBookingDB(id, data);
            await refreshBookings();
        } catch (error) {
            console.error("Error updating booking:", error);
            throw error;
        }
    };

    const refreshAll = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            await Promise.all([
                refreshBookings(),
                refreshServices(),
                refreshGallery(),
                refreshInvoices()
            ]);
        } catch (error) {
            console.error("Error refreshing data:", error);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        refreshAll();
    }, []);

    return (
        <DataContext.Provider value={{
            bookings,
            services,
            galleryItems,
            invoices,
            loading,
            refreshBookings,
            refreshServices,
            refreshGallery,
            refreshInvoices,
            refreshAll,
            updateBooking,
            setBookings,
            setServices,
            setGalleryItems,
            setInvoices
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};
