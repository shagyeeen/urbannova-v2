'use client';

import { motion, AnimatePresence } from 'framer-motion';
import PriorityPanel from '@/components/response/dashboard/PriorityPanel';
import { useAssetStore } from '@/store/response/useAssetStore';
import {
    AlertTriangle,
    TrendingUp,
    Zap,
    ArrowUpDown,
    Search,
    ChevronLeft,
    ChevronRight,
    Activity,
    Layers,
    ListFilter
} from 'lucide-react';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import AIResponseModal from '@/components/response/dashboard/AIResponseModal';
import { Brain } from 'lucide-react';

export default function PriorityPage() {
    const { assets } = useAssetStore();

    // Inventory Table State
    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState<string>('priority_score');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [groupBy, setGroupBy] = useState<'none' | 'type' | 'status'>('none');
    const itemsPerPage = 10;

    // AI Response State
    const [aiResponse, setAiResponse] = useState('');
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAssetName, setSelectedAssetName] = useState('');

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
        setCurrentPage(1);
    };

    const handleGetAIResponse = async (asset: any) => {
        setSelectedAssetName(asset.name);
        setIsGeneratingAI(true);
        setIsModalOpen(true);
        setAiResponse('Initiating AI handshake with Neural City Engine... Analyzing structural degradation patterns...');

        try {
            const res = await fetch('/api/ai-response', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ asset }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setAiResponse(data.response);
        } catch (err) {
            setAiResponse('Strategist Offline: Please ensure the primary AI Engine API Key is configured in your system environment.');
            console.error(err);
        } finally {
            setIsGeneratingAI(false);
        }
    };

    const filteredAndSortedAssets = useMemo(() => {
        if (!assets) return [];
        let result = assets?.filter(a =>
            a.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.asset_id?.toString().includes(searchTerm) ||
            a.asset_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.status?.toLowerCase().includes(searchTerm.toLowerCase())
        ) || [];

        if (sortField) {
            result.sort((a: any, b: any) => {
                let v1 = a[sortField];
                let v2 = b[sortField];
                if (typeof v1 === 'string') {
                    return sortOrder === 'asc' ? v1.localeCompare(v2) : v2.localeCompare(v1);
                }
                return sortOrder === 'asc' ? v1 - v2 : v2 - v1;
            });
        }
        return result;
    }, [assets, searchTerm, sortField, sortOrder]);

    const groups = useMemo(() => {
        if (groupBy === 'none') return { 'All Monitored Units': filteredAndSortedAssets };

        return filteredAndSortedAssets.reduce((acc: any, asset) => {
            const key = groupBy === 'type' ? asset.asset_type : asset.status;
            if (!acc[key]) acc[key] = [];
            acc[key].push(asset);
            return acc;
        }, {});
    }, [filteredAndSortedAssets, groupBy]);

    const totalPages = Math.ceil(filteredAndSortedAssets.length / itemsPerPage);

    const getPaginatedItems = (items: any[]) => {
        if (groupBy !== 'none') return items; // Show full groups when grouped
        const start = (currentPage - 1) * itemsPerPage;
        return items.slice(start, start + itemsPerPage);
    };

    return (
        <div className="space-y-8 pb-32 text-slate-800">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <h2 className="text-3xl font-black text-slate-950 uppercase tracking-tight flex items-center gap-3">
                        <AlertTriangle className="w-8 h-8 text-red-500" />
                        Command <span className="text-red-650 text-glow">Prioritization</span>
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase italic">GRID STRESS ANALYSIS | INCIDENT QUEUE V4.1</p>
                </motion.div>
                <div className="flex gap-4">
                    <div className="px-4 py-2 glass-card rounded-lg text-[10px] font-mono font-bold text-red-700 bg-red-50 border border-red-200">THREAT LEVEL: MODERATE</div>
                    <div className="px-4 py-2 glass-card rounded-lg text-[10px] font-mono font-bold text-slate-700 bg-slate-100 border border-slate-200">LIVE TELEMETRY ACTIVE</div>
                </div>
            </header>

            <div className="flex flex-col gap-8">
                {/* Decision Logic Card */}
                <div className="glass-card p-10 rounded-3xl border-l-4 border-l-red-500 bg-red-50/50 border border-slate-200 relative overflow-hidden group shadow-sm">
                    <TrendingUp className="w-24 h-24 text-red-500/5 absolute -bottom-6 -right-6 mix-blend-overlay" />
                    <h3 className="text-xl font-black text-slate-900 uppercase mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-500 animate-pulse" />
                        AI Prioritization Engine
                    </h3>
                    <p className="text-sm text-slate-655 leading-relaxed max-w-2xl mb-6">
                        Ranking is dynamically adjusted using a <strong className="text-slate-900">70/30 weight</strong> between structural criticality and operational health.
                        Assets with a Priority Index <span className="text-red-655 font-bold">&gt; 85</span> trigger automatic resource dispatch warnings.
                    </p>
                    <div className="flex gap-3 font-mono text-[9px] uppercase tracking-wider">
                        <div className="px-2 py-1 bg-slate-50 rounded border border-slate-200 text-slate-600">Sync: Local DB</div>
                        <div className="px-2 py-1 bg-slate-50 rounded border border-slate-200 text-slate-800">Algorithm: Weighted Risk</div>
                    </div>
                </div>

                {/* Resource Distribution */}
                <div className="glass-card p-10 rounded-3xl relative overflow-hidden border border-slate-200 bg-white shadow-sm">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Layers className="w-32 h-32 text-slate-400" />
                    </div>
                    <h4 className="text-sm font-black text-slate-950 uppercase mb-8 tracking-widest">Active Fleet Allocation</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {[
                            { label: 'Heavy Maintenance Units', value: 72, color: 'bg-slate-700' },
                            { label: 'Personnel Dispatch', value: 85, color: 'bg-red-500' },
                        ].map((item) => (
                            <div key={item.label} className="space-y-3">
                                <div className="flex justify-between text-[10px] uppercase font-mono text-slate-500">
                                    <span>{item.label}</span>
                                    <span className="text-slate-850 font-black">{item.value}%</span>
                                </div>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${item.value}%` }}
                                        className={`h-full ${item.color}`}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Priority Panel - Moved Below and Full Width */}
                <div className="w-full">
                    <PriorityPanel />
                </div>
            </div>

            {/* Global Inventory with Pagination */}
            <div className="mt-16 space-y-6">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div>
                        <h3 className="text-2xl font-black text-slate-950 uppercase tracking-tight flex items-center gap-3">
                            <Activity className="w-6 h-6 text-slate-700" />
                            Global <span className="text-slate-800">Incident</span> Inventory
                        </h3>
                        <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase italic">Database Query Index | Total {assets?.length || 0} Units</p>
                    </div>

                    <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                        <div className="glass-card flex-1 lg:flex-none flex items-center px-4 py-2 rounded-xl border-slate-200 bg-white shadow-sm group focus-within:border-slate-450">
                            <Search className="w-4 h-4 text-slate-400 mr-2" />
                            <input
                                type="text"
                                placeholder="Search inventory..."
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                className="bg-transparent border-none focus:ring-0 text-xs text-slate-800 font-mono w-full lg:w-48 placeholder:text-slate-355"
                            />
                        </div>

                        <div className="flex gap-2 p-1 glass-card rounded-xl border-slate-200 bg-white shadow-sm shrink-0">
                            <ListFilter className="w-4 h-4 text-slate-400 self-center mx-2" />
                            {(['none', 'type', 'status'] as const).map((g) => (
                                <button
                                    key={g}
                                    onClick={() => { setGroupBy(g); setCurrentPage(1); }}
                                    className={`px-3 py-1.5 rounded-lg text-[9px] uppercase font-bold transition-all ${groupBy === g ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                                >
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-12">
                    {Object.entries(groups).map(([groupTitle, groupAssets]: [string, any], idx) => {
                        const pageItems = getPaginatedItems(groupAssets);
                        if (pageItems.length === 0 && groupBy === 'none') {
                            return <div key="empty" className="glass-card p-20 text-center text-gray-600 font-mono uppercase text-xs">No records matching search query</div>;
                        }
                        if (pageItems.length === 0) return null;

                        return (
                            <motion.div
                                key={groupTitle}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                {groupBy !== 'none' && (
                                    <h5 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.4em] mb-4 flex items-center gap-4">
                                        <div className="w-8 h-[2px] bg-slate-200" />
                                        {groupTitle} ({groupAssets.length})
                                    </h5>
                                )}

                                <div className="glass-card rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-lg">
                                    <div className="overflow-x-auto no-scrollbar">
                                        <table className="w-full text-left border-collapse">
                                            <thead className="bg-slate-50 border-b border-slate-200">
                                                <tr>
                                                    {[
                                                        { key: 'asset_id', label: 'Unit ID' },
                                                        { key: 'name', label: 'Designation' },
                                                        { key: 'status', label: 'State' },
                                                        { key: 'progress', label: 'Health' },
                                                        { key: 'priority_score', label: 'Index' }
                                                    ].map((col) => (
                                                        <th
                                                            key={col.key}
                                                            onClick={() => handleSort(col.key)}
                                                            className="p-5 text-[10px] font-mono text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 group"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                {col.label}
                                                                <ArrowUpDown className={`w-3 h-3 transition-opacity ${sortField === col.key ? 'text-slate-900 opacity-100' : 'opacity-10 group-hover:opacity-50'}`} />
                                                            </div>
                                                        </th>
                                                    ))}
                                                    <th className="p-5 text-right font-mono text-[10px] text-slate-500 uppercase tracking-widest">Control</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {pageItems.map((asset: any) => (
                                                    <tr key={asset.asset_id} className="hover:bg-slate-50/50 transition-colors group/row">
                                                        <td className="p-5 font-mono text-[10px] text-slate-600 group-hover/row:text-slate-950 font-bold">#{asset.asset_id}</td>
                                                        <td className="p-5">
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-bold text-slate-900 truncate max-w-[200px]">{asset.name}</span>
                                                                <span className="text-[9px] text-slate-550 uppercase font-black tracking-tighter">{asset.asset_type}</span>
                                                            </div>
                                                        </td>
                                                        <td className="p-5">
                                                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${asset.status.toLowerCase().includes('operational') ? 'bg-green-50 text-green-700 border-green-200' :
                                                                asset.status.toLowerCase().includes('severely') ? 'bg-red-50 text-red-700 border-red-200' :
                                                                    'bg-yellow-555/10 text-yellow-750 border-yellow-250'
                                                                }`}>
                                                                {asset.status}
                                                            </span>
                                                        </td>
                                                        <td className="p-5">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                                    <div
                                                                        className={`h-full ${asset.progress > 80 ? 'bg-green-600' : asset.progress > 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                                        style={{ width: `${asset.progress}%` }}
                                                                    />
                                                                </div>
                                                                <span className="text-[10px] font-mono text-slate-500">{asset.progress}%</span>
                                                            </div>
                                                        </td>
                                                        <td className="p-5 font-black text-slate-900">
                                                            <span className={`text-xs font-black font-mono ${asset.priority_score > 80 ? 'text-red-650' : 'text-slate-800'}`}>
                                                                {Math.round(asset.priority_score)}
                                                            </span>
                                                        </td>
                                                        <td className="p-5 text-right">
                                                            <div className="flex items-center justify-end gap-3">
                                                                <button
                                                                    onClick={() => handleGetAIResponse(asset)}
                                                                    disabled={isGeneratingAI}
                                                                    className="px-4 py-1.5 rounded-lg bg-slate-50 border border-slate-205 text-[9px] font-black uppercase tracking-widest text-slate-700 hover:bg-slate-900 hover:text-white transition-all flex items-center gap-2 group/ai cursor-pointer"
                                                                >
                                                                    <Brain className="w-3 h-3 group-hover/ai:animate-pulse" />
                                                                    AI Respond
                                                                </button>
                                                                <Link
                                                                    href={`/response?id=${asset.asset_id}`}
                                                                    className="px-4 py-1.5 rounded-lg bg-slate-50 border border-slate-205 text-[9px] font-black uppercase tracking-widest text-slate-650 hover:bg-slate-900 hover:text-white transition-all whitespace-nowrap"
                                                                >
                                                                    Override
                                                                </Link>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Pagination (Only for 'none' grouping) */}
                                    {groupBy === 'none' && totalPages > 1 && (
                                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                                            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                                                Page <span className="text-slate-850 font-bold">{currentPage}</span> / <span className="text-slate-850 font-bold">{totalPages}</span> | Global Incident Inventory: <span className="text-slate-900 font-bold">{filteredAndSortedAssets.length}</span>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                    disabled={currentPage === 1}
                                                    className="p-2 glass-card rounded-lg disabled:opacity-30 hover:bg-slate-100 text-slate-700"
                                                >
                                                    <ChevronLeft className="w-4 h-4" />
                                                </button>

                                                <div className="flex gap-1">
                                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                        let pNum;
                                                        if (totalPages <= 5) pNum = i + 1;
                                                        else if (currentPage <= 3) pNum = i + 1;
                                                        else if (currentPage >= totalPages - 2) pNum = totalPages - 4 + i;
                                                        else pNum = currentPage - 2 + i;

                                                        return (
                                                            <button
                                                                key={pNum}
                                                                onClick={() => setCurrentPage(pNum)}
                                                                className={`w-8 h-8 rounded-lg text-[10px] font-mono font-bold transition-all ${currentPage === pNum ? 'bg-slate-900 text-white' : 'glass-card border-slate-200 text-slate-500 hover:bg-slate-105'
                                                                    }`}
                                                            >
                                                                {pNum}
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                <button
                                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                    disabled={currentPage === totalPages}
                                                    className="p-2 glass-card rounded-lg disabled:opacity-30 hover:bg-slate-100 text-slate-700"
                                                >
                                                    <ChevronRight className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            <AIResponseModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                response={aiResponse}
                assetName={selectedAssetName}
            />
        </div>
    );
}
