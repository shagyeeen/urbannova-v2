'use client';

import { motion } from 'framer-motion';
import { useAssetStore } from '@/store/response/useAssetStore';
import { RefreshCcw, Search, X, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import StatusDropdown from '@/components/response/dashboard/StatusDropdown';

function AdminPanelContent() {
    const { assets, updateAsset, recalculatePriority, syncWithCSV, isSyncing } = useAssetStore();
    const searchParams = useSearchParams();
    const highlightId = searchParams.get('id');

    const [searchTerm, setSearchTerm] = useState(highlightId || '');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const statuses = [
        'Operational',
        'Maintenance',
        'Warning',
        'Under Repair',
        'Faulty',
        'Severely Damaged'
    ];

    const handleUpdate = (id: string, field: string, value: string | number) => {
        updateAsset(id, { [field]: value });
    };

    const filteredAssets = assets?.filter(a =>
        a.asset_id?.toString().includes(searchTerm) ||
        a.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.asset_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.status?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const totalPages = Math.ceil(filteredAssets.length / itemsPerPage);
    const paginatedAssets = filteredAssets.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Reset to page 1 when search changing
    const handleSearchChange = (val: string) => {
        setSearchTerm(val);
        setCurrentPage(1);
    };

    return (
        <div className="space-y-8 pb-32 text-slate-800">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3 font-outfit">
                        {highlightId ? <AlertCircle className="text-red-500 w-8 h-8 animate-pulse" /> : null}
                        Internal <span className="text-purple-600 text-glow">Override</span> Console
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase italic">
                        {highlightId ? `URGENT RESPONSE MODE: EDITING UNIT_ID ${highlightId}` : 'INFRASTRUCTURE MODIFICATION INTERFACE'}
                    </p>
                </div>
                <div className="flex gap-4">
                    <div className="glass-card flex items-center px-4 py-2 rounded-xl border border-slate-200 bg-white shadow-sm">
                        <Search className="w-4 h-4 text-slate-500 mr-2" />
                        <input
                            type="text"
                            placeholder="Filter by ID/Name..."
                            value={searchTerm}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="bg-transparent border-none focus:ring-0 text-xs text-slate-850 placeholder:text-slate-400 font-mono outline-none"
                        />
                        {searchTerm && (
                            <button onClick={() => handleSearchChange('')} className="cursor-pointer"><X className="w-3 h-3 text-slate-500" /></button>
                        )}
                    </div>
                    <button
                        onClick={async () => {
                            recalculatePriority();
                            try {
                                await syncWithCSV();
                                alert('Global Infrastructure Database Synchronized Successfully.');
                            } catch (e) {
                                alert('Synchronization Failed. Please check system logs.');
                            }
                        }}
                        disabled={isSyncing}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all bg-slate-900 hover:bg-slate-800 border border-slate-950 shadow-sm cursor-pointer group ${isSyncing ? 'opacity-50 cursor-wait' : ''}`}
                    >
                        <RefreshCcw className={`w-4 h-4 text-purple-400 ${isSyncing ? 'animate-spin' : 'group-active:rotate-180 transition-transform'}`} />
                        {isSyncing ? 'Syncing...' : 'Sync All'}
                    </button>
                </div>
            </div>

            <div className="glass-card rounded-[32px] overflow-hidden border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="p-5 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Asset Details</th>
                                <th className="p-5 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Location</th>
                                <th className="p-5 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Global Status</th>
                                <th className="p-5 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Criticality</th>
                                <th className="p-5 text-[10px] font-mono text-slate-500 uppercase tracking-widest text-right">Priority Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedAssets.map((asset) => {
                                const isHighlighted = highlightId === asset.asset_id.toString();
                                return (
                                    <motion.tr
                                        key={asset.asset_id}
                                        layout
                                        className={`${isHighlighted ? 'bg-purple-50/70 border-l-4 border-l-purple-600 shadow-sm' : 'hover:bg-slate-50 transition-colors'} group`}
                                    >
                                        <td className="p-5">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-slate-500 uppercase font-black tracking-tight">{asset.asset_type}</span>
                                                <span className="text-sm font-bold text-slate-900">{asset.name}</span>
                                                <span className="text-[9px] font-mono text-purple-650 mt-0.5">#{asset.asset_id}</span>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <span className="text-xs text-slate-650 font-medium">{asset.location}</span>
                                        </td>
                                        <td className="p-5">
                                            <StatusDropdown
                                                value={asset.status}
                                                options={statuses}
                                                onChange={(val) => handleUpdate(asset.asset_id, 'status', val)}
                                            />
                                        </td>
                                        <td className="p-5 tabular-nums">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex justify-between text-[9px] font-mono">
                                                    <span className="text-slate-500">CRITICALITY</span>
                                                    <span className="text-slate-800 font-bold">{asset.criticality}%</span>
                                                </div>
                                                <div className="w-24 h-1 bg-slate-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-purple-650" style={{ width: `${asset.criticality}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5 text-right font-mono">
                                            <span className={`text-sm font-black ${asset.priority_rank === 1 ? 'text-red-650 text-glow' : 'text-purple-700'}`}>
                                                {Math.round(asset.priority_score)}
                                            </span>
                                            <span className="text-[10px] text-slate-500 ml-2">RANK #{asset.priority_rank}</span>
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                            Showing {Math.min(filteredAssets.length, (currentPage - 1) * itemsPerPage + 1)} - {Math.min(filteredAssets.length, currentPage * itemsPerPage)} of {filteredAssets.length} Units
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className={`p-2 rounded-lg border border-slate-200 text-slate-800 transition-all cursor-pointer ${currentPage === 1 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-100'}`}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <div className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-[10px] font-black text-slate-850 uppercase tracking-widest">
                            Page <span className="text-purple-650 text-glow">{currentPage}</span> <span className="text-slate-500">of</span> {totalPages || 1}
                        </div>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className={`p-2 rounded-lg border border-slate-200 text-slate-800 transition-all cursor-pointer ${currentPage === totalPages || totalPages === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-100'}`}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4 p-8 border border-slate-200 bg-white shadow-sm rounded-3xl border-l-4 border-l-purple-600 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <RefreshCcw className="w-32 h-32 text-slate-700" />
                </div>
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                    <RefreshCcw className="w-6 h-6 animate-spin-slow" />
                </div>
                <div>
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Autonomous Sync engaged</h4>
                    <p className="text-[11px] text-slate-650 font-mono tracking-tight max-w-xl italic mt-1 leading-relaxed">
                        Changes made in this terminal will auto-propagate to the global Chennai infrastructure grid. Asset progress is re-mapped based on status changes, and priority rankings are recalculated in real-time using the priority-v4.1 algorithm.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function AdminPanel() {
    return (
        <Suspense fallback={<div className="text-slate-800 font-mono p-8">Loading Override Console...</div>}>
            <AdminPanelContent />
        </Suspense>
    );
}
