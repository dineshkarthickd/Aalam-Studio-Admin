import { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { Upload, X, Home } from 'lucide-react';
import { getHomeHeroImages, addHomeHeroImage, deleteHomeHeroImage, uploadFile } from '../services/db';
import type { HomeHeroImage } from '../services/db';

export const HomeManager = () => {
    const [images, setImages] = useState<HomeHeroImage[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchImages();
    }, []);

    const fetchImages = async () => {
        try {
            const data = await getHomeHeroImages();
            setImages(data);
        } catch (error) {
            console.error("Error fetching hero images:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        setUploading(true);
        const fileArray = Array.from(files);

        try {
            const uploadPromises = fileArray.map(async (file) => {
                const url = await uploadFile(file, 'home_hero');
                const newItem: Omit<HomeHeroImage, 'id'> = {
                    url,
                    title: file.name,
                    createdAt: Date.now()
                };
                const docRef = await addHomeHeroImage(newItem);
                return { ...newItem, id: docRef.id };
            });

            const newItems = await Promise.all(uploadPromises);
            setImages(prev => [...prev, ...newItems]);
        } catch (error) {
            console.error("Error uploading hero images:", error);
            alert("Failed to upload images. Please check your connection.");
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDelete = async (id: string, url: string) => {
        if (!window.confirm("Delete this image from the Home slideshow?")) return;
        try {
            await deleteHomeHeroImage(id);
            setImages(prev => prev.filter(img => img.id !== id));
        } catch (error) {
            console.error("Failed to delete image:", error);
            alert("Could not delete image.");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/10 text-primary">
                    <Home size={32} />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Home Page Manager</h1>
                    <p className="text-muted-foreground">Manage the hero slideshow images for your website.</p>
                </div>
            </div>

            {/* Upload Area */}
            <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/50 rounded-xl p-12 text-center transition-all cursor-pointer"
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files)}
                />

                {uploading ? (
                    <div className="flex flex-col items-center">
                        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-foreground">Uploading...</p>
                    </div>
                ) : (
                    <>
                        <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
                            <Upload size={32} className="text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-2">Upload Hero Images</h3>
                        <p className="text-muted-foreground">Click to browse or drag and drop images here</p>
                    </>
                )}
            </div>

            {/* Image Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {images.map((img) => (
                    <GlassCard key={img.id} className="relative aspect-video p-0 overflow-hidden group">
                        <img
                            src={img.url}
                            alt={img.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                                onClick={(e) => { e.stopPropagation(); handleDelete(img.id, img.url); }}
                                className="p-3 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors backdrop-blur-md"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                            <p className="text-white text-sm truncate">{img.title}</p>
                        </div>
                    </GlassCard>
                ))}
            </div>

            {!loading && images.length === 0 && (
                <div className="text-center text-muted-foreground py-12">
                    No images found. Upload some to get started with your slideshow.
                </div>
            )}
        </div>
    );
};
