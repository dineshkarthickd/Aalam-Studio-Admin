import { useState, useRef } from 'react';
import { GlassCard } from '../components/ui/GlassCard';
import { Upload, Image as ImageIcon, Film, X } from 'lucide-react';
import { clsx } from 'clsx';
import { addGalleryItem, deleteGalleryItem, uploadFile } from '../services/db';
import type { GalleryItem } from '../types';
import { Skeleton } from '../components/ui/Skeleton';
import { useData } from '../context/DataContext';

export const Gallery = () => {
    const { galleryItems: items, loading, setGalleryItems: setItems } = useData();
    const [activeTab, setActiveTab] = useState<'photo' | 'video'>('photo');
    const [uploading, setUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        setUploading(true);
        const fileArray = Array.from(files);

        try {
            // Optimistic update placeholders
            const uploadPromises = fileArray.map(async (file) => {
                const type = file.type.startsWith('video') ? 'video' : 'photo';
                const url = await uploadFile(file, 'gallery');

                const newItem: Omit<GalleryItem, 'id'> = {
                    url,
                    type: type as 'photo' | 'video',
                    title: file.name,
                    category: 'Uploads'
                };

                const docRef = await addGalleryItem(newItem);
                return { ...newItem, id: docRef.id };
            });

            const newItems = await Promise.all(uploadPromises);
            setItems(prev => [...prev, ...newItems]);

        } catch (error: any) {
            console.error("Error uploading files:", error);
            alert("Failed to upload files. Please try again.");
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileUpload(e.dataTransfer.files);
    };

    const handleDelete = async (id: string, url: string) => {
        if (window.confirm('Delete this item?')) {
            try {
                await deleteGalleryItem(id);
                setItems(prev => prev.filter(item => item.id !== id));
            } catch (error) {
                console.error("Error deleting item:", error);
                alert("Failed to delete item.");
            }
        }
    };

    const filteredItems = items.filter(item => item.type === activeTab);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-40" />
                </div>
                <div className="flex gap-4 border-b border-border/50 pb-4">
                    <Skeleton className="h-10 w-24 rounded-full" />
                    <Skeleton className="h-10 w-24 rounded-full" />
                </div>
                <div className="columns-1 md:columns-3 lg:columns-4 gap-4 space-y-4">
                    {[...Array(8)].map((_, i) => (
                        <Skeleton key={i} className={`w-full rounded-2xl ${i % 2 === 0 ? 'h-64' : 'h-48'}`} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground">Gallery Management</h1>
                <div className="flex w-full sm:w-auto bg-muted p-1 rounded-lg border border-border">
                    <button
                        onClick={() => setActiveTab('photo')}
                        className={clsx(
                            "flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2",
                            activeTab === 'photo' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <ImageIcon size={16} /> Photos
                    </button>
                    <button
                        onClick={() => setActiveTab('video')}
                        className={clsx(
                            "flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2",
                            activeTab === 'video' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Film size={16} /> Videos
                    </button>
                </div>
            </div>

            {/* Upload Area */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={clsx(
                    "border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 cursor-pointer",
                    isDragging
                        ? "border-primary bg-primary/5 scale-[1.02]"
                        : "border-border hover:border-primary/50 hover:bg-muted/50"
                )}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    accept={activeTab === 'photo' ? "image/*" : "video/*"}
                    onChange={(e) => handleFileUpload(e.target.files)}
                />

                {uploading ? (
                    <div className="text-foreground">
                        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p>Uploading...</p>
                    </div>
                ) : (
                    <>
                        <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
                            <Upload size={32} className={isDragging ? "text-primary" : "text-muted-foreground"} />
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-2">Upload {activeTab === 'photo' ? 'Photos' : 'Videos'}</h3>
                        <p className="text-muted-foreground mb-6">Drag and drop your files here, or click to browse</p>
                        <button className="glass-button bg-secondary hover:bg-secondary/80 text-secondary-foreground">
                            Browse Files
                        </button>
                    </>
                )}
            </div>

            {/* Media Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredItems.length === 0 ? (
                    <div className="col-span-full text-center text-muted-foreground py-10">
                        No {activeTab}s found. Upload some to see them here.
                    </div>
                ) : (
                    filteredItems.map((item) => (
                        <GlassCard key={item.id} className="group relative aspect-square p-0 overflow-hidden">
                            {item.type === 'photo' ? (
                                <img
                                    src={item.url}
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            ) : (
                                <video
                                    src={item.url}
                                    className="w-full h-full object-cover"
                                />
                            )}

                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDelete(item.id, item.url);
                                    }}
                                    className="p-2 rounded-full bg-white/10 hover:bg-red-500/20 text-white hover:text-red-400 backdrop-blur-sm transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-sm font-medium text-white truncate">{item.title}</p>
                            </div>
                        </GlassCard>
                    ))
                )}
            </div>
        </div>
    );
};
