'use client';

import { motion } from 'framer-motion';
import { Asset } from '@/store/response/useAssetStore';
import { MapPin, Gauge, Shield, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

interface AssetGridProps {
    assets: Asset[];
    type: string;
}

export default function AssetGrid({ assets, type }: AssetGridProps) {
    const filteredAssets = assets.filter(a => a.asset_type === type);

    if (filteredAssets.length === 0) {
        return (
            <div className="glass-card p-20 rounded-3xl flex flex-col items-center justify-center text-center bg-white border border-slate-200 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 shadow-sm">
                    <Shield className="w-8 h-8 text-slate-500" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">No {type} Data Available</h4>
                <p className="text-sm text-slate-500 max-w-xs">No active infrastructure reports found for this category in the Chennai database.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssets.map((asset, i) => {
                const isCritical = asset.status.toLowerCase().includes('critical') || asset.status.toLowerCase().includes('damage') || asset.status.toLowerCase().includes('severely');
                const isWarning = asset.status.toLowerCase().includes('warning');
                const isHealthy = asset.status.toLowerCase().includes('operational') || asset.status.toLowerCase().includes('healthy');

                const badgeStyle = isCritical 
                    ? 'bg-red-50 text-red-700 border border-red-200' 
                    : isWarning 
                        ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                        : 'bg-green-50 text-green-700 border border-green-200';

                return (
                    <motion.div
                        key={asset.asset_id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass-card p-6 rounded-2xl border border-slate-200 bg-white hover:border-slate-350 transition-all group relative overflow-hidden shadow-sm"
                    >
                        {/* Status Badge */}
                        <div className="absolute top-4 right-4 group-hover:scale-105 transition-transform">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${badgeStyle}`}>
                                {asset.status}
                            </span>
                        </div>

                        <div className="mb-6">
                            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mb-1">UNIT_ID: {asset.asset_id}</p>
                            <h4 className="text-lg font-bold text-slate-900 group-hover:text-slate-800 transition-colors">{asset.name}</h4>
                            <div className="flex items-center gap-2 text-[10px] text-slate-600 mt-1 font-mono">
                                <MapPin className="w-3 h-3 text-slate-500" />
                                {asset.location}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-[10px] mb-1 font-mono">
                                    <span className="text-slate-500 uppercase">Operational Progress</span>
                                    <span className="text-slate-800 font-bold">{asset.progress}%</span>
                                </div>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${asset.progress}%` }}
                                        className="h-full bg-slate-700"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Gauge className="w-3 h-3 text-red-500" />
                                        <span className="text-[9px] text-slate-550 uppercase font-mono">Criticality</span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-800">{asset.criticality}%</p>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="flex items-center gap-2 mb-1">
                                        <AlertTriangle className="w-3 h-3 text-amber-550" />
                                        <span className="text-[9px] text-slate-550 uppercase font-mono">Priority</span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-800">LVL {asset.priority_rank || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[9px] font-mono">
                                <div className="flex items-center gap-1.5 text-slate-500">
                                    <Clock className="w-3 h-3 text-slate-600" />
                                    LAST_SYNC: 2M AGO
                                </div>
                                <div className="flex items-center gap-1.5 text-slate-500">
                                    <CheckCircle2 className="w-3 h-3 text-green-600" />
                                    VERIFIED
                                </div>
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
