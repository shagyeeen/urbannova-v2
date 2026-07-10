'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAssetStore } from '@/store/response/useAssetStore';
import { AlertCircle, MapPin, X, TrendingUp, UserCheck } from 'lucide-react';
import Link from 'next/link';

interface NotificationPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
    const { assets } = useAssetStore();
    const [complaints, setComplaints] = useState<any[]>([]);

    // Get top 5 most critical assets (highest priority score)
    const criticalAssets = [...assets]
        .sort((a, b) => b.priority_score - a.priority_score)
        .slice(0, 5);

    useEffect(() => {
        if (!isOpen) return;
        const fetchComplaints = async () => {
            try {
                const response = await fetch('/api/admin/complaints');
                if (response.ok) {
                    const data = await response.json();
                    setComplaints(data);
                }
            } catch (e) {
                console.error("Failed to load citizen complaints in panel:", e);
            }
        };
        fetchComplaints();
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="absolute right-0 top-14 w-96 glass-panel rounded-3xl border border-purple-500/30 p-5 z-[70] shadow-[0_0_50px_rgba(168,85,247,0.25)] overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <TrendingUp className="w-32 h-32 text-red-500" />
                        </div>

                        <div className="flex items-center justify-between mb-4 relative z-10">
                            <div className="flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-red-500" />
                                <h3 className="text-xs font-black text-white uppercase tracking-widest">Active Alerts</h3>
                            </div>
                            <button onClick={onClose} className="p-1 hover:bg-white/5 rounded-full transition-colors">
                                <X className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>

                        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 relative z-10 no-scrollbar">
                            {/* Section 1: Critical Telemetry Warnings */}
                            <div className="space-y-2.5">
                                <div className="text-[8px] font-black text-gray-500 tracking-[0.2em] uppercase">SURVEILLANCE OVERLAYS</div>
                                {criticalAssets.map((asset) => (
                                    <Link
                                        key={asset.asset_id}
                                        href={`/admin?id=${asset.asset_id}`}
                                        onClick={onClose}
                                        className="block"
                                    >
                                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 hover:bg-red-500/5 transition-all group">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-[10px] font-mono text-red-400">PRIORITY {Math.round(asset.priority_score)}</span>
                                                <span className="text-[8px] font-mono text-gray-600">#{asset.asset_id}</span>
                                            </div>
                                            <h4 className="text-[11px] font-bold text-white group-hover:text-red-400 transition-colors truncate">
                                                {asset.name}
                                            </h4>
                                            <div className="flex items-center gap-1.5 mt-2 text-[9px] text-gray-500 font-mono uppercase">
                                                <MapPin className="w-3 h-3 text-neon-purple" />
                                                <span className="truncate">{asset.location}</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Section 2: Citizen Raised Complaints */}
                            <div className="space-y-2.5 pt-2 border-t border-white/5">
                                <div className="text-[8px] font-black text-neon-purple tracking-[0.2em] uppercase">CITIZEN HAZARD LOGS ({complaints.length})</div>
                                {complaints.slice(0, 4).map((c) => (
                                    <Link
                                        key={c.id}
                                        href={`/admin?id=${c.asset_id}`}
                                        onClick={async () => {
                                            onClose();
                                            // Consecutively transition status to In Progress
                                            try {
                                                await fetch('/api/admin/complaints', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ complaintId: c.id, status: 'In Progress' })
                                                });
                                            } catch (e) {
                                                console.error("Failed to automatically review complaint:", e);
                                            }
                                        }}
                                        className="block"
                                    >
                                        <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/10 hover:border-neon-purple hover:bg-neon-purple/5 transition-all group">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className={`text-[8px] font-black px-1.5 py-0.5 rounded font-mono uppercase ${
                                                    c.severity?.toLowerCase() === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                                                }`}>{c.severity}</span>
                                                <span className="text-[8px] font-mono text-purple-400/60">#{c.id.split('-')[1]?.slice(-5)}</span>
                                            </div>
                                            <h4 className="text-[11px] font-bold text-white group-hover:text-neon-purple transition-colors truncate">
                                                {c.title}
                                            </h4>
                                            <p className="text-[9px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">{c.description}</p>
                                            
                                            <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[8px] font-mono">
                                                <span className="text-gray-600 uppercase">REPORTER: {c.user_email.split('@')[0]}</span>
                                                <span className="text-neon-purple font-bold uppercase tracking-wider bg-neon-purple/10 px-1.5 py-0.5 rounded">DISPATCH PROTOCOL</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                                {complaints.length === 0 && (
                                    <div className="text-center py-4 text-[9px] font-mono text-gray-600 uppercase">Zero unresolved citizen alerts</div>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-white/5 text-center relative z-10">
                            <Link
                                href="/response/priority"
                                onClick={onClose}
                                className="text-[9px] font-black text-neon-purple uppercase tracking-widest hover:text-white transition-colors"
                            >
                                View Incident Telemetry Center
                            </Link>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
