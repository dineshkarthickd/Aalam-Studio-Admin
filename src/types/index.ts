export interface Booking {
    id: string;
    clientName: string;
    clientEmail: string;
    phoneNumber?: string;
    eventCategory: string | string[];
    eventType: string | string[];
    date: string;
    status: 'Pending' | 'Confirmed' | 'Cancelled';
    notes?: string;
}

export interface Service {
    id: string;
    title: string;
    price: string;
    description: string;
    features?: string[];
    imageUrl?: string;
    icon?: string;
    isHighlight?: boolean;
    createdAt?: number;
}

export interface GalleryItem {
    id: string;
    url: string;
    type: 'photo' | 'video';
    title: string;
    category?: string;
}

export interface InvoiceItem {
    description: string;
    quantity: number;
    price: number;
}

export interface Invoice {
    id: string;
    invoiceNumber: string;
    date: string;
    clientName: string;
    clientEmail: string;
    items: InvoiceItem[];
    totalAmount: number;
    status: 'Paid' | 'Unpaid' | 'Overdue';
}
