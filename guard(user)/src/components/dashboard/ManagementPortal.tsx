'use client'

import React, { useState } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Check, X, MapPin, Database, Activity, FileText, ChevronRight, Settings, Trash2, Camera, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Asset, City, AssetType, HealthStatus } from '@/types';

export default function ManagementPortal() {
    const { assets, addAsset, updateAsset, selectedCity } = useAssetStore();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingAssetId, setEditingAssetId] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        type: 'Road' as AssetType,
        healthScore: 90,
        status: 'Healthy' as HealthStatus,
        lat: selectedCity === 'Chennai' ? 13.0827 : 11.0168,
        lng: selectedCity === 'Chennai' ? 80.2707 : 76.9558,
        imageUrl: null as string | null,
        capacity: 5000,
        currentUtilization: 2000,
    });

    const cityAssets = assets.filter(a => a.city === selectedCity);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddAsset = async (e: React.FormEvent) => {
        e.preventDefault();
        await addAsset({
            name: formData.name,
            location: formData.location,
            type: formData.type,
            city: selectedCity,
            coordinates: { lat: formData.lat, lng: formData.lng },
            healthScore: formData.healthScore,
            status: formData.status,
            lastInspection: new Date().toISOString().split('T')[0],
            trend: 'stable',
            capacity: formData.capacity,
            currentUtilization: formData.currentUtilization
        }, formData.imageUrl || undefined);
        setIsAddModalOpen(false);
        resetForm();
    };

    const resetForm = () => {
        setFormData({
            name: '',
            location: '',
            type: 'Road',
            healthScore: 90,
            status: 'Healthy',
            lat: selectedCity === 'Chennai' ? 13.0827 : 11.0168,
            lng: selectedCity === 'Chennai' ? 80.2707 : 76.9558,
            imageUrl: null,
            capacity: 5000,
            currentUtilization: 2000,
        });
    };

    return (
        <div className="space-y-8 py-4">
            <header className="flex justify-between items-end">
                <div className="space-y-1">
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                        <Database className="w-8 h-8 text-primary" />
                        Infrastructure <span className="text-primary text-neon">Portal</span>
                    </h2>
                    <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.3em]">Lifecycle & Asset Data Management Hub</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-6 py-3 bg-primary text-black font-bold uppercase text-[10px] tracking-widest rounded-xl hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    Provision New Asset
                </button>
            </header>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Managed Nodes', value: cityAssets.length, icon: Activity, color: 'text-primary' },
                    { label: 'Nominal Health Avg', value: Math.round(cityAssets.reduce((acc, a) => acc + a.healthScore, 0) / (cityAssets.length || 1)) + '%', icon: Check, color: 'text-emerald-500' },
                    { label: 'Critical Overlays', value: cityAssets.filter(a => a.status === 'Critical').length, icon: X, color: 'text-red-500' },
                    { label: 'Active Region', value: selectedCity.toUpperCase(), icon: MapPin, color: 'text-white' }
                ].map((stat, i) => (
                    <div key={i} className="glass-card p-6 flex flex-col items-center text-center border-white/5 bg-white/2 hover:bg-white/5 transition-all">
                        <stat.icon className={cn("w-5 h-5 mb-3", stat.color)} />
                        <span className="text-2xl font-black text-white leading-none">{stat.value}</span>
                        <span className="text-[8px] font-black text-white/20 uppercase mt-2 tracking-widest">{stat.label}</span>
                    </div>
                ))}
            </div>

            {/* Asset Table */}
            <div className="glass-card border-white/10 bg-black/40 overflow-hidden relative">
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                    style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">ID/TYPE</th>
                                <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Asset Name</th>
                                <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Zone/Coordinates</th>
                                <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Integrity</th>
                                <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Status</th>
                                <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cityAssets.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center text-white/20 italic font-mono text-xs">
                                        No assets registered in {selectedCity} sector. Awaiting manual input.
                                    </td>
                                </tr>
                            ) : cityAssets.map((asset) => (
                                <tr key={asset.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-primary/60 uppercase">{asset.type}</span>
                                            <span className="text-[9px] font-mono text-white/20 uppercase mt-0.5">{asset.id}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                       <div className="flex items-center gap-3">
                                           {asset.analysis[0]?.imageUrl && (
                                               <div className="w-8 h-8 rounded border border-white/10 overflow-hidden bg-black flex-shrink-0">
                                                   <img src={asset.analysis[0].imageUrl} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="Issue" />
                                               </div>
                                           )}
                                           <span className="underline decoration-white/10 underline-offset-4 text-white font-bold">{asset.name}</span>
                                       </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-white/60">{asset.location}</span>
                                            <span className="text-[8px] font-mono text-white/10 uppercase mt-0.5">{asset.coordinates.lat.toFixed(4)}, {asset.coordinates.lng.toFixed(4)}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 max-w-[60px] h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <div 
                                                    className={cn("h-full transition-all duration-1000", asset.healthScore > 80 ? "bg-emerald-500" : asset.healthScore > 50 ? "bg-amber-500" : "bg-red-500")}
                                                    style={{ width: `${asset.healthScore}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-mono font-bold text-white/60">{asset.healthScore}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-[#FFF]">
                                        <div className={cn(
                                            "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px]",
                                            asset.status === 'Healthy' ? "bg-emerald-500/10 text-emerald-500" :
                                            asset.status === 'Warning' ? "bg-amber-500/10 text-amber-500" : "bg-red-500/10 text-red-500"
                                        )}>
                                            <div className={cn("w-1.5 h-1.5 rounded-full", asset.status === 'Healthy' ? "bg-emerald-500" : asset.status === 'Warning' ? "bg-amber-500" : "bg-red-500 animate-pulse")} />
                                            {asset.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 hover:bg-white/10 rounded-lg text-white/40 transition-colors" title="Edit Metadata">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button className="p-2 hover:bg-red-500/20 rounded-lg text-white/40 hover:text-red-500 transition-colors" title="Decommission">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                            <ChevronRight className="w-4 h-4 text-white/10" />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Asset Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }} 
                            onClick={() => setIsAddModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md" 
                        />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="glass-card w-full max-w-lg p-8 border-primary/20 bg-black relative z-10 overflow-hidden max-h-[90vh] overflow-y-auto"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
                            
                            <h3 className="text-xl font-black text-white uppercase tracking-tighter mb-8 flex items-center gap-2">
                                <Plus className="w-5 h-5 text-primary" />
                                New Asset Protocol
                            </h3>

                            <form onSubmit={handleAddAsset} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">Name / Identifier</label>
                                    <input 
                                        required
                                        type="text" 
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        placeholder="e.g. Napier Bridge Gamma" 
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-all font-bold placeholder:text-white/10 uppercase" 
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">Asset Category</label>
                                        <select 
                                            value={formData.type}
                                            onChange={(e) => setFormData({...formData, type: e.target.value as AssetType})}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-all font-bold appearance-none cursor-pointer"
                                        >
                                            {['Road', 'Bridge', 'Drainage', 'Traffic Signal', 'Pipeline'].map(t => <option key={t} value={t} className="bg-neutral-900">{t}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">Sector Zone</label>
                                        <input 
                                            required
                                            type="text" 
                                            value={formData.location}
                                            onChange={(e) => setFormData({...formData, location: e.target.value})}
                                            placeholder="e.g. Sector-4 Guindy" 
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-all font-bold uppercase" 
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">Integrity (0-100)</label>
                                        <input 
                                            type="number" 
                                            min="0" max="100"
                                            value={formData.healthScore}
                                            onChange={(e) => {
                                                const score = parseInt(e.target.value);
                                                const status: HealthStatus = score > 80 ? 'Healthy' : score > 50 ? 'Warning' : 'Critical';
                                                setFormData({...formData, healthScore: score, status});
                                            }}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-all font-mono font-bold" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">System Status</label>
                                        <div className={cn(
                                            "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-black uppercase flex items-center gap-2",
                                            formData.status === 'Healthy' ? "text-emerald-500" : formData.status === 'Warning' ? "text-amber-500" : "text-red-500"
                                        )}>
                                            <div className={cn("w-2 h-2 rounded-full", formData.status === 'Healthy' ? "bg-emerald-500" : formData.status === 'Warning' ? "bg-amber-500" : "bg-red-500 animate-pulse")} />
                                            {formData.status}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">Operating Capacity</label>
                                        <input 
                                            type="number" 
                                            value={formData.capacity}
                                            onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-all font-mono font-bold" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">Current Load</label>
                                        <input 
                                            type="number" 
                                            value={formData.currentUtilization}
                                            onChange={(e) => setFormData({...formData, currentUtilization: parseInt(e.target.value)})}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-all font-mono font-bold" 
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white-40 uppercase tracking-widest pl-1">Issue Visual Evidence (Optional)</label>
                                    <div className="flex gap-4 items-center">
                                        <div className="flex-1">
                                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-xl hover:bg-white/5 hover:border-primary/20 transition-all cursor-pointer group relative overflow-hidden">
                                                {formData.imageUrl ? (
                                                    <>
                                                        <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" />
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <span className="text-[8px] font-black text-white uppercase tracking-widest bg-primary text-black px-2 py-1 rounded">Update Evidence</span>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                        <Camera className="w-8 h-8 text-white/10 mb-2 group-hover:text-primary transition-all" />
                                                        <p className="text-[9px] text-white/20 uppercase tracking-widest">Upload Damage Frame</p>
                                                    </div>
                                                )}
                                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                            </label>
                                        </div>
                                        {formData.imageUrl && (
                                            <button 
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, imageUrl: null }))}
                                                className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="button"
                                        onClick={() => { setIsAddModalOpen(false); resetForm(); }}
                                        className="flex-1 py-4 glass-card border-white/5 text-white/40 font-black uppercase text-[10px] tracking-widest rounded-xl hover:text-white transition-all"
                                    >
                                        Cancel Protocol
                                    </button>
                                    <button 
                                        type="submit"
                                        className="flex-1 py-4 bg-primary text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:scale-105 transition-all shadow-[0_0_30px_rgba(6,182,212,0.3)]"
                                    >
                                        Authorize Sync
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
