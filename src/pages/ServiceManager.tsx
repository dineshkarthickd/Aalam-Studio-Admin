import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, Edit2, X, Check, Image as ImageIcon } from 'lucide-react';
import { getServices, addService, updateService, deleteService, uploadFile } from '../services/db';
// import { uploadMedia, deleteMedia } from '../services/storage';
import type { Service } from '../types';

export const ServiceManager = () => {
    const [services, setServices] = useState<Service[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState<Partial<Service>>({
        title: '',
        description: '',
        price: '',
        features: [],
        imageUrl: '',
        icon: 'Camera',
        isHighlight: false
    });
    const [featureInput, setFeatureInput] = useState('');
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        const data = await getServices();
        setServices(data);
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const url = await uploadFile(file, 'services');
            setFormData(prev => ({ ...prev, imageUrl: url }));
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed");
        }
        setUploading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateService(editingId, formData);
            } else {
                await addService({
                    ...formData,
                    createdAt: Date.now()
                } as any);
            }
            setIsFormOpen(false);
            setEditingId(null);
            resetForm();
            fetchServices();
        } catch (error) {
            console.error("Error saving service:", error);
        }
    };

    const handleDelete = async (id: string, imageUrl?: string) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await deleteService(id);
            if (imageUrl) {
                // await deleteMedia(imageUrl); // Cloudinary delete requires signed signature
            }
            fetchServices();
        } catch (error) {
            console.error("Error deleting service:", error);
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            price: '',
            features: [],
            imageUrl: '',
            icon: 'Camera',
            isHighlight: false
        });
        setFeatureInput('');
    };

    const addFeature = () => {
        if (!featureInput.trim()) return;
        setFormData(prev => ({
            ...prev,
            features: [...(prev.features || []), featureInput.trim()]
        }));
        setFeatureInput('');
    };

    const removeFeature = (index: number) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features?.filter((_, i) => i !== index)
        }));
    };

    const filteredServices = services.filter(s =>
        s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        Services Manager
                    </h1>
                    <p className="text-gray-400 mt-1">Manage your service packages and offerings</p>
                </div>
                <button
                    onClick={() => { setIsFormOpen(true); resetForm(); }}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl transition-all"
                >
                    <Plus className="w-5 h-5" /> Add Service
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder="Search services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-all"
                />
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map(service => (
                    <motion.div
                        key={service.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-6 relative group overflow-hidden"
                    >
                        {service.imageUrl && (
                            <div className="h-40 -mx-6 -mt-6 mb-4 overflow-hidden">
                                <img src={service.imageUrl} alt={service.title} className="w-full h-full object-cover" />
                            </div>
                        )}
                        <h3 className="text-xl font-bold text-white mb-2">{service.title}</h3>
                        <div className="text-blue-400 font-medium mb-2">{service.price?.replace('$', '₹')}</div>
                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{service.description}</p>

                        <div className="flex flex-wrap gap-2 mb-4">
                            {service.features?.slice(0, 3).map((f, i) => (
                                <span key={i} className="text-xs bg-white/10 px-2 py-1 rounded-full text-gray-300">
                                    {f}
                                </span>
                            ))}
                            {(service.features?.length || 0) > 3 && (
                                <span className="text-xs text-gray-500">+{service.features!.length - 3} more</span>
                            )}
                        </div>

                        <div className="flex gap-2 justify-end mt-4">
                            <button
                                onClick={() => {
                                    setEditingId(service.id);
                                    setFormData(service);
                                    setIsFormOpen(true);
                                }}
                                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-blue-400 transition-colors"
                            >
                                <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleDelete(service.id, service.imageUrl)}
                                className="p-2 bg-white/10 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Modal Form */}
            <AnimatePresence>
                {isFormOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-[#1a1f2e] w-full max-w-2xl rounded-2xl shadow-xl border border-white/10 max-h-[90vh] overflow-y-auto"
                        >
                            <div className="p-6 border-b border-white/10 flex justify-between items-center sticky top-0 bg-[#1a1f2e] z-10">
                                <h2 className="text-xl font-bold text-white">
                                    {editingId ? 'Edit Service' : 'Add New Service'}
                                </h2>
                                <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-white/10 rounded-lg">
                                    <X className="w-5 h-5 text-gray-400" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Cover Image</label>
                                    <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-blue-500/50 transition-colors relative group">
                                        {formData.imageUrl ? (
                                            <div className="relative h-48 w-full">
                                                <img src={formData.imageUrl} alt="Preview" className="h-full w-full object-contain mx-auto rounded-lg" />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <p className="text-white font-medium">Click to Change</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setFormData({ ...formData, imageUrl: '' });
                                                    }}
                                                    className="absolute top-2 right-2 p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg transition-colors z-10"
                                                    title="Remove Image"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 text-gray-400">
                                                <ImageIcon className="w-8 h-8" />
                                                <span>Click to upload cover image</span>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                    </div>
                                    {uploading && <p className="text-blue-400 text-sm mt-2">Uploading...</p>}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Service Title</label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-blue-500 outline-none"
                                            placeholder="e.g. Wedding Photography"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Price Label</label>
                                        <input
                                            type="text"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-blue-500 outline-none"
                                            placeholder="e.g. Starts at ₹1000"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-blue-500 outline-none"
                                        placeholder="Brief description of the service..."
                                    />
                                </div>

                                {/* Features */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Features</label>
                                    <div className="flex gap-2 mb-3">
                                        <input
                                            type="text"
                                            value={featureInput}
                                            onChange={(e) => setFeatureInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                                            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-blue-500 outline-none"
                                            placeholder="Add a feature (e.g. Drone Coverage)"
                                        />
                                        <button
                                            type="button"
                                            onClick={addFeature}
                                            className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg"
                                        >
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {formData.features?.map((f, i) => (
                                            <span key={i} className="flex items-center gap-1 bg-white/10 px-3 py-1 rounded-full text-sm text-gray-300">
                                                {f}
                                                <button type="button" onClick={() => removeFeature(i)} className="hover:text-red-400">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Options */}
                                <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.isHighlight}
                                            onChange={(e) => setFormData({ ...formData, isHighlight: e.target.checked })}
                                            className="w-4 h-4 rounded border-gray-600 text-blue-600 focus:ring-blue-500 bg-gray-700"
                                        />
                                        <span className="text-gray-300 text-sm">Highlight on Home Page</span>
                                    </label>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-white/10 sticky bottom-0 bg-[#1a1f2e]">
                                    <button
                                        type="button"
                                        onClick={() => setIsFormOpen(false)}
                                        className="px-4 py-2 rounded-lg hover:bg-white/5 text-gray-400 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={uploading}
                                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center gap-2 transition-all disabled:opacity-50"
                                    >
                                        <Check className="w-4 h-4" />
                                        Save Service
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
