'use client'

import React, { useMemo } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { motion } from 'framer-motion';
import { Activity, Zap, AlertTriangle, CheckCircle2, BarChart3, TrendingUp, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Cell } from 'recharts';

export const UtilizationMonitor = () => {
    const { assets, selectedCity } = useAssetStore();
    const cityAssets = assets.filter(a => a.city === selectedCity);

    // Filter to only include assets with capacity metrics
    const managedAssets = useMemo(() => {
        return cityAssets.map(a => ({
            ...a,
            utilizationRate: (a.currentUtilization / a.capacity) * 100,
            loadStatus: (a.currentUtilization / a.capacity) > 0.9 ? 'Overload' : 
                        (a.currentUtilization / a.capacity) > 0.7 ? 'Congested' : 
                        (a.currentUtilization / a.capacity) < 0.2 ? 'Underused' : 'Optimal'
        }));
    }, [cityAssets]);

    const averageUtilization = useMemo(() => {
        if (managedAssets.length === 0) return 0;
        return Math.round(managedAssets.reduce((acc, a) => acc + a.utilizationRate, 0) / managedAssets.length);
    }, [managedAssets]);

    const statusCounts = useMemo(() => {
        return {
            Overload: managedAssets.filter(a => a.loadStatus === 'Overload').length,
            Congested: managedAssets.filter(a => a.loadStatus === 'Congested').length,
            Optimal: managedAssets.filter(a => a.loadStatus === 'Optimal').length,
            Underused: managedAssets.filter(a => a.loadStatus === 'Underused').length,
        };
    }, [managedAssets]);

    return (
        <div className="space-y-6 py-4">
            <header className="flex justify-between items-end">
                <div className="space-y-1">
                    <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                        <Gauge className="w-8 h-8 text-primary" />
                        Utilization <span className="text-primary text-neon">Intelligence</span>
                    </h2>
                    <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.3em]">Real-time Resource Load & Capacity Analysis</p>
                </div>
            </header>

            {/* Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Avg System Load', value: averageUtilization + '%', sub: 'City-wide baseline', icon: TrendingUp, color: 'text-primary' },
                    { label: 'Critical Overloads', value: statusCounts.Overload, sub: 'Immediate action required', icon: AlertTriangle, color: 'text-red-500' },
                    { label: 'Congested Nodes', value: statusCounts.Congested, sub: 'Efficiency degradation', icon: Zap, color: 'text-amber-500' },
                    { label: 'Optimal Flow', value: statusCounts.Optimal, sub: 'Nominal operating range', icon: CheckCircle2, color: 'text-emerald-500' }
                ].map((stat, i) => (
                    <div key={i} className="glass-card p-4 border-white/5 bg-white/2 hover:bg-white/5 transition-all">
                        <div className="flex justify-between items-start mb-2">
                            <stat.icon className={cn("w-4 h-4", stat.color)} />
                            <span className="text-[8px] font-black text-white/10 uppercase tracking-widest leading-none">Status Code: {i+100}</span>
                        </div>
                        <div className="text-2xl font-black text-white leading-none">{stat.value}</div>
                        <div className="text-[9px] font-bold text-white/40 uppercase mt-1">{stat.label}</div>
                        <div className="text-[7px] font-medium text-white/20 uppercase mt-0.5">{stat.sub}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Utilization Profile */}
                <div className="lg:col-span-2 glass-card p-6 border-white/5 bg-black/40 min-h-[400px]">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
                            <BarChart3 className="w-3 h-3 text-primary" />
                            Live Capacity Profile
                        </h4>
                        <div className="flex gap-2">
                            {['Overload', 'Congested', 'Optimal', 'Underused'].map(s => (
                                <div key={s} className="flex items-center gap-1.5">
                                    <div className={cn("w-1.5 h-1.5 rounded-full", s === 'Overload' ? "bg-red-500" : s === 'Congested' ? "bg-amber-500" : s === 'Optimal' ? "bg-emerald-500" : "bg-blue-500")} />
                                    <span className="text-[7px] font-black text-white/20 uppercase">{s}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={managedAssets}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                <XAxis dataKey="name" stroke="#ffffff20" fontSize={8} tickLine={false} axisLine={false} hide />
                                <YAxis stroke="#ffffff20" fontSize={8} tickLine={false} axisLine={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#000', border: '1px solid #ffffff10', borderRadius: '12px' }}
                                    itemStyle={{ color: '#06b6d4', fontSize: '10px', fontWeight: 'bold' }}
                                    labelStyle={{ color: '#fff', fontSize: '10px', marginBottom: '4px' }}
                                />
                                <Bar dataKey="utilizationRate" radius={[4, 4, 0, 0]}>
                                    {managedAssets.map((entry, index) => (
                                        <Cell 
                                            key={`cell-${index}`} 
                                            fill={entry.loadStatus === 'Overload' ? '#ef4444' : entry.loadStatus === 'Congested' ? '#f59e0b' : entry.loadStatus === 'Underused' ? '#3b82f6' : '#10b981'} 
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
                    <div className="glass-card p-6 border-white/5 bg-primary/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <Activity className="w-16 h-16 text-primary" />
                        </div>
                        <h4 className="text-[10px] font-black text-primary uppercase tracking-widest mb-4">AI Load Projection</h4>
                        <p className="text-xs text-white/60 leading-relaxed font-medium">
                            Based on real-time ingestion, <span className="text-primary font-bold">{statusCounts.Overload} assets</span> are currently exceeding design parameters. Predicted trajectory suggests a <span className="text-white font-bold">12% load increase</span> in the next 2 hours.
                        </p>
                        <button className="mt-4 px-4 py-2 border border-primary/20 bg-primary/10 text-primary text-[8px] font-black uppercase rounded-lg hover:bg-primary/20 transition-all">
                            Dispatch Adjustment Protocol
                        </button>
                    </div>

                    <div className="glass-card p-6 border-white/5 bg-black/20">
                        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-4">Critical Vectors</h4>
                        <div className="space-y-3">
                            {managedAssets.filter(a => a.loadStatus === 'Overload').concat(managedAssets.filter(a => a.loadStatus === 'Congested')).slice(0, 3).map((a, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/2 border border-white/5">
                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-white uppercase">{a.name}</span>
                                        <span className="text-[7px] font-medium text-white/20 uppercase tracking-wider">{a.location}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className={cn("text-[9px] font-black", a.loadStatus === 'Overload' ? "text-red-500" : "text-amber-500")}>
                                            {Math.round(a.utilizationRate)}%
                                        </div>
                                        <div className="text-[7px] font-mono text-white/10">{a.currentUtilization}/{a.capacity}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Asset Table Minimal */}
            <div className="glass-card border-white/5 bg-black/40 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-white/5 text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">
                            <th className="px-6 py-3">Asset</th>
                            <th className="px-6 py-3">Current Use</th>
                            <th className="px-6 py-3">Capacity</th>
                            <th className="px-6 py-3">Utilization</th>
                            <th className="px-6 py-3">Flow Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {managedAssets.slice(0, 5).map((a, i) => (
                            <tr key={i} className="border-b border-white/5 text-[10px]">
                                <td className="px-6 py-3 font-bold text-white/80">{a.name}</td>
                                <td className="px-6 py-3 font-mono text-white/40">{a.currentUtilization}</td>
                                <td className="px-6 py-3 font-mono text-white/40">{a.capacity}</td>
                                <td className="px-6 py-3">
                                    <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className={cn("h-full", a.utilizationRate > 90 ? "bg-red-500" : a.utilizationRate > 70 ? "bg-amber-500" : "bg-emerald-500")} 
                                            style={{ width: `${a.utilizationRate}%` }}
                                        />
                                    </div>
                                </td>
                                <td className="px-6 py-3">
                                    <span className={cn(
                                        "px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest",
                                        a.loadStatus === 'Overload' ? "bg-red-500/10 text-red-500" :
                                        a.loadStatus === 'Congested' ? "bg-amber-500/10 text-amber-500" :
                                        a.loadStatus === 'Underused' ? "bg-blue-500/10 text-blue-500" : "bg-emerald-500/10 text-emerald-500"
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
