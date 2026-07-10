'use client'

import { useState, useMemo } from 'react';
import { useAssetStore } from '@/store/guard/useAssetStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Activity, CheckCircle2, TrendingUp, Info } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { cn } from '@/lib/utils';

const EG_LOCATIONS_BY_DISTRICT: Record<string, string> = {
    'Chennai': 'Kilambakkam',
    'Coimbatore': 'Gandhipuram',
    'Madurai': 'Mattuthavani',
    'Erode': 'Perundurai',
    'Namakkal': 'Tiruchengode'
};

export const AIAnalyser = () => {
    const { assets, selectedCity } = useAssetStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

    const filteredAssets = useMemo(() => {
        if (!searchQuery) return [];
        return assets.filter((a: any) =>
            a.city === selectedCity &&
            (a.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                a.name.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [assets, searchQuery, selectedCity]);

    const selectedAsset = useMemo(() =>
        assets.find((a: any) => a.id === selectedAssetId),
        [assets, selectedAssetId]);

    // Transparency Data (Predefined/Aggregated)
    const transparencyData = useMemo(() => {
        const cityAssets = assets.filter((a: any) => a.city === selectedCity);
        const allDetections = cityAssets.flatMap((a: any) => a.detections);
        const resolved = allDetections.filter((d: any) => d.isResolved).length;
        const pending = allDetections.filter((d: any) => !d.isResolved).length;

        return [
            { name: 'Processed', value: resolved, color: '#475569' }, // Slate 600
            { name: 'Pending', value: pending, color: '#94a3b8' }    // Slate 400
        ];
    }, [assets, selectedCity]);

    const egLocation = EG_LOCATIONS_BY_DISTRICT[selectedCity] || (assets.find((a: any) => a.city === selectedCity)?.location || 'Sector');

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-12 gap-8">
                {/* Search and Results Section */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    <div className="glass-card p-6 bg-white/60 border border-slate-200/60 relative overflow-hidden group shadow-sm">
                        {/* Decorative Grid */}
                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                            style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(71,85,105,0.2) 1px, transparent 0)', backgroundSize: '24px 24px' }} />

                        {/* Scanning Line */}
                        <motion.div
                            animate={{ top: ['-100%', '100%'] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                            className="absolute left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-slate-400 to-transparent z-0 opacity-40"
                        />

                        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2 relative z-10 font-mono">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-pulse" />
                            Smart Sector Search
                        </h3>
                        <div className="relative z-10">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-700 transition-colors" />
                            <input
                                type="text"
                                placeholder={`Search location (e.g. ${egLocation})...`}
                                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-3 pl-12 pr-4 text-xs font-bold tracking-widest text-slate-700 focus:border-slate-400 outline-none transition-all placeholder:text-slate-350 uppercase"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <AnimatePresence mode='popLayout'>
                            {filteredAssets.map((asset: any) => (
                                <motion.div
                                    key={asset.id}
                                    layout
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={cn(
                                        "p-4.5 transition-all cursor-pointer border rounded-3xl shadow-sm group",
                                        selectedAssetId === asset.id 
                                            ? "bg-slate-800 text-white border-slate-800 shadow-[0_4px_12px_rgba(30,41,59,0.08)]" 
                                            : "glass-card bg-white/60 hover:bg-slate-50 text-slate-700 border-slate-200/60"
                                    )}
                                    onClick={() => setSelectedAssetId(asset.id)}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <h4 className={cn(
                                                "text-xs font-bold transition-colors uppercase tracking-tight",
                                                selectedAssetId === asset.id ? "text-white" : "text-slate-800 group-hover:text-slate-900"
                                            )}>{asset.name}</h4>
                                            <div className={cn(
                                                "flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-widest",
                                                selectedAssetId === asset.id ? "text-white/65" : "text-slate-400"
                                            )}>
                                                <MapPin className="w-3 h-3" /> {asset.location}
                                            </div>
                                        </div>
                                        <div className={cn(
                                            "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider font-mono",
                                            asset.status === 'Healthy' ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                                asset.status === 'Warning' ? "bg-amber-50 text-amber-700 border border-amber-100" : "bg-red-50 text-red-700 border border-red-100"
                                        )}>
                                            {asset.status}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {searchQuery && filteredAssets.length === 0 && (
                            <div className="text-center py-10 glass-card border border-slate-200/60 bg-white/60 text-[10px] font-mono uppercase tracking-widest text-slate-400 italic">
                                no assets found in this sector
                            </div>
                        )}
                        {!searchQuery && (
                            <div className="text-center py-20 bg-white/40 group relative overflow-hidden glass-card border-dashed border-slate-200/60 border-2 rounded-[2rem]">
                                <motion.div
                                    animate={{
                                        scale: [1, 1.05, 1],
                                        opacity: [0.3, 0.5, 0.3]
                                    }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                    className="relative"
                                >
                                    <Activity className="w-12 h-12 mx-auto mb-6 text-slate-400" />
                                </motion.div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700">Neural Uplink Offline</p>
                                <p className="text-[8px] text-slate-400 uppercase mt-2 tracking-widest font-mono italic">awaiting sector coordinates...</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Analysis/Details Section */}
                <div className="col-span-12 lg:col-span-8">
                    <AnimatePresence mode='wait'>
                        {selectedAsset ? (
                            <motion.div
                                key={selectedAsset.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-6"
                            >
                                {/* Asset Overview Header */}
                                <div className="glass-card p-8 border border-slate-200/60 bg-white/60 relative overflow-hidden group min-h-[340px] shadow-sm rounded-[2.2rem]">
                                    {/* Scanning Data Grid Background */}
                                    <div className="absolute inset-0 opacity-[0.015] pointer-events-none"
                                        style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '15px 15px' }} />

                                    <div className="flex flex-col md:flex-row justify-between items-center gap-10 relative z-10">
                                        <div className="flex-1 space-y-4 text-center md:text-left">
                                            <motion.div
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex items-center gap-3 justify-center md:justify-start"
                                            >
                                                <div className="px-2.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[8px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                                                    Neural Uplink Active
                                                </div>
                                                <span className="text-[9px] text-slate-450 font-mono tracking-wider">STRAT-SEC // {selectedCity.toUpperCase()}</span>
                                            </motion.div>

                                            <motion.h2
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="text-4xl font-black text-slate-800 uppercase tracking-tight leading-none font-outfit"
                                            >
                                                {selectedAsset.name}
                                            </motion.h2>

                                            <div className="flex items-center gap-1.5 text-[11px] text-slate-550 font-bold uppercase tracking-wider font-mono">
                                                <MapPin className="w-3.5 h-3.5 text-slate-450" />
                                                <span>{selectedAsset.location}</span>
                                                <span className="text-slate-300">|</span>
                                                <span className="text-[9.5px] text-slate-450">GPS: {selectedAsset.coordinates.lat.toFixed(4)}, {selectedAsset.coordinates.lng.toFixed(4)}</span>
                                            </div>

                                            <div className="flex items-center gap-6 justify-center md:justify-start pt-2">
                                                <div className="flex flex-col">
                                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest font-mono">Scanning Freq</span>
                                                    <span className="text-[10px] font-mono font-bold text-slate-650">44.1 kHz / 32-bit</span>
                                                </div>
                                                <div className="w-px h-8 bg-slate-200" />
                                                <div className="flex flex-col">
                                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest font-mono">Data Stability</span>
                                                    <span className="text-[10px] font-mono font-bold text-emerald-600">OPTIMAL</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* CIRCULAR INTEGRITY GAUGE */}
                                        <div className="relative w-44 h-44 flex items-center justify-center">
                                            <svg className="w-full h-full -rotate-90" viewBox="0 0 192 192">
                                                <circle
                                                    cx="96" cy="96" r="80"
                                                    className="stroke-slate-100 fill-none"
                                                    strokeWidth="6"
                                                />
                                                <motion.circle
                                                    cx="96" cy="96" r="80"
                                                    className="stroke-slate-700 fill-none drop-shadow-[0_2px_8px_rgba(71,85,105,0.08)]"
                                                    strokeWidth="8"
                                                    strokeLinecap="round"
                                                    initial={{ strokeDasharray: "0 503" }}
                                                    animate={{ strokeDasharray: `${(selectedAsset.healthScore / 100) * 503} 503` }}
                                                    transition={{ duration: 2, ease: "easeOut" }}
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                <motion.span
                                                    initial={{ scale: 0.5, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className="text-4xl font-black text-slate-800 font-mono"
                                                >
                                                    {selectedAsset.healthScore.toFixed(0)}<span className="text-xs text-slate-500">%</span>
                                                </motion.span>
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Integrity</span>
                                            </div>

                                            {/* Rotating decoration */}
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                                                className="absolute inset-0 border border-dashed border-slate-200 rounded-full scale-[1.12]"
                                            />
                                        </div>
                                    </div>

                                    {/* 7-DAY MINI GRAPH OVERLAY */}
                                    <div className="h-24 w-full mt-10 relative">
                                        <div className="absolute top-0 left-0 text-[8px] font-black text-slate-400 uppercase tracking-widest pl-2 font-mono">Temporal Variance Index</div>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={selectedAsset.history}>
                                                <defs>
                                                    <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#475569" stopOpacity={0.1} />
                                                        <stop offset="95%" stopColor="#475569" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <Area type="monotone" dataKey="score" stroke="#475569" strokeWidth={2} fillOpacity={1} fill="url(#colorHealth)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Comparison & Action Transparency */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="glass-card p-6 border border-slate-200/60 bg-white/60 relative overflow-hidden shadow-sm">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="text-[9px] font-black text-slate-450 uppercase tracking-[0.2em] font-mono">Authority Processing Rate</h3>
                                            <div className="flex items-center gap-1">
                                                <div className="w-1 h-1 rounded-full bg-slate-500 animate-ping" />
                                                <span className="text-[8px] font-mono text-slate-500 font-bold italic leading-none">REAL-TIME</span>
                                            </div>
                                        </div>

                                        <div className="h-44 w-full relative">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={transparencyData}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={50}
                                                        outerRadius={65}
                                                        paddingAngle={8}
                                                        dataKey="value"
                                                    >
                                                        {transparencyData.map((entry, index) => (
                                                            <Cell
                                                                key={`cell-${index}`}
                                                                fill={entry.color}
                                                                stroke="rgba(255,255,255,0.8)"
                                                                strokeWidth={2}
                                                            />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '10px' }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                                <span className="text-xl font-black text-slate-800 leading-none font-mono">
                                                    {((transparencyData[0].value / (transparencyData[0].value + transparencyData[1].value || 1)) * 100).toFixed(0)}%
                                                </span>
                                                <span className="text-[7px] font-black text-slate-400 uppercase mt-0.5 font-mono">Resolution</span>
                                            </div>
                                        </div>

                                        <div className="flex justify-center gap-6 mt-4">
                                            {transparencyData.map((d: any) => (
                                                <div key={d.name} className="flex flex-col items-center gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: d.color }} />
                                                        <span className="text-[10px] font-bold text-slate-700 uppercase font-mono">{d.value}</span>
                                                    </div>
                                                    <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest font-mono">{d.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="glass-card p-6 border border-slate-200/60 bg-white/60 space-y-4 shadow-sm">
                                        <h3 className="text-[10px] font-black text-slate-450 uppercase tracking-[0.2em] flex items-center gap-2 font-mono">
                                            <TrendingUp className="w-4 h-4 text-slate-550" />
                                            Action Transparency Log
                                        </h3>
                                        <div className="space-y-4 overflow-y-auto max-h-[220px] pr-2 scrollbar-thin">
                                            {selectedAsset.detections.length > 0 ? (
                                                selectedAsset.detections.map((det: any) => (
                                                    <div key={det.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                                                        <div className="flex justify-between items-start">
                                                            <div className="space-y-0.5">
                                                                <span className="text-[11px] font-bold text-slate-800 leading-tight block uppercase">{det.issue}</span>
                                                                <span className="text-[9px] text-slate-450 uppercase font-mono block">Status: {det.isResolved ? 'Resolved' : 'In Progress'}</span>
                                                            </div>
                                                            {det.isResolved ? (
                                                                <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded">
                                                                    <span className="text-[8px] font-black text-emerald-700 uppercase">Fixed</span>
                                                                </div>
                                                            ) : (
                                                                <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-100 rounded">
                                                                    <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                                                                    <span className="text-[8px] font-black text-amber-700 uppercase">Active</span>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* PROGRESS STEPS */}
                                                        <div className="space-y-3 relative before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-200">
                                                            {det.progress && det.progress.length > 0 ? (
                                                                det.progress.map((p: any, idx: number) => (
                                                                    <div key={idx} className="relative pl-6">
                                                                        <div className="absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full bg-slate-200 border border-white group-hover:bg-slate-650 transition-colors" />
                                                                        <p className="text-[10px] font-bold text-slate-700">{p.step}</p>
                                                                        <p className="text-[8px] text-slate-400 uppercase mt-0.5 font-mono">{new Date(p.timestamp).toLocaleString()}</p>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div className="pl-6">
                                                                    <p className="text-[9px] italic text-slate-400 font-mono">Awaiting dispatch protocols...</p>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {det.isResolved && det.actionTaken && (
                                                            <div className="pt-2 border-t border-slate-200">
                                                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest font-mono">Final Action</p>
                                                                <p className="text-[10px] text-slate-600 mt-1 font-medium italic">"{det.actionTaken}"</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                                                    <Info className="w-8 h-8 mb-2 text-slate-300" />
                                                    <span className="text-[9px] uppercase font-black tracking-widest font-mono text-slate-400">No Operational Faults Recorded</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 glass-card border-slate-200/60 p-20 border-dashed bg-white/40 rounded-[2rem]">
                                <Activity className="w-12 h-12 mb-4 animate-pulse text-slate-400" />
                                <h3 className="text-md font-bold uppercase tracking-widest text-slate-700 font-outfit">Select an Asset for Deep-Audit</h3>
                                <p className="text-xs mt-2 opacity-60 font-mono">Neural synthesis requires a target sector uplink.</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};
