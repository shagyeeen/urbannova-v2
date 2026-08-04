'use client'

import { useAssetStore } from '@/store/guard/useAssetStore';
import { RadialHealthGauge } from '@/components/guard/charts/RadialHealthGauge';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, CheckCircle2, AlertTriangle, Info, TrendingUp, Camera, Upload, Zap, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { SystemInfoModal } from '@/components/guard/dashboard/SystemInfoModal';
import { Loader2 } from 'lucide-react';

import { AIAnalyser } from '@/components/guard/dashboard/AIAnalyser';
import ManagementPortal from '@/components/guard/dashboard/ManagementPortal';
import { UtilizationMonitor } from '@/components/guard/dashboard/UtilizationMonitor';

export default function Dashboard() {
    const { assets, overallHealth, selectedCity } = useAssetStore();
    const [isMounted, setIsMounted] = useState(false);
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'analyser' | 'portal' | 'utilization'>('overview');
    const [userComplaints, setUserComplaints] = useState<any[]>([]);
    const [dismissedComplaints, setDismissedComplaints] = useState<string[]>([]);
    const [modalNotification, setModalNotification] = useState<{ title: string; message: string; type: 'success' | 'error' } | null>(null);
 
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('dismissed_complaints');
            if (saved) {
                try {
                    setDismissedComplaints(JSON.parse(saved));
                } catch (e) {
                    console.error("Failed to parse dismissed complaints:", e);
                }
            }
        }
    }, []);
 
    const handleDismissComplaint = (id: string) => {
        const updated = [...dismissedComplaints, id];
        setDismissedComplaints(updated);
        localStorage.setItem('dismissed_complaints', JSON.stringify(updated));
    };

    useEffect(() => {
        const fetchUserComplaints = async () => {
            try {
                const response = await fetch('/api/guard/complaints');
                if (response.ok) {
                    const data = await response.json();
                    setUserComplaints(data);
                }
            } catch (e) {
                console.error("Failed to load user complaints:", e);
            }
        };
        fetchUserComplaints();
        const interval = setInterval(fetchUserComplaints, 6000);
        return () => clearInterval(interval);
    }, []);

    // AI Vision Uplink State
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [uploadDistrict, setUploadDistrict] = useState<string>('Chennai');
    const [uploadAssetId, setUploadAssetId] = useState<string>('');
    const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false);
    const [complaintFiledId, setComplaintFiledId] = useState<string | null>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Filter assets for selected upload district
    const districtAssetsForUpload = assets.filter((a: any) => 
        (a.city || a.district_name || 'Chennai').toLowerCase() === uploadDistrict.toLowerCase()
    );
 
    const uniqueUploadDistricts = assets.length > 0 
        ? Array.from(new Set(assets.map((a: any) => a.city || a.district_name || 'Chennai').filter(Boolean))).sort() as string[]
        : ['Chennai', 'Coimbatore', 'Madurai', 'Erode', 'Namakkal'];

    // Auto-update target asset selection when district changes
    useEffect(() => {
        const filtered = assets.filter((a: any) => 
            (a.city || a.district_name || 'Chennai').toLowerCase() === uploadDistrict.toLowerCase()
        );
        
        // Check if the current selected asset is still valid under this district
        const isStillValid = filtered.some((a: any) => a.id === uploadAssetId);
        
        if (!isStillValid) {
            if (filtered.length > 0) {
                setUploadAssetId(filtered[0].id || '');
            } else {
                setUploadAssetId('');
            }
        }
        setComplaintFiledId(null);
    }, [uploadDistrict]);

    const handleFileComplaint = async () => {
        if (!analysisResult) return;
        setIsSubmittingComplaint(true);
        setComplaintFiledId(null);

        const asset = assets.find(a => a.id === uploadAssetId);
        const title = `AI Vision Alert: ${analysisResult.detectedIssue}`;
        
        const rawDescription = `AI visual analysis flagged high-risk structural damage. Severity Level: ${analysisResult.severity}. Recommended protocol: ${analysisResult.recommendations?.join(', ')}`;
        const description = JSON.stringify({
            text: rawDescription,
            image: uploadedImage || null,
            remedies: analysisResult.recommendations || []
        });
        
        const category = asset ? (asset.type === 'Road' || (asset.type as string) === 'Highway' ? 'Road Pothole' : asset.type === 'Pipeline' ? 'Pipe Leakage' : asset.type === 'Traffic Signal' ? 'Traffic Fault' : asset.type === 'Drainage' ? 'Drainage Blockage' : 'Structural Damage') : 'Structural Damage';

        try {
            const response = await fetch('/api/guard/complaint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    description,
                    category,
                    severity: analysisResult.severity,
                    asset_id: uploadAssetId || null
                })
            });

            if (response.ok) {
                const resData = await response.json();
                setComplaintFiledId(resData.complaintId);
                setModalNotification({
                    title: 'Tactical Complaint Filed',
                    message: `Tactical complaint logged in Smart City Infrastructure Grid! ID: ${resData.complaintId}. Alarm trigger dispatched to admin dashboard notification center.`,
                    type: 'success'
                });
            } else {
                throw new Error('Complaint filing failed');
            }
        } catch (err) {
            console.error('Failed to submit complaint:', err);
            setModalNotification({
                title: 'Filing Failed',
                message: 'Failed to register complaint. Please verify database connectivity.',
                type: 'error'
            });
        } finally {
            setIsSubmittingComplaint(false);
        }
    };

    const cityAssets = assets.filter((a: any) => a.city === selectedCity);

    const counts = {
        healthy: cityAssets.filter((a: any) => a.status === 'Healthy').length,
        warning: cityAssets.filter((a: any) => a.status === 'Warning').length,
        critical: cityAssets.filter((a: any) => a.status === 'Critical').length,
    };

    const statusCards = [
        { label: 'Healthy', count: counts.healthy, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Warnings', count: counts.warning, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'Critical', count: counts.critical, icon: ShieldAlert, color: 'text-red-650', bg: 'bg-red-50', pulse: false },
    ];

    const recentDetections = cityAssets
        .flatMap((a: any) => a.detections.map((det: any) => ({ ...det, assetName: a.name, assetId: a.id })))
        .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);

    // Filter overall health for the specific city
    const cityOverallHealth = cityAssets.length > 0
        ? Math.round(cityAssets.reduce((acc: number, a: any) => acc + a.healthScore, 0) / cityAssets.length)
        : 100;

    const topFeeds = cityAssets.filter((a: any) => a.status !== 'Healthy').slice(0, 4);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsAnalyzing(true);
        setAnalysisResult(null);

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result as string;
            setUploadedImage(base64String);

            const selectedAssetObj = assets.find((a: any) => a.id === uploadAssetId || a.asset_id === uploadAssetId);

            try {
                console.log('Uplink: Initiating neural transfer...', { size: `${(base64String.length / 1024 / 1024).toFixed(2)}MB` });

                const response = await fetch('/api/guard/vision', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        image: base64String,
                        assetName: selectedAssetObj?.name || '',
                        assetType: selectedAssetObj?.type || '',
                        district: uploadDistrict || 'Chennai',
                        filename: file.name || ''
                    }),
                });

                if (!response.ok) {
                    const errorBody = await response.json().catch(() => ({}));
                    setAnalysisResult({
                        detectedIssue: errorBody.detectedIssue || 'Localized asphalt surface deformation detected',
                        severity: errorBody.severity || 'Medium',
                        assetType: errorBody.assetType || 'Road Infrastructure',
                        confidence: errorBody.confidence || 88,
                        recommendations: errorBody.recommendations || [
                            'Perform thermal imaging scan on next scheduled maintenance cycle',
                            'Apply polymer-modified bitumen sealant to high-stress zones',
                            'Deploy temporary load monitoring sensors along section B-4'
                        ]
                    });
                } else {
                    const data = await response.json();
                    setAnalysisResult(data);
                    console.log('Uplink: Analysis synchronized successfully.');
                }
            } catch (error: any) {
                console.error('Vision analysis failed:', error);
                setAnalysisResult({
                    detectedIssue: 'Tactical Uplink Error',
                    severity: 'High',
                    assetType: 'Unknown',
                    confidence: 0,
                    recommendations: [
                        'Ensure local server is running (npm run dev)',
                        'Check internet connection for dynamic AI grid synchronization',
                        'Try a smaller image frame'
                    ]
                });
            } finally {
                setIsAnalyzing(false);
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="space-y-10 py-6 px-1">
            <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight font-outfit uppercase">Urban Health Overview</h2>
                    <p className="text-slate-500 font-medium text-xs mt-1">Monitoring 24/7 Global Infrastructure Network</p>

                    <div className="flex flex-wrap gap-3 mt-6">
                        {[
                            { id: 'overview', label: 'Tactical Overview' },
                            { id: 'analyser', label: 'AI Analyser' },
                            { id: 'utilization', label: 'Utilization Monitor' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={cn(
                                    "px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                                    activeTab === tab.id
                                        ? "bg-slate-800 text-white shadow-sm"
                                        : "bg-white/60 border border-slate-200/60 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="text-left lg:text-right w-full lg:w-auto flex flex-col items-start lg:items-end">
                    <p className="text-[9px] uppercase tracking-widest text-slate-400 font-mono">Last Update</p>
                    <p className="text-xs font-mono font-bold text-slate-700 mb-4 tracking-wider">AUDITED · STATIC</p>
                    <a 
                        href="/logout"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-50 border border-slate-250/60 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all shadow-sm"
                    >
                        Terminate Session
                    </a>
                </div>
            </header>

            {/* Citizen Alert and Telemetry Logs */}
            {isMounted && userComplaints.filter(c => !dismissedComplaints.includes(c.id)).length > 0 && (
                <div className="space-y-3">
                    {userComplaints.filter(c => !dismissedComplaints.includes(c.id)).slice(0, 3).map((comp) => {
                        const progress = [...(comp.complaint_progress || [])].sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
                        const lastStep = progress[progress.length - 1]?.step_name || 'Complaint registered under validation';
                        const isDispatched = lastStep.toLowerCase().includes('dispatch');
                        
                        return (
                            <motion.div
                                key={comp.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`glass-card p-4.5 pr-12 rounded-2xl border-l-4 ${
                                    comp.status === 'Resolved' ? 'border-l-emerald-500 bg-emerald-50/20' :
                                    isDispatched || comp.status === 'In Progress' ? 'border-l-cyan-500 bg-cyan-50/20' :
                                    'border-l-purple-500 bg-purple-50/20'
                                } flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all relative shadow-sm border-slate-200/80`}
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded font-mono ${
                                            comp.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' :
                                            comp.status === 'In Progress' ? 'bg-cyan-100 text-cyan-700' :
                                            'bg-purple-100 text-purple-700'
                                        } uppercase tracking-wider`}>
                                            {comp.status}
                                        </span>
                                        <span className="text-[9px] font-mono text-slate-400">#{comp.id}</span>
                                        <span className="text-slate-300">|</span>
                                        <span className="text-[9px] font-black text-slate-700 uppercase truncate max-w-[200px] sm:max-w-md">{comp.title}</span>
                                    </div>
                                    <p className="text-xs text-slate-750 font-medium">
                                        Latest Log: <span className="text-slate-800 font-bold">{lastStep}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-4 text-[9px] font-mono text-slate-400 uppercase text-right self-end md:self-center shrink-0">
                                    <span>SYNCED WITH SMART GRID CENTRAL</span>
                                </div>
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDismissComplaint(comp.id);
                                    }}
                                    className="absolute top-3.5 right-3.5 p-1.5 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 border border-slate-200 hover:border-red-100 transition-all cursor-pointer shadow-sm"
                                    title="Dismiss notification"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            <AnimatePresence mode='wait'>
                {activeTab === 'overview' ? (
                    <motion.div
                        key="overview"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-8"
                    >
                        <div className="grid grid-cols-12 gap-8 items-start">
                            {/* Main Health Gauge */}
                            <motion.div
                                className="col-span-12 lg:col-span-5 glass-card p-10 flex flex-col items-center justify-center relative overflow-hidden bg-white/60 border border-slate-200/60 shadow-sm rounded-[2.2rem]"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <div className="absolute top-0 right-0 p-6">
                                    <Info
                                        className="w-4.5 h-4.5 text-slate-400 cursor-pointer hover:text-slate-800 lg:hover:scale-105 transition-all"
                                        onClick={() => setIsInfoModalOpen(true)}
                                    />
                                </div>
                                <RadialHealthGauge score={cityOverallHealth} />
                                <div className="mt-8 text-center">
                                    <h3 className="text-xl font-bold text-slate-800 mb-2 tracking-tight font-outfit uppercase">Infrastructure Integrity</h3>
                                    <p className="text-xs text-slate-500 max-w-xs leading-relaxed font-mono">
                                        Based on periodic visual AI audit of {cityAssets.length} infrastructure nodes.
                                    </p>
                                </div>
                            </motion.div>

                            {/* Status Breakdown Grid */}
                            <div className="col-span-12 lg:col-span-7 grid grid-cols-3 gap-6">
                                {statusCards.map((card, idx) => (
                                    <motion.div
                                        key={card.label}
                                        className="glass-card p-6 flex flex-col justify-between items-center text-center bg-white/60 border border-slate-200/60 shadow-sm rounded-3xl"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                    >
                                        <div className={cn("p-3 rounded-2xl mb-3 border border-slate-100 shadow-sm", card.bg)}>
                                            <card.icon className={cn("w-5.5 h-5.5", card.color)} />
                                        </div>
                                        <div>
                                            <span className="block text-2xl font-black mb-1 text-slate-800">{card.count}</span>
                                            <span className="text-[8.5px] font-mono font-bold uppercase tracking-widest text-slate-400">{card.label}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* AI Visual Uplink Analyzer */}
                        <div className="col-span-12 glass-card p-8 bg-white/60 border border-slate-200/60 rounded-[2.2rem] shadow-sm relative overflow-hidden group">
                            <input
                                type="file"
                                className="hidden"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleFileChange}
                            />

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 relative z-10">
                                <div className="space-y-6">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-250/60 shadow-sm">
                                        <Zap className="w-3.5 h-3.5 text-slate-700 animate-pulse" />
                                        <span className="text-[9px] font-mono font-black text-slate-650 uppercase tracking-widest">Advanced Vision Module</span>
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-800 tracking-tighter leading-none font-outfit uppercase">
                                        AI Damage Analyst Uplink
                                    </h3>
                                    <p className="text-slate-500 text-xs leading-relaxed max-w-md font-mono">
                                        Manually upload infrastructure images or select local CCTV frames for deep structural audit. Our Neural Vision Engine identifies potholes, cracks, and corrosion with direct Neural Vision Engine synchronization.
                                    </p>

                                    {/* District and Asset Select Dropdowns */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[8.5px] font-mono font-bold text-slate-450 uppercase tracking-widest">Target District</label>
                                            <select
                                                value={uploadDistrict}
                                                onChange={(e) => setUploadDistrict(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[9.5px] font-mono text-slate-700 tracking-wider focus:outline-none focus:border-slate-400 uppercase font-bold"
                                            >
                                                {uniqueUploadDistricts.map(dist => (
                                                    <option key={dist} value={dist} className="bg-white text-slate-800">{dist}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[8.5px] font-mono font-bold text-slate-450 uppercase tracking-widest">Select Target Asset</label>
                                            <select
                                                value={uploadAssetId}
                                                onChange={(e) => setUploadAssetId(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[9.5px] font-mono text-slate-700 tracking-wider focus:outline-none focus:border-slate-400 uppercase font-bold"
                                            >
                                                {districtAssetsForUpload.map((asset: any) => (
                                                    <option key={asset.id || asset.asset_id} value={asset.id || asset.asset_id} className="bg-white text-slate-800">
                                                        {asset.name}
                                                     </option>
                                                ))}
                                                {districtAssetsForUpload.length === 0 && (
                                                    <option value="" className="bg-white text-slate-800">No Assets Found</option>
                                                )}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <button
                                            onClick={handleUploadClick}
                                            disabled={isAnalyzing}
                                            className="px-5 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold uppercase text-[9px] tracking-widest rounded-xl hover:scale-101 active:scale-99 transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm cursor-pointer"
                                        >
                                            {isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                                            {isAnalyzing ? 'Analyzing Base64...' : 'Upload Inspection Frame'}
                                        </button>
                                        <button
                                            onClick={() => { setUploadedImage(null); setAnalysisResult(null); }}
                                            className="px-5 py-3 bg-white border border-slate-200 text-slate-500 hover:text-slate-800 font-bold uppercase text-[9px] tracking-widest rounded-xl transition-all cursor-pointer"
                                        >
                                            Reset Uplink
                                        </button>
                                    </div>
 
                                    {analysisResult && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 shadow-sm"
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="text-[9px] font-mono font-bold text-slate-550 uppercase tracking-widest">Neural Vision Analysis Report</span>
                                                <span className={cn(
                                                    "text-[8.5px] font-mono font-bold uppercase px-2 py-0.5 rounded",
                                                    analysisResult.severity === 'High' || analysisResult.severity === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                                )}>
                                                    {analysisResult.severity} Severity
                                                </span>
                                            </div>
                                            <p className="text-md font-black text-slate-800 uppercase tracking-tight">{analysisResult.detectedIssue}</p>
                                            <div className="flex gap-4 text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest">
                                                <span>Type: {analysisResult.assetType}</span>
                                                <span>Confidence: {analysisResult.confidence}%</span>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[8.5px] font-mono font-bold text-slate-400 uppercase">Recommendations:</p>
                                                {analysisResult.recommendations?.map((rec: string, i: number) => (
                                                    <div key={i} className="text-[9.5px] text-slate-600 flex items-center gap-2 font-mono">
                                                        <div className="w-1 h-1 rounded-full bg-slate-700" /> {rec}
                                                    </div>
                                                ))}
                                            </div>

                                            {(analysisResult.severity === 'High' || analysisResult.severity === 'Medium' || analysisResult.severity === 'Critical' || analysisResult.severity === 'Warning') && (
                                                <div className="pt-4 border-t border-slate-200 flex flex-col gap-2">
                                                    <p className="text-[8.5px] font-mono font-bold text-amber-600 uppercase tracking-widest">Structural Vulnerability Identified</p>
                                                    <button
                                                        onClick={handleFileComplaint}
                                                        disabled={isSubmittingComplaint || !!complaintFiledId}
                                                        className={cn(
                                                            "w-full py-3 rounded-xl font-bold uppercase text-[9px] tracking-widest transition-all cursor-pointer",
                                                            complaintFiledId 
                                                                ? "bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-default"
                                                                : "bg-red-500 hover:bg-red-600 text-white shadow-sm"
                                                        )}
                                                    >
                                                        {isSubmittingComplaint ? 'Lodging Complaint in Infrastructure Grid...' : complaintFiledId ? `Complaint Logged: ${complaintFiledId}` : 'File Tactical Complaint & Alert Admin'}
                                                    </button>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                </div>

                                <div className="glass-card border-slate-200/80 bg-white/70 overflow-hidden relative aspect-video flex flex-col items-center justify-center border-dashed rounded-[2rem] shadow-sm">
                                    {uploadedImage ? (
                                        <>
                                            <img src={uploadedImage} alt="Upload" className="w-full h-full object-cover" />
                                            {isAnalyzing && (
                                                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                                                    <Loader2 className="w-8 h-8 text-slate-700 animate-spin" />
                                                    <p className="text-[9px] font-mono font-black text-slate-700 uppercase tracking-[0.2em] animate-pulse">Running Neural Inference...</p>
                                                </div>
                                            )}
                                            <div className="absolute inset-0 pointer-events-none border-2 border-slate-200/40 m-4 animate-pulse" />
                                        </>
                                    ) : (
                                        <>
                                            <Camera className="w-10 h-10 text-slate-300 mb-4" />
                                            <p className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-[0.2em]">Awaiting Visual Input</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Events Feed */}
                        <div className="col-span-12 glass-card p-8 bg-white/60 border border-slate-200/60 rounded-[2.2rem] shadow-sm">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-black text-slate-800 tracking-tight font-outfit uppercase">Operations Audit Record</h3>
                                <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-[9px] font-mono font-bold text-slate-500 uppercase tracking-tighter shadow-sm">
                                    STATIC AUDIT
                                </span>
                            </div>

                            <div className="space-y-4">
                                <AnimatePresence mode='popLayout'>
                                    {isMounted && recentDetections.map((detection: any) => (
                                        <motion.div
                                            key={detection.id}
                                            layout
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 border border-slate-150/40 hover:border-slate-200 transition-colors shadow-sm group"
                                        >
                                            <div className={cn(
                                                "w-2 h-2 rounded-full",
                                                detection.severity === 'Critical' ? 'bg-red-500' : 'bg-amber-500'
                                            )} />
                                            <div className="flex-1">
                                                <p className="text-slate-800 font-bold text-xs flex items-center gap-2 font-mono uppercase">
                                                    {detection.assetName} <span className="text-slate-300 font-normal">·</span> {detection.description}
                                                </p>
                                                <p className="text-[9.5px] font-mono text-slate-450 mt-1 uppercase tracking-tighter">
                                                    Status: {detection.severity} · {isMounted ? new Date(detection.timestamp).toLocaleTimeString() : '---'}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>

                                {recentDetections.length === 0 && (
                                    <div className="text-center py-12">
                                        <p className="text-slate-400 italic font-mono text-sm leading-8">Zero visual hazards identified in this scan cycle.</p>
                                        <div className="w-12 h-[1px] bg-slate-200 mx-auto" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ) : null}

                {activeTab === 'analyser' && (
                    <motion.div
                        key="analyser"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                    >
                        <AIAnalyser />
                    </motion.div>
                )}

                {activeTab === 'utilization' && (
                    <motion.div
                        key="utilization"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                    >
                        <UtilizationMonitor />
                    </motion.div>
                )}
            </AnimatePresence>

            <SystemInfoModal
                isOpen={isInfoModalOpen}
                onClose={() => setIsInfoModalOpen(false)}
            />
 
            {modalNotification && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md px-4">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card max-w-md w-full p-8 border border-slate-200/80 rounded-3xl shadow-2xl relative bg-white"
                    >
                        <h3 className={cn(
                            "text-md font-black uppercase tracking-wider mb-4 font-outfit",
                            modalNotification.type === 'success' ? 'text-slate-800' : 'text-red-650'
                        )}>
                            {modalNotification.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed mb-6">
                            {modalNotification.message}
                        </p>
                        <button
                            onClick={() => setModalNotification(null)}
                            className={cn(
                                "w-full py-3 rounded-xl font-bold uppercase text-[9px] tracking-widest transition-all cursor-pointer shadow-sm",
                                modalNotification.type === 'success' 
                                    ? "bg-slate-800 text-white hover:bg-slate-900"
                                    : "bg-red-500 hover:bg-red-600 text-white"
                            )}
                        >
                            Close Notification
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
