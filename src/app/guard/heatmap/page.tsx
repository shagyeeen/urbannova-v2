'use client';

import { motion } from 'framer-motion';
import ChennaiHeatmap from '@/components/response/dashboard/Heatmap';
import DataLoader from '@/components/response/layout/DataLoader';
import { Map as MapIcon, Shield } from 'lucide-react';

export default function HeatmapPage() {
    return (
        <div className="space-y-8 pb-20">
            <DataLoader />
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-8">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-3 font-outfit">
                        <MapIcon className="w-8 h-8 text-slate-750" />
                        City <span className="text-slate-600">Heatmap</span>
                    </h2>
                    <p className="text-[10px] text-slate-450 font-mono tracking-widest mt-1 uppercase font-bold">GEO-SPATIAL RISK DISTRIBUTION | CHENNAI METRO AREA</p>
                </div>
                <div className="flex gap-4 w-full sm:w-auto">
                    <div className="px-4 py-2.5 bg-white/60 border border-slate-200/60 rounded-xl text-[9px] font-mono font-bold text-slate-500 shadow-sm">ACTIVE SCAN: 100%</div>
                    <div className="px-4 py-2.5 bg-white/60 border border-slate-200/60 rounded-xl text-[9px] font-mono font-bold text-emerald-600 shadow-sm border-emerald-100 bg-emerald-50/20">SIGNAL: STABLE</div>
                </div>
            </div>

            <div className="w-full h-[700px] rounded-[2.2rem] overflow-hidden border border-slate-200/60 shadow-sm">
                <ChennaiHeatmap />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass-card p-6.5 rounded-[2.2rem] border-l-4 border-l-slate-700 bg-white/60 border border-slate-200/60 shadow-sm">
                    <h4 className="text-sm font-black text-slate-800 uppercase mb-4 flex items-center gap-2 font-outfit">
                        <Shield className="w-4 h-4 text-slate-650" />
                        Regional Risk Analysis
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        The AI engine is currently synthesizing real-time data from 12,400+ sensors across the city. High-intensity pulse zones indicate areas with critical infrastructure decay or active hazards. Central Chennai continues to show peak risk levels due to concurrent pipeline and road maintenance.
                    </p>
                </div>
                <div className="glass-card p-6.5 rounded-[2.2rem] border-l-4 border-l-slate-500 font-mono uppercase bg-white/60 border border-slate-200/60 shadow-sm">
                    <h4 className="text-sm font-black text-slate-800 mb-4 font-outfit">Coordinate Telemetry</h4>
                    <div className="space-y-3.5 text-[10px] font-bold">
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                            <span className="text-slate-400">North Chennai Buffer</span>
                            <span className="text-slate-700">LAT: 13.1147 / LON: 80.2872</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                            <span className="text-slate-400">OMR Corridor Sync</span>
                            <span className="text-slate-700">LAT: 12.8954 / LON: 80.2241</span>
                        </div>
                        <div className="flex justify-between pb-0.5">
                            <span className="text-slate-400">T Nagar Grid Status</span>
                            <span className="text-emerald-600 font-black">NOMINAL</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
