import type { Booking, Service, GalleryItem, Invoice } from '../types';

export const mockBookings: Booking[] = [
    { id: '1', clientName: 'John Doe', clientEmail: 'john@example.com', eventType: 'Wedding Photography', date: '2024-12-25', status: 'Pending' },
    { id: '2', clientName: 'Jane Smith', clientEmail: 'jane@example.com', eventType: 'Birthday Shoot', date: '2024-12-28', status: 'Confirmed' },
    { id: '3', clientName: 'Mike Johnson', clientEmail: 'mike@example.com', eventType: 'Corporate Event', date: '2025-01-05', status: 'Cancelled' },
];

export const mockServices: Service[] = [
    { id: '1', title: 'Wedding Photography', price: '$2,500', description: 'Full day coverage with 2 photographers' },
    { id: '2', title: 'Portrait Session', price: '$300', description: '1 hour session with 10 edited photos' },
    { id: '3', title: 'Event Videography', price: '$1,800', description: 'Highlight reel and full ceremony coverage' },
];

export const mockGallery: GalleryItem[] = Array.from({ length: 6 }).map((_, i) => ({
    id: String(i + 1),
    url: `https://source.unsplash.com/random/800x800?wedding&sig=${i}`,
    type: 'photo',
    title: `Wedding_Shoot_${i + 1}.jpg`
}));

export const mockInvoices: Invoice[] = [
    {
        id: '1',
        invoiceNumber: 'INV-2024-001',
        date: '2024-12-01',
        clientName: 'John Doe',
        clientEmail: 'john@example.com',
        items: [{ description: 'Wedding Package', quantity: 1, price: 2500 }],
        totalAmount: 2500,
        status: 'Paid'
    }
];
