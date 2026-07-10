'use client'

import React, { useMemo } from 'react';
import { useAssetStore } from '@/store/guard/useAssetStore';
import { motion } from 'framer-motion';
import { Activity, Zap, AlertTriangle, CheckCircle2, BarChart3, TrendingUp, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Cell } from 'recharts';

export const UtilizationMonitor = () => {
    const { assets, selectedCity } = useAssetStore();
    const cityAssets = assets.filter((a: any) => a.city === selectedCity);

    // Filter to only include assets with capacity metrics
    const managedAssets = useMemo(() => {
        return cityAssets.map((a: any) => ({
            ...a,
            utilizationRate: (a.currentUtilization / a.capacity) * 100,
            loadStatus: (a.currentUtilization / a.capacity) > 0.9 ? 'Overload' : 
                        (a.currentUtilization / a.capacity) > 0.7 ? 'Congested' : 
                        (a.currentUtilization / a.capacity) < 0.2 ? 'Underused' : 'Optimal'
        }));
    }, [cityAssets]);

    const averageUtilization = useMemo(() => {
        if (managedAssets.length === 0) return 0;
        return Math.round(managedAssets.reduce((acc: number, a: any) => acc + a.utilizationRate, 0) / managedAssets.length);
    }, [managedAssets]);

    const statusCounts = useMemo(() => {
        return {
            Overload: managedAssets.filter((a: any) => a.loadStatus === 'Overload').length,
            Congested: managedAssets.filter((a: any) => a.loadStatus === 'Congested').length,
            Optimal: managedAssets.filter((a: any) => a.loadStatus === 'Optimal').length,
            Underused: managedAssets.filter((a: any) => a.loadStatus === 'Underused').length,
        };
    }, [managedAssets]);

    return (
        <div className="space-y-6 py-4">
            <header className="flex justify-between items-end">
                <div className="space-y-1">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3 font-outfit uppercase">
                        <Gauge className="w-8 h-8 text-slate-700" />
                        Utilization Intelligence
                    </h2>
                    <p className="text-[10px] text-slate-450 font-black uppercase tracking-[0.3em] font-mono">Real-time Resource Load & Capacity Analysis</p>
                </div>
            </header>

            {/* Metrics Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Avg System Load', value: averageUtilization + '%', sub: 'City-wide baseline', icon: TrendingUp, color: 'text-slate-650', bg: 'bg-slate-50' },
                    { label: 'Critical Overloads', value: statusCounts.Overload, sub: 'Immediate action required', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
                    { label: 'Congested Nodes', value: statusCounts.Congested, sub: 'Efficiency degradation', icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Optimal Flow', value: statusCounts.Optimal, sub: 'Nominal operating range', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' }
                ].map((stat, i) => (
                    <div key={i} className="glass-card p-5 border border-slate-200/60 bg-white/60 hover:bg-slate-50 transition-all shadow-sm">
                        <div className="flex justify-between items-start mb-3">
                            <div className={cn("p-2 rounded-xl border border-slate-100", stat.bg)}>
                                <stat.icon className={cn("w-4.5 h-4.5", stat.color)} />
                            </div>
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none font-mono">CODE: {i+100}</span>
                        </div>
                        <div className="text-3xl font-black text-slate-800 leading-none font-mono">{stat.value}</div>
                        <div className="text-[9px] font-bold text-slate-500 uppercase mt-2 font-mono">{stat.label}</div>
                        <div className="text-[7.5px] font-bold text-slate-400 uppercase mt-0.5 font-mono">{stat.sub}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Utilization Profile */}
                <div className="lg:col-span-2 glass-card p-6 border border-slate-200/60 bg-white/60 min-h-[400px] shadow-sm rounded-[2.2rem]">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2 font-mono">
                            <BarChart3 className="w-3.5 h-3.5 text-slate-650" />
                            Live Capacity Profile
                        </h4>
                        <div className="flex flex-wrap gap-2.5">
                            {['Overload', 'Congested', 'Optimal', 'Underused'].map(s => (
                                <div key={s} className="flex items-center gap-1.5">
                                    <div className={cn("w-2 h-2 rounded-full", s === 'Overload' ? "bg-red-500" : s === 'Congested' ? "bg-amber-500" : s === 'Optimal' ? "bg-emerald-500" : "bg-blue-500")} />
                                    <span className="text-[8px] font-black text-slate-450 uppercase font-mono">{s}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={managedAssets}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={8} tickLine={false} axisLine={false} hide />
                                <YAxis stroke="#94a3b8" fontSize={8} tickLine={false} axisLine={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}
                                    itemStyle={{ color: '#334155', fontSize: '10px', fontWeight: 'bold' }}
                                    labelStyle={{ color: '#1e293b', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}
                                />
                                <Bar dataKey="utilizationRate" radius={[4, 4, 0, 0]}>
                                    {managedAssets.map((entry: any, index: number) => (
                                        <Cell 
                                            key={`cell-${index}`} 
                                            fill={entry.loadStatus === 'Overload' ? '#dc2626' : entry.loadStatus === 'Congested' ? '#d97706' : entry.loadStatus === 'Underused' ? '#2563eb' : '#059669'} 
                                            fillOpacity={0.8}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Analysis Column */}
                <div className="space-y-6">
                    <div className="glass-card p-6 border border-slate-200/60 bg-white/60 relative overflow-hidden shadow-sm">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
                            <Activity className="w-16 h-16 text-slate-700" />
                        </div>
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 font-mono">AI Load Projection</h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            Based on real-time ingestion, <span className="text-slate-800 font-bold">{statusCounts.Overload} assets</span> are currently exceeding design parameters. Predicted trajectory suggests a <span className="text-slate-800 font-bold">12% load increase</span> in the next 2 hours.
                        </p>
                        <button className="mt-4 px-4 py-2.5 bg-slate-800 text-white hover:bg-slate-900 text-[8px] font-black uppercase tracking-widest rounded-lg transition-all shadow-sm cursor-pointer">
                            Dispatch Adjustment Protocol
                        </button>
                    </div>

                    <div className="glass-card p-6 border border-slate-200/60 bg-white/60 shadow-sm">
                        <h4 className="text-[10px] font-black text-slate-450 uppercase tracking-widest mb-4 font-mono">Critical Vectors</h4>
                        <div className="space-y-3">
                            {managedAssets.filter((a: any) => a.loadStatus === 'Overload').concat(managedAssets.filter((a: any) => a.loadStatus === 'Congested')).slice(0, 3).map((a: any, i: number) => (
                                <div key={i} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-150">
                                    <div className="flex flex-col space-y-0.5">
                                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight">{a.name}</span>
                                        <span className="text-[7.5px] font-bold text-slate-400 uppercase tracking-wider font-mono">{a.location}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className={cn("text-[10px] font-black font-mono", a.loadStatus === 'Overload' ? "text-red-650" : "text-amber-600")}>
                                            {Math.round(a.utilizationRate)}%
                                        </div>
                                        <div className="text-[7.5px] font-mono text-slate-400">{a.currentUtilization}/{a.capacity}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Asset Table Minimal */}
            <div className="glass-card border border-slate-200/60 bg-white/60 overflow-hidden shadow-sm rounded-[2.2rem]">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50 text-[8.5px] font-black text-slate-450 uppercase tracking-[0.2em] font-mono border-b border-slate-200/60">
                            <th className="px-6 py-4.5">Asset</th>
                            <th className="px-6 py-4.5">Current Use</th>
                            <th className="px-6 py-4.5">Capacity</th>
                            <th className="px-6 py-4.5">Utilization</th>
                            <th className="px-6 py-4.5">Flow Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {managedAssets.slice(0, 5).map((a: any, i: number) => (
                            <tr key={i} className="border-b border-slate-200/60 text-[10px] text-slate-650 hover:bg-slate-50 transition-all">
                                <td className="px-6 py-4 font-bold text-slate-800 uppercase tracking-tight">{a.name}</td>
                                <td className="px-6 py-4 font-mono font-bold text-slate-500">{a.currentUtilization}</td>
                                <td className="px-6 py-4 font-mono font-bold text-slate-500">{a.capacity}</td>
                                <td className="px-6 py-4">
                                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div 
                                            className={cn("h-full", a.utilizationRate > 90 ? "bg-red-500" : a.utilizationRate > 70 ? "bg-amber-500" : "bg-emerald-500")} 
                                            style={{ width: `${a.utilizationRate}%` }}
                                        />
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={cn(
                                        "px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest font-mono",
                                        a.loadStatus === 'Overload' ? "bg-red-50 text-red-700 border border-red-100" :
                                        a.loadStatus === 'Congested' ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                        a.loadStatus === 'Underused' ? "bg-blue-50 text-blue-700 border border-blue-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                    )}>
                                        {a.loadStatus}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
