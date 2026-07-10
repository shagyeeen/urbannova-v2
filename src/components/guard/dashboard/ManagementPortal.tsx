'use client'

import React, { useState } from 'react';
import { useAssetStore } from '@/store/guard/useAssetStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Check, X, MapPin, Database, Activity, ChevronRight, Trash2, Camera } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AssetType, HealthStatus } from '@/types';

export default function ManagementPortal() {
    const { assets, addAsset, selectedCity } = useAssetStore();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

    const cityAssets = assets.filter((a: any) => a.city === selectedCity);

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
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3 font-outfit uppercase">
                        <Database className="w-8 h-8 text-slate-700" />
                        Infrastructure Portal
                    </h2>
                    <p className="text-[10px] text-slate-450 font-black uppercase tracking-[0.3em] font-mono">Lifecycle & Asset Data Management Hub</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-5 py-3 bg-slate-800 text-white font-bold uppercase text-[9px] tracking-widest rounded-xl hover:bg-slate-900 hover:scale-101 transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    Provision New Asset
                </button>
            </header>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Managed Nodes', value: cityAssets.length, icon: Activity, color: 'text-slate-650', bg: 'bg-slate-50' },
                    { label: 'Nominal Health Avg', value: Math.round(cityAssets.reduce((acc: number, a: any) => acc + a.healthScore, 0) / (cityAssets.length || 1)) + '%', icon: Check, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Critical Overlays', value: cityAssets.filter((a: any) => a.status === 'Critical').length, icon: X, color: 'text-red-600', bg: 'bg-red-50' },
                    { label: 'Active Region', value: selectedCity.toUpperCase(), icon: MapPin, color: 'text-slate-600', bg: 'bg-slate-50' }
                ].map((stat: any, i: number) => (
                    <div key={i} className="glass-card p-6 flex flex-col items-center text-center border border-slate-200/60 bg-white/60 hover:bg-slate-50 transition-all shadow-sm">
                        <div className={cn("p-2.5 rounded-xl border border-slate-100 mb-3", stat.bg)}>
                            <stat.icon className={cn("w-5 h-5", stat.color)} />
                        </div>
                        <span className="text-3xl font-black text-slate-800 leading-none font-mono">{stat.value}</span>
                        <span className="text-[8px] font-black text-slate-450 uppercase mt-2 tracking-widest font-mono">{stat.label}</span>
                    </div>
                ))}
            </div>

            {/* Asset Table */}
            <div className="glass-card border border-slate-200/60 bg-white/60 overflow-hidden relative shadow-sm rounded-[2.2rem]">
                <div className="absolute inset-0 opacity-[0.01] pointer-events-none"
                    style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200/60 bg-slate-50 text-slate-450">
                                <th className="px-6 py-4.5 text-[9px] font-black uppercase tracking-[0.2em] font-mono">ID/TYPE</th>
                                <th className="px-6 py-4.5 text-[9px] font-black uppercase tracking-[0.2em] font-mono">Asset Name</th>
                                <th className="px-6 py-4.5 text-[9px] font-black uppercase tracking-[0.2em] font-mono">Zone/Coordinates</th>
                                <th className="px-6 py-4.5 text-[9px] font-black uppercase tracking-[0.2em] font-mono">Integrity</th>
                                <th className="px-6 py-4.5 text-[9px] font-black uppercase tracking-[0.2em] font-mono">Status</th>
                                <th className="px-6 py-4.5 text-[9px] font-black uppercase tracking-[0.2em] font-mono">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cityAssets.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic font-mono text-xs">
                                        No assets registered in {selectedCity} sector. Awaiting manual input.
                                    </td>
                                </tr>
                            ) : cityAssets.map((asset: any) => (
                                <tr key={asset.id} className="border-b border-slate-200/60 hover:bg-slate-50 transition-colors group text-slate-650">
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight">{asset.type}</span>
                                            <span className="text-[8.5px] font-mono text-slate-400 uppercase mt-0.5">{asset.id}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                       <div className="flex items-center gap-3">
                                           {asset.analysis[0]?.imageUrl && (
                                               <div className="w-8 h-8 rounded border border-slate-200 overflow-hidden bg-slate-50 flex-shrink-0">
                                                   <img src={asset.analysis[0].imageUrl} className="w-full h-full object-cover transition-all" alt="Evidence" />
                                               </div>
                                           )}
                                           <span className="underline decoration-slate-200 underline-offset-4 text-slate-800 font-bold uppercase tracking-tight">{asset.name}</span>
                                       </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-tight">{asset.location}</span>
                                            <span className="text-[8px] font-mono text-slate-400 uppercase mt-0.5">{asset.coordinates.lat.toFixed(4)}, {asset.coordinates.lng.toFixed(4)}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 max-w-[60px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div 
                                                    className={cn("h-full transition-all duration-1000", asset.healthScore > 80 ? "bg-emerald-500" : asset.healthScore > 50 ? "bg-amber-500" : "bg-red-500")}
                                                    style={{ width: `${asset.healthScore}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-mono font-bold text-slate-600">{asset.healthScore}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-xs font-bold uppercase tracking-widest">
                                        <div className={cn(
                                            "inline-flex items-center gap-2 px-2.5 py-0.5 rounded text-[8.5px] font-mono",
                                            asset.status === 'Healthy' ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                            asset.status === 'Warning' ? "bg-amber-50 text-amber-700 border border-amber-100" : "bg-red-50 text-red-700 border border-red-100"
                                        )}>
                                            <div className={cn("w-1.5 h-1.5 rounded-full", asset.status === 'Healthy' ? "bg-emerald-500" : asset.status === 'Warning' ? "bg-amber-500" : "bg-red-500 animate-pulse")} />
                                            {asset.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors cursor-pointer" title="Edit Metadata">
                                                <Edit2 className="w-3.5 h-3.5" />
                                            </button>
                                            <button className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors cursor-pointer" title="Decommission">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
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
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" 
                        />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="glass-card w-full max-w-lg p-8 border border-slate-200/80 bg-white relative z-10 overflow-hidden max-h-[90vh] overflow-y-auto rounded-[2.2rem] shadow-2xl"
                        >
                            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-8 flex items-center gap-2 font-outfit">
                                <Plus className="w-5 h-5 text-slate-700" />
                                New Asset Protocol
                            </h3>

                            <form onSubmit={handleAddAsset} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">Name / Identifier</label>
                                    <input 
                                        required
                                        type="text" 
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        placeholder="e.g. Napier Bridge Gamma" 
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-slate-400 transition-all font-bold placeholder:text-slate-300 uppercase" 
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">Asset Category</label>
                                        <select 
                                            value={formData.type}
                                            onChange={(e) => setFormData({...formData, type: e.target.value as AssetType})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-750 focus:outline-none focus:border-slate-400 transition-all font-bold appearance-none cursor-pointer uppercase"
                                        >
                                            {['Road', 'Bridge', 'Drainage', 'Traffic Signal', 'Pipeline'].map(t => <option key={t} value={t} className="bg-white text-slate-800">{t}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">Sector Zone</label>
                                        <input 
                                            required
                                            type="text" 
                                            value={formData.location}
                                            onChange={(e) => setFormData({...formData, location: e.target.value})}
                                            placeholder="e.g. Sector-4 Guindy" 
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-slate-400 transition-all font-bold uppercase" 
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">Integrity (0-100)</label>
                                        <input 
                                            type="number" 
                                            min="0" max="100"
                                            value={formData.healthScore}
                                            onChange={(e) => {
                                                const score = parseInt(e.target.value);
                                                const status: HealthStatus = score > 80 ? 'Healthy' : score > 50 ? 'Warning' : 'Critical';
                                                setFormData({...formData, healthScore: score, status});
                                            }}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-slate-400 transition-all font-mono font-bold" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">System Status</label>
                                        <div className={cn(
                                            "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-black uppercase flex items-center gap-2",
                                            formData.status === 'Healthy' ? "text-emerald-700" : formData.status === 'Warning' ? "text-amber-700" : "text-red-700"
                                        )}>
                                            <div className={cn("w-2 h-2 rounded-full", formData.status === 'Healthy' ? "bg-emerald-500" : formData.status === 'Warning' ? "bg-amber-500" : "bg-red-500 animate-pulse")} />
                                            {formData.status}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">Operating Capacity</label>
                                        <input 
                                            type="number" 
                                            value={formData.capacity}
                                            onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-slate-400 transition-all font-mono font-bold" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">Current Load</label>
                                        <input 
                                            type="number" 
                                            value={formData.currentUtilization}
                                            onChange={(e) => setFormData({...formData, currentUtilization: parseInt(e.target.value)})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-slate-400 transition-all font-mono font-bold" 
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest pl-1 font-mono">Issue Visual Evidence (Optional)</label>
                                    <div className="flex gap-4 items-center">
                                        <div className="flex-1">
                                            <label className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer group relative overflow-hidden">
                                                {formData.imageUrl ? (
                                                    <>
                                                        <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                                        <div className="absolute inset-0 flex items-center justify-center bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <span className="text-[8px] font-black text-slate-800 uppercase tracking-widest bg-slate-200 px-2 py-1 rounded">Update Evidence</span>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                        <Camera className="w-8 h-8 text-slate-300 mb-2 group-hover:text-slate-400 transition-all" />
                                                        <p className="text-[9px] text-slate-400 uppercase tracking-widest font-mono">Upload Damage Frame</p>
                                                    </div>
                                                )}
                                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                            </label>
                                        </div>
                                        {formData.imageUrl && (
                                            <button 
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, imageUrl: null }))}
                                                className="p-3 bg-red-50 text-red-650 border border-red-100 rounded-xl hover:bg-red-100 transition-all cursor-pointer"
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
                                        className="flex-1 py-4 border border-slate-200 text-slate-500 hover:text-slate-800 font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer bg-white"
                                    >
                                        Cancel Protocol
                                    </button>
                                    <button 
                                        type="submit"
                                        className="flex-1 py-4 bg-slate-800 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-slate-900 hover:scale-101 transition-all cursor-pointer shadow-sm"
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
