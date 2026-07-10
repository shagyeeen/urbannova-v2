'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAssetStore } from '@/store/response/useAssetStore';
import { AlertTriangle, MapPin, Gauge, Cpu, FileText, Image as ImageIcon, CheckCircle2, Shield, Wrench, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PriorityPanel() {
    const { assets, updateAsset } = useAssetStore();
    const [activeDispatch, setActiveDispatch] = useState<{ id: string; name: string } | null>(null);
    const [complaints, setComplaints] = useState<any[]>([]);
    const [selectedComplaint, setSelectedComplaint] = useState<any | null>(null);
    const [isLoadingComplaints, setIsLoadingComplaints] = useState(true);

    const fetchComplaints = async () => {
        try {
            const res = await fetch('/api/admin/complaints');
            if (res.ok) {
                const data = await res.json();
                setComplaints(data);
            }
        } catch (err) {
            console.error("Failed to load complaints in PriorityPanel:", err);
        } finally {
            setIsLoadingComplaints(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
        const interval = setInterval(fetchComplaints, 6000);
        return () => clearInterval(interval);
    }, []);

    const handleDispatch = async (id: string, name: string) => {
        try {
            updateAsset(id, { status: 'Maintenance' });
            setActiveDispatch({ id, name });

            // Auto-update associated pending citizen complaints to 'In Progress'
            try {
                const pendingComplaintsForAsset = complaints.filter(
                    (c: any) => c.asset_id === id && c.status === 'Pending'
                );

                for (const complaint of pendingComplaintsForAsset) {
                    await fetch('/api/admin/complaints', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            complaintId: complaint.id,
                            status: 'In Progress'
                        })
                    });
                }
                fetchComplaints();
            } catch (err) {
                console.error("Failed to sync complaint status during dispatch:", err);
            }
        } catch (e) {
            console.error("Dispatch Failed:", e);
        }
    };

    const handleComplaintDispatch = async (complaintId: string, title: string, assetId?: string) => {
        try {
            // Update complaint status to In Progress
            const res = await fetch('/api/admin/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    complaintId,
                    status: 'In Progress'
                })
            });

            if (res.ok) {
                // If associated with a specific asset, set asset status to Maintenance
                if (assetId) {
                    updateAsset(assetId, { status: 'Maintenance' });
                }
                
                setSelectedComplaint(null);
                setActiveDispatch({ id: complaintId, name: title });
                fetchComplaints();
            }
        } catch (err) {
            console.error("Failed to dispatch complaint:", err);
        }
    };

    // Check if assets are loaded
    if (!assets || assets.length === 0) return <div className="glass-card p-12 text-center text-gray-500 font-mono">Loading telemetry...</div>;

    const sortedAssets = [...assets]
        .sort((a, b) => b.priority_score - a.priority_score)
        .slice(0, 6);

    return (
        <div className="glass-card rounded-2xl p-6 overflow-hidden border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 font-outfit uppercase">
                        <AlertTriangle className="text-red-500 w-5 h-5 shadow-[0_0_10px_#ef4444]" />
                        Incident & Complaints Center
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase">Recommended Response Operations</p>
                </div>
                <div className="flex items-center gap-2 bg-purple-50 border border-purple-200 px-3 py-1 rounded-full text-[10px] font-mono text-purple-700 animate-pulse shadow-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                    Real-time Threat Sync
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Incident Priority Feed */}
                <div className="space-y-4 border-b lg:border-b-0 lg:border-r border-slate-100 pb-8 lg:pb-0 lg:pr-8">
                    <h4 className="text-xs font-black uppercase text-purple-700 tracking-widest mb-4 flex items-center gap-2">
                        <Cpu className="w-4 h-4" />
                        System Incident Telemetry
                    </h4>
                    <div className="flex flex-col gap-4">
                        {sortedAssets.map((asset, index) => (
                            <motion.div
                                key={asset.asset_id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className={cn(
                                    "group glass-card p-5 rounded-2xl border-l-4 transition-all duration-550 hover:scale-[1.01] hover:shadow-md flex flex-col justify-between border border-slate-200 bg-white shadow-sm",
                                    index === 0 ? "border-l-red-500" :
                                    index === 1 ? "border-l-orange-500" : "border-l-purple-500"
                                )}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-3">
                                            <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                                                index === 0 ? 'bg-red-500 text-white shadow-sm' :
                                                index === 1 ? 'bg-orange-500 text-white' : 'bg-purple-900 text-purple-200'
                                            }`}>
                                                P-{index + 1}
                                            </span>
                                            <span className="text-[9px] text-purple-600 font-mono px-1.5 py-0.5 rounded border border-purple-200 bg-purple-50">
                                                #{asset.asset_id}
                                            </span>
                                        </div>
                                        <h4 className="font-black text-slate-900 text-base leading-tight group-hover:text-purple-700 transition-colors truncate">
                                            {asset.name}
                                        </h4>

                                        <div className="mt-4 flex flex-col gap-2 text-[9px] text-slate-500 font-mono uppercase tracking-wider">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-3 h-3 text-purple-600" />
                                                <span className="truncate">{asset.location}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Gauge className="w-3 h-3 text-purple-600" />
                                                Crit: <span className="text-slate-800 font-bold">{asset.criticality}%</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="shrink-0 flex flex-col items-center">
                                        <div className="relative w-14 h-14 flex items-center justify-center">
                                            <svg className="w-full h-full -rotate-90">
                                                <circle
                                                    cx="28" cy="28" r="24"
                                                    className="stroke-slate-100"
                                                    strokeWidth="3"
                                                    fill="transparent"
                                                />
                                                <motion.circle
                                                    cx="28" cy="28" r="24"
                                                    className={`${index === 0 ? 'stroke-red-500' : 'stroke-purple-600'}`}
                                                    strokeWidth="3"
                                                    fill="transparent"
                                                    strokeDasharray="150.8"
                                                    initial={{ strokeDashoffset: 150.8 }}
                                                    animate={{ strokeDashoffset: 150.8 - (150.8 * (100 - (asset.progress || 0)) / 100) }}
                                                    transition={{ duration: 1.5, ease: "easeOut", delay: index * 0.2 }}
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                            <div className="absolute flex flex-col items-center justify-center leading-none">
                                                <span className="text-xs font-black text-slate-900">
                                                    {Math.round(asset.priority_score)}
                                                </span>
                                                <span className="text-[7px] text-slate-500 uppercase mt-0.5 font-bold">IDX</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                                    <div className="min-w-0">
                                        <span className="text-[8px] text-slate-400 uppercase block mb-1">AI Recommendation</span>
                                        <span className="text-[10px] text-purple-700 font-bold truncate block lowercase italic">
                                            {asset.asset_type === 'Bridge' ? 'Structural overhaul' :
                                                asset.asset_type === 'Road' ? 'Grid lockdown' :
                                                    asset.asset_type === 'Drainage' ? 'Clear blockages' :
                                                        'Emergency dispatch'}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => handleDispatch(asset.asset_id, asset.name)}
                                        className="shrink-0 bg-slate-900 hover:bg-slate-800 border border-slate-950 px-4 py-2 rounded-xl text-[9px] font-black text-white transition-all active:scale-95 uppercase tracking-tighter cursor-pointer"
                                    >
                                        Dispatch
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Right Column: Citizen Complaints Feed */}
                <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase text-cyan-700 tracking-widest mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Citizen Complaints Feed
                    </h4>
                    
                    <div className="flex flex-col gap-4">
                        {isLoadingComplaints ? (
                            <div className="glass-card p-12 text-center text-slate-500 font-mono text-xs">Loading logged complaints...</div>
                        ) : complaints.length === 0 ? (
                            <div className="glass-card p-12 text-center text-slate-500 font-mono text-xs italic">
                                Zero active citizen complaints logged.
                            </div>
                        ) : (
                            complaints.slice(0, 6).map((comp, index) => {
                                let parsedDesc = { text: comp.description, image: null, remedies: [] };
                                try {
                                    if (comp.description && comp.description.startsWith('{')) {
                                        parsedDesc = JSON.parse(comp.description);
                                    }
                                } catch (e) {}

                                return (
                                    <motion.div
                                        key={comp.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        onClick={() => setSelectedComplaint({ ...comp, parsedDesc })}
                                        className={cn(
                                            "group glass-card p-5 rounded-2xl border-l-4 transition-all duration-550 hover:scale-[1.01] hover:shadow-md flex flex-col justify-between cursor-pointer border border-slate-200 bg-white shadow-sm",
                                            comp.status === 'Pending' ? "border-l-cyan-500" : "border-l-emerald-500"
                                        )}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-3">
                                                    <span className={cn(
                                                        "text-[9px] font-black px-2 py-0.5 rounded uppercase",
                                                        comp.status === 'Pending' ? "bg-cyan-500 text-black shadow-sm" : "bg-emerald-500 text-black"
                                                    )}>
                                                        {comp.status}
                                                    </span>
                                                    <span className="text-[9px] text-cyan-700 font-mono px-1.5 py-0.5 rounded border border-cyan-200 bg-cyan-50">
                                                        #{comp.id}
                                                    </span>
                                                </div>
                                                <h4 className="font-black text-slate-900 text-base leading-tight group-hover:text-cyan-700 transition-colors truncate">
                                                    {comp.title}
                                                </h4>

                                                <div className="mt-4 flex flex-col gap-2 text-[9px] text-slate-500 font-mono uppercase tracking-wider">
                                                    <div className="flex items-center gap-2">
                                                        <MapPin className="w-3 h-3 text-cyan-600" />
                                                        <span className="truncate">{comp.category}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Shield className="w-3 h-3 text-cyan-600" />
                                                        Severity: <span className={cn(
                                                            "font-bold",
                                                            comp.severity === 'High' || comp.severity === 'Critical' ? "text-red-600" : "text-amber-600"
                                                        )}>{comp.severity}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {parsedDesc.image && (
                                                <div className="shrink-0 w-12 h-12 rounded-xl overflow-hidden border border-slate-200 group-hover:border-cyan-500/30 transition-all flex items-center justify-center bg-slate-50">
                                                    <ImageIcon className="w-5 h-5 text-cyan-600/60 animate-pulse" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                                            <div className="min-w-0">
                                                <span className="text-[8px] text-slate-400 uppercase block mb-1">Source / Contact</span>
                                                <span className="text-[10px] text-cyan-700 font-bold truncate block font-mono">
                                                    {comp.user_email}
                                                </span>
                                            </div>
                                            <span className="text-[9px] font-black text-cyan-700 uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                                                Review Report &rarr;
                                            </span>
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Detail Overlay for Citizen Complaint */}
            <AnimatePresence>
                {selectedComplaint && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-2xl p-8 rounded-[32px] border border-slate-200 bg-white shadow-2xl flex flex-col max-h-[85vh] overflow-y-auto scrollbar-none"
                        >
                            <button
                                onClick={() => setSelectedComplaint(null)}
                                className="absolute top-6 right-6 p-2 rounded-full bg-slate-50 hover:bg-red-55 text-slate-400 hover:text-red-500 border border-slate-200 transition-all cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-700">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <div>
                                    <span className="text-[9px] font-mono font-black text-cyan-700 uppercase tracking-widest">Citizen Complaint Audit File</span>
                                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mt-0.5">
                                        {selectedComplaint.title}
                                    </h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div className="space-y-4">
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                        <div className="flex justify-between items-center text-[10px] font-mono border-b border-slate-100 pb-2">
                                            <span className="text-slate-450">COMPLAINT ID</span>
                                            <span className="text-cyan-700 font-bold">#{selectedComplaint.id}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] font-mono border-b border-slate-100 pb-2">
                                            <span className="text-slate-450">SECTOR / CATEGORY</span>
                                            <span className="text-slate-850 font-bold">{selectedComplaint.category}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] font-mono">
                                            <span className="text-slate-450">RISK SEVERITY</span>
                                            <span className={cn(
                                                "font-black uppercase",
                                                selectedComplaint.severity === 'High' || selectedComplaint.severity === 'Critical' ? "text-red-655" : "text-amber-600"
                                            )}>{selectedComplaint.severity}</span>
                                        </div>
                                    </div>

                                    {/* AI Remedy Recommendations Box */}
                                    <div className="space-y-3">
                                        <h4 className="text-[10px] font-black uppercase tracking-wider text-cyan-700 flex items-center gap-2">
                                            <Wrench className="w-3.5 h-3.5" />
                                            Required Action Remedies
                                        </h4>
                                        <div className="space-y-2">
                                            {selectedComplaint.parsedDesc.remedies && selectedComplaint.parsedDesc.remedies.length > 0 ? (
                                                selectedComplaint.parsedDesc.remedies.map((remedy: string, idx: number) => (
                                                    <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600 shrink-0 mt-0.5" />
                                                        <span className="text-xs text-slate-700 font-bold leading-snug">{remedy}</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600 shrink-0 mt-0.5" />
                                                    <span className="text-xs text-slate-700 font-bold leading-snug">Routine sector inspection & damage assessment required.</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Uploaded Image Box */}
                                <div className="flex flex-col gap-3">
                                    <h4 className="text-[10px] font-black uppercase tracking-wider text-cyan-700 flex items-center gap-2">
                                        <ImageIcon className="w-3.5 h-3.5" />
                                        Inspection Frame Upload
                                    </h4>
                                    <div className="flex-1 min-h-[200px] rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center relative aspect-video group/img">
                                        {selectedComplaint.parsedDesc.image ? (
                                            <>
                                                <img
                                                    src={selectedComplaint.parsedDesc.image}
                                                    alt="Citizen Inspection Upload"
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-cyan-500/5 pointer-events-none opacity-0 group-hover/img:opacity-100 transition-opacity" />
                                            </>
                                        ) : (
                                            <div className="text-center p-6 opacity-30 flex flex-col items-center justify-center">
                                                <ImageIcon className="w-10 h-10 mb-2 text-slate-700" />
                                                <span className="text-[10px] uppercase font-bold tracking-widest font-mono">No visual attachment available</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-slate-655 font-medium leading-relaxed mb-6 border-t border-slate-100 pt-4">
                                {selectedComplaint.parsedDesc.text}
                            </p>

                            {selectedComplaint.status === 'Pending' ? (
                                <button
                                    onClick={() => handleComplaintDispatch(selectedComplaint.id, selectedComplaint.title, selectedComplaint.asset_id)}
                                    className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase text-[10px] tracking-widest rounded-2xl hover:shadow-md transition-all cursor-pointer"
                                >
                                    Authorize Crew Dispatch & Start Work
                                </button>
                            ) : (
                                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-250 flex justify-between items-center text-[10px] font-mono text-emerald-700">
                                    <span>OPERATIONS DISPATCH STATUS</span>
                                    <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-950 font-bold uppercase tracking-widest text-white">ACTIVE / IN PROGRESS</span>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {activeDispatch && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-lg p-8 rounded-[32px] border border-slate-200 bg-white shadow-2xl flex flex-col text-center"
                        >
                            <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 mx-auto mb-6 animate-pulse">
                                <AlertTriangle className="w-8 h-8" />
                            </div>
                            
                            <h3 className="text-xl font-black text-slate-900 font-outfit uppercase tracking-wider mb-2">
                                Emergency Crew Dispatched
                            </h3>
                            
                            <p className="text-sm text-slate-655 font-mono tracking-tight leading-relaxed mb-6">
                                Operations crew has been deployed to secure <span className="text-slate-900 font-bold">{activeDispatch.name}</span> (ID: <span className="text-purple-600 font-bold">#{activeDispatch.id}</span>). Dynamic routing maps and automated status triggers have been synchronization-locked. 
                            </p>

                            <div className="p-4 bg-purple-50 border border-purple-100 rounded-2xl mb-8 flex justify-between items-center text-[10px] font-mono text-purple-700">
                                <span>STATUS TRANSITION</span>
                                <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-950 font-bold uppercase tracking-widest text-white">MAINTENANCE</span>
                            </div>

                            <button
                                onClick={() => setActiveDispatch(null)}
                                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
                            >
                                Acknowledge Operations
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
