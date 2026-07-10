'use client';

import { motion } from 'framer-motion';
import ChennaiHeatmap from '@/components/response/dashboard/Heatmap';
import { Map as MapIcon, Shield } from 'lucide-react';

export default function HeatmapPage() {
    return (
        <div className="space-y-8 pb-20">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3 font-outfit">
                        <MapIcon className="w-8 h-8 text-slate-700" />
                        City <span className="text-slate-600">Heatmap</span>
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase font-bold">RED SPATIAL RISK DISTRIBUTION | CHENNAI METRO AREA</p>
                </div>
                <div className="flex gap-4">
                    <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-mono font-bold text-slate-700 shadow-sm">ACTIVE SCAN: 100%</div>
                    <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-mono font-bold text-emerald-700 shadow-sm">SIGNAL: STABLE</div>
                </div>
            </div>

            <div className="w-full h-[700px]">
                <ChennaiHeatmap />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white border border-slate-200 p-6 rounded-2xl border-l-4 border-l-slate-700 shadow-sm">
                    <h4 className="text-sm font-black text-slate-900 uppercase mb-4 flex items-center gap-2 font-outfit">
                        <Shield className="w-4 h-4 text-slate-600" />
                        Regional Risk Analysis
                    </h4>
                    <p className="text-xs text-slate-650 leading-relaxed font-medium">
                        The AI engine is currently synthesizing real-time data from 12,400+ sensors across the city. High-intensity pulse zones indicate areas with critical infrastructure decay or active hazards. Central Chennai continues to show peak risk levels due to concurrent pipeline and road maintenance.
                    </p>
                </div>
                <div className="bg-white border border-slate-200 p-6 rounded-2xl border-l-4 border-l-slate-400 shadow-sm font-mono uppercase">
                    <h4 className="text-sm font-black text-slate-900 mb-4 font-outfit">Coordinate Telemetry</h4>
                    <div className="space-y-2 text-[10px]">
                        <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">North Chennai Buffer</span>
                            <span className="text-slate-800 font-bold">LAT: 13.1147 / LON: 80.2872</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">OMR Corridor Sync</span>
                            <span className="text-slate-800 font-bold">LAT: 12.8954 / LON: 80.2241</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">T Nagar Grid Status</span>
                            <span className="text-slate-800 font-bold">NOMINAL</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
