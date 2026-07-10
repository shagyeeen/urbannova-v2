'use client'

import { useAssetStore } from '@/store/guard/useAssetStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { AssetType, HealthStatus } from '@/types';
import { Activity, ShieldCheck, AlertTriangle, ShieldAlert, ChevronRight, MapPin, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface UISelectProps<T> {
    label: string;
    value: T | 'All';
    options: { value: T | 'All'; label: string }[];
    onChange: (value: T | 'All') => void;
}

function UISelect<T extends string>({ label, value, options, onChange }: UISelectProps<T>) {
    const [isOpen, setIsOpen] = useState(false);
    const selectedLabel = options.find(o => o.value === value)?.label || label;

    return (
        <div className="relative min-w-[160px]">
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "px-4 py-2.5 glass-card flex items-center justify-between cursor-pointer transition-all hover:bg-slate-50 border border-slate-200/60 shadow-sm",
                    isOpen ? "bg-slate-100 border-slate-350" : "bg-white/60"
                )}
            >
                <div className="flex flex-col text-left">
                    <span className="text-[8.5px] font-mono font-bold text-slate-450 uppercase tracking-[0.2em] leading-none mb-1">{label}</span>
                    <span className="text-[10px] font-bold text-slate-800 uppercase tracking-widest">{selectedLabel}</span>
                </div>
                <ChevronDown className={cn("w-3.5 h-3.5 text-slate-400 transition-transform duration-300", isOpen && "rotate-180")} />
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.95 }}
                        className="absolute top-full left-0 right-0 mt-2 z-[100] glass-card border border-slate-200 bg-white shadow-md overflow-hidden backdrop-blur-3xl rounded-xl"
                    >
                        {options.map((opt) => (
                            <div
                                key={opt.value}
                                onClick={() => {
                                    onChange(opt.value);
                                    setIsOpen(false);
                                }}
                                className={cn(
                                    "px-4 py-3 text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-colors",
                                    value === opt.value ? "text-slate-800 bg-slate-50 font-black" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                                )}
                            >
                                {opt.label}
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function AssetListPage() {
    const { assets, selectedCity } = useAssetStore();
    const cityAssets = assets.filter((a: any) => a.city === selectedCity);

    const [filterStatus, setFilterStatus] = useState<HealthStatus | 'All'>('All');
    const [filterType, setFilterType] = useState<AssetType | 'All'>('All');
    const [sortOrder, setSortOrder] = useState<'health-desc' | 'health-asc' | 'alpha'>('health-desc');

    const statusIcons: Record<string, any> = {
        Healthy: { icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50 border border-emerald-100 shadow-sm' },
        Warning: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 border border-amber-100 shadow-sm' },
        Critical: { icon: ShieldAlert, color: 'text-red-650', bg: 'bg-red-50 border border-red-100 shadow-sm' },
    };

    const filteredAssets = cityAssets
        .filter((a: any) => (filterStatus === 'All' || a.status === filterStatus))
        .filter((a: any) => (filterType === 'All' || a.type === filterType))
        .sort((a: any, b: any) => {
            if (sortOrder === 'health-desc') return a.healthScore - b.healthScore;
            if (sortOrder === 'health-asc') return b.healthScore - a.healthScore;
            return a.name.localeCompare(b.name);
        });

    return (
        <div className="space-y-10 py-6 px-1">
            <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight font-outfit uppercase">Asset Inventory</h2>
                    <p className="text-slate-500 font-medium text-xs mt-1">{selectedCity} Network Node Registry ({filteredAssets.length} Visible)</p>
                </div>
                <div className="flex flex-wrap gap-4">
                    <UISelect
                        label="Status"
                        value={filterStatus}
                        onChange={(val) => setFilterStatus(val as any)}
                        options={[
                            { value: 'All', label: 'All Cycles' },
                            { value: 'Healthy', label: 'Healthy' },
                            { value: 'Warning', label: 'Warning' },
                            { value: 'Critical', label: 'Critical' }
                        ]}
                    />

                    <UISelect
                        label="Infrastructure"
                        value={filterType}
                        onChange={(val) => setFilterType(val as any)}
                        options={[
                            { value: 'All', label: 'All Utilities' },
                            { value: 'Road', label: 'Roadways' },
                            { value: 'Bridge', label: 'Bridges' },
                            { value: 'Drainage', label: 'Drainage Network' },
                            { value: 'Traffic Signal', label: 'Traffic Grids' },
                            { value: 'Pipeline', label: 'Fluid Pipelines' }
                        ]}
                    />

                    <UISelect
                        label="Priority"
                        value={sortOrder}
                        onChange={(val) => setSortOrder(val as any)}
                        options={[
                            { value: 'health-desc', label: 'Critical First' },
                            { value: 'health-asc', label: 'Healthy First' },
                            { value: 'alpha', label: 'Alphabetical' }
                        ]}
                    />
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[400px]">
                <AnimatePresence mode='popLayout'>
                    {filteredAssets.map((asset: any) => {
                        const status = statusIcons[asset.status];
                        return (
                            <motion.div
                                key={asset.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="group"
                            >
                                <Link href={`/guard/assets/${asset.id}`} className="block glass-card p-6 border border-slate-200/60 bg-white/60 hover:bg-white rounded-[2.2rem] shadow-sm relative overflow-hidden h-full">
                                    <div className={cn(
                                        "absolute top-0 left-0 w-1 h-full",
                                        asset.status === 'Healthy' ? 'bg-emerald-500' :
                                            asset.status === 'Warning' ? 'bg-amber-500' : 'bg-red-500'
                                    )} />

                                    <div className="flex justify-between items-start mb-4">
                                        <div className={cn("p-2 rounded-lg", status.bg)}>
                                            <status.icon className={cn("w-5 h-5", status.color)} />
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[8.5px] uppercase font-mono font-bold text-slate-450 block tracking-widest mb-0.5">Integrity Score</span>
                                            <span className="text-lg font-black text-slate-800 font-outfit">{asset.healthScore.toFixed(0)}%</span>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-md font-bold text-slate-800 group-hover:text-slate-900 transition-colors truncate font-outfit uppercase">{asset.name}</h3>
                                            <p className="text-[10px] text-slate-500 flex items-center gap-1 uppercase tracking-tighter mt-1 font-mono">
                                                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {asset.location}
                                            </p>
                                        </div>

                                        <p className="text-[9.5px] font-mono font-bold text-slate-600 uppercase tracking-tight leading-tight pt-2 border-t border-slate-200">
                                            Analysis: {asset.analysis[0].detectedIssue}
                                        </p>

                                        <div className="flex gap-4 pt-2">
                                            <div className="flex-1">
                                                <span className="text-[8.5px] uppercase font-mono font-bold text-slate-450 block tracking-widest mb-1">Visual Severity</span>
                                                <span className={cn(
                                                    "text-xs font-black uppercase",
                                                    asset.analysis[0].severity === 'High' || asset.analysis[0].severity === 'Critical' ? 'text-red-650' : 'text-amber-600'
                                                )}>{asset.analysis[0].severity}</span>
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-[8.5px] uppercase font-mono font-bold text-slate-455 block tracking-widest mb-1">AI Confidence</span>
                                                <span className="text-xs font-black text-slate-750 italic font-mono">
                                                    {asset.analysis[0].confidence}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-between items-center group-hover:translate-x-1 transition-transform border-t border-slate-100 pt-4">
                                        <span className="text-[9px] font-mono font-bold text-slate-450 uppercase tracking-[0.2em] group-hover:text-slate-800 transition-colors">
                                            View Deep-Dive
                                        </span>
                                        <ChevronRight className="w-4 h-4 text-slate-450 group-hover:text-slate-800 transition-colors" />
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
}
