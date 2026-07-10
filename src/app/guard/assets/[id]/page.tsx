'use client'

import { useParams, useRouter } from 'next/navigation';
import { useAssetStore } from '@/store/useAssetStore';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import {
    ArrowLeft,
    MapPin,
    Activity,
    ShieldCheck,
    AlertTriangle,
    ShieldAlert,
    Cpu,
    CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function AssetDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { getAssetById } = useAssetStore();
    const asset = getAssetById(id as string);

    const [isGenerating, setIsGenerating] = useState(false);
    const [isGenerated, setIsGenerated] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const handleGeneratePDF = async () => {
        if (!asset) return;
        setIsGenerating(true);

        try {
            const doc = new jsPDF();

            // Premium Header
            doc.setFillColor(30, 41, 59);
            doc.rect(0, 0, 210, 45, 'F');

            doc.setTextColor(241, 245, 249);
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.text('URBANGUARD AI - COMPLIANCE REPORT', 15, 25);

            doc.setFontSize(8);
            doc.setTextColor(148, 163, 184);
            doc.text(`REPORT_ID: ${asset.id}_${Date.now()}`, 15, 35);

            // Branding Accent
            doc.setFillColor(71, 85, 105);
            doc.rect(0, 44, 210, 1, 'F');

            // Asset Overview
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(14);
            doc.text('ASSET IDENTIFICATION', 20, 65);
            doc.setDrawColor(71, 85, 105);
            doc.line(20, 68, 80, 68);

            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text(`Asset Name:`, 25, 80); doc.setFont('helvetica', 'bold'); doc.text(`${asset.name}`, 60, 80);
            doc.setFont('helvetica', 'normal'); doc.text(`Location:`, 25, 88); doc.text(`${asset.location}, ${asset.city}`, 60, 88);
            doc.text(`Asset Type:`, 25, 96); doc.text(`${asset.type}`, 60, 96);
            doc.text(`Internal ID:`, 25, 104); doc.text(`${asset.id}`, 60, 104);

            // Health Metrics
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('VISUAL INSPECTION SUMMARY', 20, 125);
            doc.line(20, 128, 80, 128);

            const statusColor = asset.status === 'Healthy' ? [5, 150, 105] : asset.status === 'Warning' ? [217, 119, 6] : [220, 38, 38];
            doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
            doc.setFontSize(13);
            doc.text(`CURRENT STATUS: ${asset.status.toUpperCase()}`, 25, 140);

            doc.setTextColor(0, 0, 0);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text(`Overall Integrity Score: ${asset.healthScore.toFixed(2)}%`, 25, 150);
            doc.text(`Latest Discovery: ${asset.analysis[0].detectedIssue}`, 25, 158);

            // Vision Analysis
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('AI VISION ANALYSIS', 20, 175);
            doc.line(20, 178, 80, 178);

            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text(`Detection Confidence: ${asset.analysis[0].confidence}%`, 25, 190);
            doc.text(`Severity Level: ${asset.analysis[0].severity}`, 25, 198);
            doc.text(`Analysis Timestamp: ${new Date(asset.analysis[0].timestamp).toLocaleString()}`, 25, 206);

            // Detections Log
            if (asset.detections.length > 0) {
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('VISUAL DETECTION LOG', 20, 225);
                doc.line(20, 228, 80, 228);

                let yPos = 240;
                asset.detections.slice(0, 3).forEach((detection: any, i: number) => {
                    if (yPos > 275) return;
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    doc.text(`[DETECTION-0${i + 1}]`, 25, yPos);
                    doc.setFont('helvetica', 'normal');
                    doc.text(`${detection.description}`, 55, yPos);
                    doc.setFontSize(7);
                    doc.setTextColor(120, 120, 120);
                    doc.text(`${new Date(detection.timestamp).toLocaleString()}`, 55, yPos + 4);
                    doc.setTextColor(0, 0, 0);
                    yPos += 14;
                });
            }

            // Footer
            doc.setFontSize(8);
            doc.setTextColor(180, 180, 180);
            doc.text('URBANGUARD SECURE TELEMETRY - CONFIDENTIAL DOCUMENT', 105, 285, { align: 'center' });
            doc.text(`System Generated on ${new Date().toLocaleString()}`, 105, 290, { align: 'center' });

            await new Promise(r => setTimeout(r, 1500));

            doc.save(`${asset.name.replace(/\s+/g, '_')}_Compliance_Report.pdf`);
            setIsGenerated(true);
            setTimeout(() => setIsGenerated(false), 3000);
        } catch (error) {
            console.error('PDF Generation failed:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    if (!asset) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 font-outfit">Asset Identification Error</h2>
            <p className="text-slate-500 mb-8 font-mono">Node requested for &quot;{id}&quot; is not registered in the UrbanGuard network.</p>
            <button onClick={() => router.back()} className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:scale-101 transition-transform cursor-pointer shadow-sm">
                Return to Navigation
            </button>
        </div>
    );

    const statusIcons: Record<string, any> = {
        Healthy: { icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
        Warning: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
        Critical: { icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50 border-red-100' },
    };

    const statusInfo = statusIcons[asset.status];

    return (
        <div className="space-y-8 py-4 pb-20">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-6">
                    <Link href="/guard/dashboard" className="p-3 bg-white border border-slate-200/60 rounded-xl hover:bg-slate-50 transition-all group shadow-sm">
                        <ArrowLeft className="w-5 h-5 text-slate-400 group-hover:text-slate-700 transition-colors" />
                    </Link>
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 tracking-tight flex flex-wrap items-center gap-4 font-outfit uppercase">
                            {asset.name}
                            <span className={cn(
                                "text-[9px] px-2.5 py-0.5 rounded border border-slate-200/80 bg-slate-50 font-mono tracking-widest text-slate-500 font-bold",
                                asset.status === 'Critical' && "animate-pulse border-red-300 text-red-700 bg-red-50/50"
                            )}>
                                {asset.id}
                            </span>
                        </h2>
                        <p className="text-slate-450 flex items-center gap-2 mt-1 font-bold font-mono text-xs uppercase">
                            <MapPin className="w-4 h-4 text-slate-400" /> {asset.location}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className={cn("flex items-center gap-3 px-5 py-3 rounded-2xl border bg-white/60 shadow-sm", statusInfo.bg)}>
                        <statusInfo.icon className={cn("w-6 h-6", statusInfo.color)} />
                        <div className="flex flex-col">
                            <span className="text-[8.5px] uppercase tracking-widest text-slate-400 font-black font-mono leading-none mb-0.5">Status</span>
                            <span className={cn("text-md font-black uppercase tracking-tight leading-none", statusInfo.color)}>{asset.status}</span>
                        </div>
                    </div>
                    <div className="glass-card p-3 flex flex-col items-center min-w-[100px] border border-slate-200/60 bg-white/60 shadow-sm rounded-2xl">
                        <span className="text-[8.5px] uppercase tracking-widest text-slate-400 font-black font-mono mb-1">Health</span>
                        <span className="text-2xl font-black text-slate-800 font-mono">{asset.healthScore.toFixed(0)}%</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                    <motion.div
                        className="glass-card p-8 min-h-[400px] border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem]"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 font-outfit uppercase">
                                    <Activity className="w-5 h-5 text-slate-700" />
                                    Infrastructure Integrity Audit Details
                                </h3>
                                <p className="text-[10px] text-slate-450 font-bold mt-1 uppercase tracking-widest font-mono">Secure Audit Protocol · Node: {asset.id}</p>
                            </div>
                            <div>
                                <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[9px] font-mono font-bold uppercase tracking-widest text-slate-550 shadow-sm">
                                    Static Audit Record
                                </div>
                            </div>
                        </div>

                        <div className="p-8 rounded-[2rem] border border-slate-200 bg-slate-50 relative overflow-hidden flex flex-col gap-6 shadow-sm">
                            <div className="absolute top-0 right-0 p-6 font-mono text-[8.5px] font-bold text-slate-350 uppercase tracking-widest">
                                Telemetry Sec // GR-772
                            </div>
                            <div className="space-y-2.5">
                                <span className="text-[9px] uppercase font-black tracking-widest text-slate-450 font-mono">Damage Correlation Analysis</span>
                                <h4 className="text-2xl font-black text-slate-800 uppercase tracking-tight leading-tight font-outfit">
                                    {asset.analysis[0].detectedIssue}
                                </h4>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-slate-200/80 font-mono font-bold">
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8.5px] uppercase text-slate-400">AI CONFIDENCE INDEX</span>
                                    <span className="text-sm font-black text-slate-750">{asset.analysis[0].confidence}%</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8.5px] uppercase text-slate-400">THREAT SEVERITY</span>
                                    <span className={cn(
                                        "text-sm font-black uppercase",
                                        asset.analysis[0].severity === 'High' ? 'text-red-600' : 'text-amber-600'
                                    )}>{asset.analysis[0].severity}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8.5px] uppercase text-slate-400">SECURITY PROTOCOL</span>
                                    <span className="text-sm font-black text-emerald-600">VERIFIED GRID</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 pt-8 border-t border-slate-200/60">
                            <div className="space-y-4">
                                <h4 className="text-[9px] uppercase tracking-[0.2em] font-black text-slate-450 mb-4 font-mono">Preventive Actions Required</h4>
                                <div className="space-y-2.5">
                                    {asset.analysis[0].recommendations.map((rec: any, i: number) => (
                                        <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200/60 rounded-xl shadow-sm">
                                            <div className="mt-0.5 p-1 bg-slate-100 rounded-lg">
                                                <CheckCircle2 className="w-3.5 h-3.5 text-slate-650" />
                                            </div>
                                            <p className="text-xs font-bold text-slate-700 leading-tight">{rec}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl shadow-sm">
                                        <span className="text-[8.5px] uppercase font-black text-slate-400 block mb-1 font-mono">Impact Level</span>
                                        <span className={cn(
                                            "text-md font-black uppercase tracking-tight",
                                            asset.analysis[0].severity === 'High' ? 'text-red-600' : 'text-amber-600'
                                        )}>{asset.analysis[0].severity}</span>
                                    </div>
                                    <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl shadow-sm">
                                        <span className="text-[8.5px] uppercase font-black text-slate-400 block mb-1 font-mono">Visual Trend</span>
                                        <span className={cn(
                                            "text-md font-black uppercase tracking-tight font-mono",
                                            asset.trend === 'improving' ? 'text-emerald-600' : asset.trend === 'declining' ? 'text-red-600' : 'text-slate-600'
                                        )}>{asset.trend}</span>
                                    </div>
                                </div>
                                <div className="p-4.5 bg-slate-50 border border-slate-200/60 rounded-2xl shadow-sm">
                                    <span className="text-[8.5px] uppercase font-black text-slate-450 block mb-1 tracking-widest font-mono">Next Scheduled Inspection</span>
                                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider font-mono">Within 48 Hours — TIER 1 RESPONSE</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <div className="h-4" />
                </div>

                <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                    <div className="glass-card p-6 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem]">
                        <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest mb-4 flex items-center gap-2 font-mono">
                            <Cpu className="w-4 h-4 text-slate-400" />
                            Hardware Registry
                        </h3>
                        <div className="space-y-4 font-bold">
                            <div className="flex justify-between items-center py-2 border-b border-slate-200/40">
                                <span className="text-xs text-slate-400 font-mono">Infrastructure Type</span>
                                <span className="text-xs text-slate-700 uppercase tracking-tight font-outfit">{asset.type}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-slate-200/40">
                                <span className="text-xs text-slate-400 font-mono">Last Visual Audit</span>
                                <span className="text-xs text-slate-500 font-mono">{asset.lastInspection}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-slate-200/40">
                                <span className="text-xs text-slate-400 font-mono">Data Integrity</span>
                                <span className="text-xs text-emerald-600 font-mono">NOMINAL</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-xs text-slate-400 font-mono">Communication</span>
                                <span className="text-xs text-slate-750 font-mono">ENCRYPTED</span>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] flex-1 flex flex-col">
                        <h3 className="text-xs font-black text-slate-450 uppercase tracking-widest mb-4 flex items-center gap-2 font-mono">
                            <ShieldAlert className="w-4 h-4 text-red-550" />
                            Local Incident Log
                        </h3>
                        <div className="space-y-4 flex-1">
                            {asset.detections.map((detection: any, idx: number) => (
                                <div key={idx} className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl space-y-1 shadow-sm font-bold">
                                    <p className="text-[9px] font-black uppercase text-slate-450 tracking-widest font-mono">{detection.issue}</p>
                                    <p className="text-xs text-slate-700 leading-tight uppercase tracking-tight mt-1">{detection.description}</p>
                                    <p className="text-[8.5px] font-mono text-slate-400 uppercase mt-1">{isMounted ? new Date(detection.timestamp).toLocaleString() : '---'}</p>
                                </div>
                            ))}
                            {asset.detections.length === 0 && (
                                <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-30 text-slate-400">
                                    <CheckCircle2 className="w-12 h-12 mb-3 text-slate-300" />
                                    <span className="text-[9px] uppercase font-black tracking-widest italic font-mono">Zero Hazards Detected</span>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={handleGeneratePDF}
                            disabled={isGenerating}
                            className={cn(
                                "mt-6 w-full py-4 text-[9px] uppercase tracking-widest font-black rounded-xl transition-all border cursor-pointer shadow-sm",
                                isGenerating
                                    ? "bg-slate-100 text-slate-400 border-slate-200 animate-pulse"
                                    : isGenerated
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : "bg-slate-800 text-white border-slate-800 hover:bg-slate-900 hover:scale-101"
                            )}
                        >
                            {isGenerating ? 'Packaging Secure PDF...' : isGenerated ? 'Report Downloaded' : 'Generate Compliance PDF'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
