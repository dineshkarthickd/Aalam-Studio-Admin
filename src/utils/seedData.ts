
import { addService } from '../services/db';
import type { Service } from '../types';

export const DEFAULT_SERVICES: Omit<Service, 'id'>[] = [
    {
        title: "Traditional Photography",
        price: "Pending",
        description: "Classic coverage of your special moments.",
        features: ["Full event coverage", "High resolution images"]
    },
    {
        title: "Traditional Video",
        price: "Pending",
        description: "Cinematic documentation of the event.",
        features: ["HD/4K Recording", "Full length edit"]
    },
    {
        title: "Candid Photography",
        price: "Pending",
        description: "Natural, unposed moments captured artistically.",
        features: ["Artistic editing", "Emotional moments"]
    },
    {
        title: "Candid Video",
        price: "Pending",
        description: "Highlight films capturing the essence of the event.",
        features: ["Cinematic highlights", "Music overlay"]
    },
    {
        title: "Drone",
        price: "Pending",
        description: "Aerial perspective of your venue and event.",
        features: ["4K Drone shots", "Outdoor coverage"]
    },
    {
        title: "360 Video Capture",
        price: "Pending",
        description: "Immersive 360-degree video experience.",
        features: ["Interactive viewing", "VR compatible"]
    },
    {
        title: "Online Live Streaming",
        price: "Pending",
        description: "Broadcast your event to friends and family worldwide.",
        features: ["YouTube/Facebook Live", "Multi-camera setup"]
    },
    {
        title: "TV or LED Projection",
        price: "Pending",
        description: "Live display of the event on large screens.",
        features: ["Projectors or LED Walls", "Live feed"]
    },
    {
        title: "Spot Mixing / Post Production",
        price: "Pending",
        description: "Professional editing and mixing services.",
        features: ["Color correction", "Audio mastering"]
    }
];

export const seedServices = async () => {
    try {
        const promises = DEFAULT_SERVICES.map(service => addService(service));
        await Promise.all(promises);
        return true;
    } catch (error) {
        console.error("Error seeding services:", error);
        return false;
    }
};
