'use client'

import { useAssetStore } from '@/store/guard/useAssetStore';
import { motion } from 'framer-motion';
import { BarChart3, TrendingDown, ShieldAlert, AlertTriangle, ShieldCheck, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function LeaderboardPage() {
    const { assets, selectedCity } = useAssetStore();
    const cityAssets = assets.filter((a: any) => a.city === selectedCity);

    const sortedAssets = [...cityAssets].sort((a: any, b: any) => a.healthScore - b.healthScore);
    const topRisk = sortedAssets.slice(0, 10);

    return (
        <div className="space-y-8 py-4 pb-20">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3 font-outfit uppercase">
                        <BarChart3 className="w-8 h-8 text-red-500" />
                        At-Risk Priority Leaderboard
                    </h2>
                    <p className="text-slate-450 font-bold text-xs mt-1 uppercase font-mono">Ranking Urban Assets by Visual Damage Severity & AI Detection Frequency</p>
                </div>
                <div className="flex gap-4 w-full sm:w-auto">
                    <div className="p-4.5 bg-white/60 border border-slate-200/60 rounded-2xl flex flex-col items-end shadow-sm w-full sm:w-auto">
                        <span className="text-[8.5px] uppercase font-black text-red-650 tracking-widest mb-1 font-mono">Top Risk Level</span>
                        <span className="text-2xl font-black text-slate-800 font-mono">{sortedAssets[0]?.healthScore ? sortedAssets[0].healthScore.toFixed(1) : 'N/A'}%</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-12 gap-8">
                {/* Left Column: Rankings */}
                <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">
                    {topRisk.map((asset, idx) => (
                        <motion.div
                            key={asset.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="group relative"
                        >
                            <Link href={`/guard/assets/${asset.id}`} className={cn(
                                "flex items-center gap-6 p-6 rounded-[2.2rem] border transition-all duration-300 shadow-sm",
                                asset.status === 'Critical' 
                                    ? "bg-red-50/30 border-red-200/60 hover:bg-red-50/50" 
                                    : "bg-white/60 border-slate-200/60 hover:bg-slate-50"
                            )}>
                                {/* Rank Number */}
                                <div className="w-10 text-center">
                                    <span className={cn(
                                        "text-2xl font-black italic font-mono",
                                        idx === 0 ? "text-red-650" : "text-slate-300"
                                    )}>
                                        #{idx + 1}
                                    </span>
                                </div>

                                {/* Status Badge */}
                                <div className={cn(
                                    "p-3 rounded-2xl border",
                                    asset.status === 'Critical' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-amber-50 border-amber-100 text-amber-600'
                                )}>
                                    {asset.status === 'Critical' ? <ShieldAlert className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                                </div>

                                {/* Basic Info */}
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-md font-bold text-slate-800 group-hover:text-slate-950 transition-colors truncate uppercase tracking-tight">{asset.name}</h3>
                                    <p className="text-[10px] text-slate-450 uppercase font-mono tracking-tighter mt-1 font-bold">
                                        Detected: {asset.analysis[0].detectedIssue} · {asset.type}
                                    </p>
                                </div>

                                {/* Risk Bar Area */}
                                <div className="w-48 hidden md:flex flex-col gap-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[8px] uppercase font-black text-slate-400 tracking-widest font-mono">Visual Damage Index</span>
                                        <span className="text-[10px] font-mono font-bold text-slate-600">{(100 - asset.healthScore).toFixed(1)}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                                        <motion.div
                                            className={cn(
                                                "h-full",
                                                asset.status === 'Critical' ? 'bg-red-550' : 'bg-amber-500'
                                            )}
                                            initial={{ width: 0 }}
                                            animate={{ width: `${100 - asset.healthScore}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Health Score Circle */}
                                <div className="w-20 text-right pr-4">
                                    <span className={cn(
                                        "text-2xl font-black font-mono",
                                        asset.status === 'Critical' ? "text-red-600" : "text-amber-600"
                                    )}>
                                        {asset.healthScore.toFixed(0)}<span className="text-xs text-slate-400 font-bold">%</span>
                                    </span>
                                </div>

                                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-700 group-hover:translate-x-1 transition-all" />
                            </Link>

                        </motion.div>
                    ))}
                </div>

                {/* Right Column: Predictive Section */}
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                    <div className="glass-card p-8 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] sticky top-4">
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3 font-outfit uppercase">
                            <TrendingDown className="w-6 h-6 text-slate-750" />
                            System Risk Summary
                        </h3>

                        <div className="space-y-8">
                            <div className="flex flex-col gap-2.5">
                                <span className="text-[8.5px] text-slate-400 uppercase font-black tracking-widest font-mono">Aggregated Visual Risk</span>
                                <span className="text-xl font-black text-slate-800 tracking-tight font-outfit">NOMINAL STABILITY</span>
                                <p className="text-[10px] italic text-slate-450 leading-relaxed font-bold font-mono">Critical visual hazards are isolated and addressed via preventive response protocols.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-3 border-b border-slate-200/40">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1 rounded bg-red-50 border border-red-100">
                                            <ShieldAlert className="w-4 h-4 text-red-550" />
                                        </div>
                                        <span className="text-xs text-slate-500 font-black font-mono">Critical Nodes</span>
                                    </div>
                                    <span className="text-xs font-black text-red-600 font-mono">{cityAssets.filter((a: any) => a.status === 'Critical').length}</span>
                                </div>
                                <div className="flex justify-between items-center py-3 border-b border-slate-200/40">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1 rounded bg-amber-50 border border-amber-100">
                                            <AlertTriangle className="w-4 h-4 text-amber-600" />
                                        </div>
                                        <span className="text-xs text-slate-500 font-black font-mono">Warning Level</span>
                                    </div>
                                    <span className="text-xs font-black text-amber-600 font-mono">{cityAssets.filter((a: any) => a.status === 'Warning').length}</span>
                                </div>
                                <div className="flex justify-between items-center py-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1 rounded bg-emerald-50 border border-emerald-100">
                                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                        </div>
                                        <span className="text-xs text-slate-500 font-black font-mono">Stable Systems</span>
                                    </div>
                                    <span className="text-xs font-black text-emerald-600 font-mono">{cityAssets.filter((a: any) => a.status === 'Healthy').length}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
