import { db } from './firebase';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy
} from 'firebase/firestore';
import type { Booking, Service, GalleryItem, Invoice } from '../types';

// Collection References
// Collection References
const bookingsCollection = collection(db, 'bookings');
const servicesCollection = collection(db, 'services');
const galleryCollection = collection(db, 'gallery');
const invoicesCollection = collection(db, 'invoices');

// --- Storage Service (Cloudinary) ---
const CLOUDINARY_CLOUD_NAME = "dmfv4ijh2";
const CLOUDINARY_UPLOAD_PRESET = "aalam_studio_preset";

export const uploadFile = async (file: File, path: string): Promise<string> => {
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
        alert("Please set up Cloudinary keys in admin/src/services/db.ts");
        throw new Error("Cloudinary not configured");
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', path);

    try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || "Upload failed");
        }

        const data = await response.json();
        return data.secure_url;
    } catch (error) {
        console.error("Error uploading file to Cloudinary:", error);
        throw error;
    }
};

// --- Bookings Service ---

export const getBookings = async (): Promise<Booking[]> => {
    const q = query(bookingsCollection, orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Booking));
};

export const addBooking = async (booking: Omit<Booking, 'id'>) => {
    return await addDoc(bookingsCollection, booking);
};

export const updateBookingStatus = async (id: string, status: Booking['status']) => {
    const bookingRef = doc(db, 'bookings', id);
    await updateDoc(bookingRef, { status });
};

export const updateBooking = async (id: string, data: Partial<Booking>) => {
    const bookingRef = doc(db, 'bookings', id);
    await updateDoc(bookingRef, data);
};

export const deleteBooking = async (id: string) => {
    const bookingRef = doc(db, 'bookings', id);
    await deleteDoc(bookingRef);
};

// --- Services Service ---

export const getServices = async (): Promise<Service[]> => {
    const snapshot = await getDocs(servicesCollection);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Service));
};

export const addService = async (service: Omit<Service, 'id'>) => {
    return await addDoc(servicesCollection, service);
};

export const updateService = async (id: string, service: Partial<Service>) => {
    const docRef = doc(db, 'services', id);
    await updateDoc(docRef, service);
};

export const deleteService = async (id: string) => {
    const serviceRef = doc(db, 'services', id);
    await deleteDoc(serviceRef);
};

// --- Gallery Service ---

export const getGalleryItems = async (): Promise<GalleryItem[]> => {
    const snapshot = await getDocs(galleryCollection);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as GalleryItem));
};

export const addGalleryItem = async (item: Omit<GalleryItem, 'id'>) => {
    return await addDoc(galleryCollection, item);
};

export const deleteGalleryItem = async (id: string) => {
    const itemRef = doc(db, 'gallery', id);
    await deleteDoc(itemRef);
};

// --- Invoices Service ---

export const getInvoices = async (): Promise<Invoice[]> => {
    const q = query(invoicesCollection, orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Invoice));
};

export const addInvoice = async (invoice: Omit<Invoice, 'id'>) => {
    return await addDoc(invoicesCollection, invoice);
};

export const deleteInvoice = async (id: string) => {
    const invoiceRef = doc(db, 'invoices', id);
    await deleteDoc(invoiceRef);
};

// --- Home Hero Service ---
const homeHeroCollection = collection(db, 'home_hero');

export interface HomeHeroImage {
    id: string;
    url: string;
    title: string;
    createdAt: number;
}

export const getHomeHeroImages = async (): Promise<HomeHeroImage[]> => {
    const q = query(homeHeroCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as HomeHeroImage));
};

export const addHomeHeroImage = async (image: Omit<HomeHeroImage, 'id'>) => {
    return await addDoc(homeHeroCollection, image);
};

export const deleteHomeHeroImage = async (id: string) => {
    const docRef = doc(db, 'home_hero', id);
    await deleteDoc(docRef);
};
