'use client'

import { motion, AnimatePresence } from 'framer-motion';
import { Settings, X, Bell, Database, Shield, Zap, RefreshCcw } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
    const [activeTab, setActiveTab] = useState('General');
    const [refreshInterval, setRefreshInterval] = useState(5);
    const [ultraMotion, setUltraMotion] = useState(true);
    const [neuralBackground, setNeuralBackground] = useState(true);
    const [notifications, setNotifications] = useState({
        critical: true,
        hazard: true,
        digest: false
    });

    const tabs = [
        { name: 'General', icon: Settings },
        { name: 'Alerts', icon: Bell },
        { name: 'Security', icon: Shield },
        { name: 'Data', icon: Database },
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="w-full max-w-4xl h-[600px] glass-card flex overflow-hidden relative z-10 border border-slate-200/80 bg-white rounded-[2.2rem] shadow-2xl"
                    >
                        {/* Sidebar */}
                        <div className="w-64 bg-slate-50 border-r border-slate-200 p-6 flex flex-col gap-8 shrink-0">
                            <div>
                                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight font-outfit">Control Center</h2>
                                <p className="text-[10px] text-slate-450 uppercase tracking-widest font-black font-mono mt-0.5">Vision+ Engine v4.5.3</p>
                            </div>

                            <nav className="flex-1 space-y-1">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.name}
                                        onClick={() => setActiveTab(tab.name)}
                                        className={cn(
                                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-xs uppercase tracking-widest cursor-pointer",
                                            activeTab === tab.name
                                                ? "bg-slate-800 text-white shadow-sm"
                                                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                                        )}
                                    >
                                        <tab.icon className="w-4 h-4" />
                                        {tab.name}
                                    </button>
                                ))}
                            </nav>

                            <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200">
                                <span className="text-[9px] font-black text-slate-450 uppercase tracking-widest font-mono">System Status</span>
                                <div className="flex items-center gap-2 mt-1">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-xs font-bold text-slate-750 uppercase">Operational</span>
                                </div>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 flex flex-col h-full bg-white">
                            <header className="p-6 border-b border-slate-200/60 bg-slate-50 flex justify-between items-center shrink-0">
                                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">{activeTab} Configuration</h3>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-800 cursor-pointer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </header>

                            <div className="flex-1 p-8 overflow-y-auto space-y-8 custom-scrollbar">
                                {activeTab === 'General' && (
                                    <>
                                        <div className="space-y-4">
                                            <h4 className="text-[9px] font-black text-slate-450 uppercase tracking-[0.2em] font-mono">Core Telemetry</h4>
                                            <div className="glass-card p-6 border border-slate-200/60 bg-slate-50 flex items-center justify-between shadow-sm">
                                                <div>
                                                    <p className="text-xs font-bold text-slate-750">Refresh Interval</p>
                                                    <p className="text-[10px] text-slate-400 mt-0.5">Frequency of structural audit updates.</p>
                                                </div>
                                                <div className="flex items-center gap-4 font-mono font-bold">
                                                    <input
                                                        type="range"
                                                        min="1"
                                                        max="15"
                                                        value={refreshInterval}
                                                        onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                                                        className="accent-slate-700 w-32 cursor-pointer"
                                                    />
                                                    <span className="text-xs text-slate-750 w-8">{refreshInterval}s</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-[9px] font-black text-slate-450 uppercase tracking-[0.2em] font-mono">Visual Protocols</h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div
                                                    onClick={() => setUltraMotion(!ultraMotion)}
                                                    className={cn(
                                                        "glass-card p-6 bg-white border border-slate-200/60 transition-all cursor-pointer group hover:border-slate-400 shadow-sm rounded-2xl",
                                                        ultraMotion && "bg-slate-50 border-slate-350"
                                                    )}
                                                >
                                                    <p className="text-xs font-bold text-slate-750 mb-1 uppercase tracking-tight">Ultra Motion</p>
                                                    <p className="text-[10px] text-slate-450 leading-normal font-medium">High-fidelity 120fps physics animations.</p>
                                                    <div className="mt-4 flex items-center gap-3">
                                                        <div className={cn(
                                                            "w-10 h-5 rounded-full p-1 transition-all duration-300",
                                                            ultraMotion ? "bg-slate-800" : "bg-slate-100 border border-slate-200"
                                                        )}>
                                                            <div className={cn(
                                                                "w-3 h-3 rounded-full transition-all duration-300 transform",
                                                                ultraMotion ? "bg-white translate-x-5" : "bg-slate-400 translate-x-0"
                                                            )} />
                                                        </div>
                                                        <span className={cn("text-[9px] font-black uppercase transition-colors tracking-widest font-mono", ultraMotion ? "text-slate-800" : "text-slate-300")}>
                                                            {ultraMotion ? 'Active' : 'Offline'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div
                                                    onClick={() => setNeuralBackground(!neuralBackground)}
                                                    className={cn(
                                                        "glass-card p-6 bg-white border border-slate-200/60 transition-all cursor-pointer group hover:border-slate-400 shadow-sm rounded-2xl",
                                                        neuralBackground && "bg-slate-50 border-slate-350"
                                                    )}
                                                >
                                                    <p className="text-xs font-bold text-slate-750 mb-1 uppercase tracking-tight">Neural Background</p>
                                                    <p className="text-[10px] text-slate-450 leading-normal font-medium">Dynamic particle field rendering.</p>
                                                    <div className="mt-4 flex items-center gap-3">
                                                        <div className={cn(
                                                            "w-10 h-5 rounded-full p-1 transition-all duration-300",
                                                            neuralBackground ? "bg-slate-800" : "bg-slate-100 border border-slate-200"
                                                        )}>
                                                            <div className={cn(
                                                                "w-3 h-3 rounded-full transition-all duration-300 transform",
                                                                neuralBackground ? "bg-white translate-x-5" : "bg-slate-400 translate-x-0"
                                                            )} />
                                                        </div>
                                                        <span className={cn("text-[9px] font-black uppercase transition-colors tracking-widest font-mono", neuralBackground ? "text-slate-800" : "text-slate-300")}>
                                                            {neuralBackground ? 'Active' : 'Offline'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {activeTab === 'Alerts' && (
                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <h4 className="text-[9px] font-black text-slate-450 uppercase tracking-[0.2em] font-mono">Notification Triggers</h4>
                                            <div className="grid gap-4">
                                                {[
                                                    { id: 'critical', title: 'Visual Breach Alert', desc: 'Instant notification on structural hazard detections.' },
                                                    { id: 'hazard', title: 'Neural Vision Warning', desc: 'Predictive warnings for high-probability structural risks.' },
                                                    { id: 'digest', title: 'Utility Vision Digest', desc: 'Daily summary of overall visual infrastructure health.' },
                                                ].map((item) => {
                                                    const isActive = notifications[item.id as keyof typeof notifications];
                                                    return (
                                                        <div
                                                            key={item.id}
                                                            onClick={() => setNotifications(prev => ({ ...prev, [item.id]: !isActive }))}
                                                            className={cn(
                                                                "glass-card p-6 bg-white border border-slate-200/60 flex items-center justify-between hover:border-slate-400 transition-all cursor-pointer group shadow-sm rounded-2xl",
                                                                isActive && "bg-slate-50 border-slate-350"
                                                            )}
                                                        >
                                                            <div>
                                                                <p className={cn("text-xs font-bold transition-colors", isActive ? "text-slate-800" : "text-slate-500")}>{item.title}</p>
                                                                <p className="text-[10px] text-slate-400 mt-0.5 font-medium">{item.desc}</p>
                                                            </div>
                                                            <div className={cn(
                                                                "w-10 h-5 rounded-full p-1 transition-all duration-300",
                                                                isActive ? "bg-slate-800" : "bg-slate-100 border border-slate-200"
                                                            )}>
                                                                <div className={cn(
                                                                    "w-3 h-3 rounded-full transition-all duration-300 transform",
                                                                    isActive ? "bg-white translate-x-5" : "bg-slate-400 translate-x-0"
                                                                )} />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm">
                                            <div className="flex items-center gap-4">
                                                <Zap className="w-5 h-5 text-slate-650" />
                                                <div>
                                                    <p className="text-xs font-bold text-slate-750 uppercase tracking-widest font-mono">Automatic Response Engine</p>
                                                    <p className="text-[10px] text-slate-400 mt-1 font-medium">Direct emergency counter-measures are enabled by default for Level 5 threats.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'Security' && (
                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <h4 className="text-[9px] font-black text-slate-450 uppercase tracking-[0.2em] font-mono">Uplink Integrity</h4>
                                            <div className="glass-card p-6 bg-slate-50 border border-slate-200/60 rounded-2xl shadow-sm space-y-6 font-bold">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs text-slate-750">Visual Stream Encryption</p>
                                                        <p className="text-[9.5px] text-slate-400 font-medium font-mono mt-0.5">End-to-end 2048-bit CCTV uplink encryption.</p>
                                                    </div>
                                                    <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[8.5px] font-black uppercase rounded border border-emerald-100 font-mono">Active</span>
                                                </div>
                                                <div className="h-[1px] bg-slate-200" />
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs text-slate-750">Firewall Protocol</p>
                                                        <p className="text-[9.5px] text-slate-400 font-medium font-mono mt-0.5">Defending against simulated utility hijacking.</p>
                                                    </div>
                                                    <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[8.5px] font-black uppercase rounded border border-emerald-100 font-mono">Operational</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-[9px] font-black text-slate-450 uppercase tracking-[0.2em] font-mono">Authentication Kernel</h4>
                                            <div className="glass-card p-6 bg-slate-50 border border-slate-200/60 flex items-center justify-between shadow-sm rounded-2xl">
                                                <p className="text-xs font-bold text-slate-750">Biometric Gate</p>
                                                <div className="w-10 h-5 bg-slate-100 border border-slate-200 rounded-full p-1 cursor-not-allowed">
                                                    <div className="w-3 h-3 bg-slate-300 rounded-full" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'Data' && (
                                    <div className="space-y-6">
                                        <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm">
                                            <h4 className="text-xs font-bold text-slate-750 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono">
                                                <Zap className="w-4 h-4" />
                                                Neural Engine Uplink
                                            </h4>
                                            <p className="text-[10px] text-slate-450 leading-relaxed max-w-md font-bold font-mono">
                                                Connected to Neural Vision System Preview. Real-time image processing active for all manual uplink sessions.
                                            </p>
                                        </div>

                                        <div className="p-6 bg-red-50 border border-red-150 rounded-2xl shadow-sm">
                                            <h4 className="text-xs font-bold text-red-700 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono">
                                                <RefreshCcw className="w-4 h-4" />
                                                Emergency Flush
                                            </h4>
                                            <p className="text-[10px] text-red-650 leading-relaxed max-w-md font-bold font-mono">
                                                Wipe all local CCTV frame history and cached detection logs. This action cannot be reversed within the UrbanGuard network.
                                            </p>
                                            <button className="mt-6 px-5 py-3 bg-red-500 hover:bg-red-600 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-sm">
                                                Authorize Purge
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <footer className="p-6 border-t border-slate-200/60 bg-slate-50 flex justify-end shrink-0">
                                <button
                                    onClick={onClose}
                                    className="px-8 py-3.5 bg-slate-800 text-white font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-slate-900 transition-all cursor-pointer shadow-sm"
                                >
                                    Commit Parameters
                                </button>
                            </footer>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
