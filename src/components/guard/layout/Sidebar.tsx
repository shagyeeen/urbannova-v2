'use client'

import { LayoutDashboard, Activity, Map, BarChart3, Settings, ShieldCheck, ChevronDown, Info, Bot, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useAssetStore } from '@/store/guard/useAssetStore';
import { City } from '@/types';
import { SettingsModal } from './SettingsModal';
import { useState, useEffect } from 'react';

const NAV_ITEMS = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/guard/dashboard' },
    { label: 'Assets', icon: Activity, href: '/guard/assets' },
    { label: 'City Heatmap', icon: Map, href: '/guard/heatmap' },
    { label: 'Risk Leaderboard', icon: BarChart3, href: '/guard/leaderboard' },
    { label: 'Chat with AI', icon: Bot, href: '/guard/chat' },
    { label: 'About Us', icon: Info, href: '/guard/about' },
];

export const Sidebar = () => {
    const pathname = usePathname();
    const { updateVisuals, notifications, assets, selectedCity, setSelectedCity } = useAssetStore();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
    const [logoutUrl, setLogoutUrl] = useState("https://urbannova-ai.vercel.app/logout");

    useEffect(() => {
        if (typeof window !== "undefined") {
            const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
            if (isLocal) {
                setLogoutUrl("http://localhost:3000/logout");
            }
        }
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            updateVisuals();
        }, 5000);
        return () => clearInterval(interval);
    }, [updateVisuals]);
    
    const uniqueCities = Array.from(new Set(assets.map((a: any) => a.city || a.district_name).filter(Boolean))).sort() as City[];
    const cities: City[] = uniqueCities.length > 0 ? uniqueCities : ['Chennai', 'Coimbatore', 'Madurai', 'Erode', 'Namakkal'];

    return (
        <>
            <aside className="fixed left-0 top-0 h-full w-64 bg-white/75 backdrop-blur-2xl border-r border-slate-200/60 z-50 shadow-sm">
                <div className="flex flex-col h-full p-6">
                    <div className="flex flex-col gap-3 mb-10">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 border border-slate-200/80 rounded-lg shadow-sm text-slate-700">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                                <h1 className="text-lg font-black tracking-tight text-slate-800">UrbanGuard AI</h1>
                                <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Urban Intelligence</p>
                            </div>
                        </div>

                        {/* Custom City Selector */}
                        <div className="mt-4 relative z-[9999]">
                            <div className="p-4 glass-card border-slate-200/80 bg-white/70 space-y-1.5 cursor-pointer group shadow-sm"
                                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                            >
                                <label className="text-[8.5px] font-black text-slate-500 uppercase tracking-[0.2em] opacity-80 cursor-pointer font-mono">Strategic Sector</label>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-800 font-bold text-sm uppercase tracking-widest group-hover:text-slate-900 transition-colors">
                                        {selectedCity} Region
                                    </span>
                                    <ChevronDown className={cn("w-3.5 h-3.5 text-slate-400 transition-transform duration-300", isCityDropdownOpen && "rotate-180")} />
                                </div>
                            </div>

                            <AnimatePresence>
                                {isCityDropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                        className="absolute top-full left-0 right-0 mt-2 glass-card border-slate-200/80 bg-white/95 backdrop-blur-3xl overflow-y-auto max-h-60 no-scrollbar shadow-2xl z-[9999] rounded-xl border"
                                    >
                                        {cities.map((city) => (
                                            <button
                                                key={city}
                                                onClick={() => {
                                                    setSelectedCity(city);
                                                    setIsCityDropdownOpen(false);
                                                }}
                                                className={cn(
                                                    "w-full text-left px-5 py-4 text-xs font-bold uppercase tracking-widest transition-all hover:bg-slate-50",
                                                    selectedCity === city ? "text-slate-800 bg-slate-100 font-black" : "text-slate-500 hover:text-slate-800"
                                                )}
                                            >
                                                {city} Region
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    <nav className="flex-1 space-y-1.5">
                        {NAV_ITEMS.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 border border-transparent text-xs uppercase tracking-wider font-bold",
                                        isActive
                                            ? "bg-slate-100/80 text-slate-800 border-slate-200/60 shadow-sm"
                                            : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                                    )}
                                >
                                    <item.icon className={cn("w-4.5 h-4.5", isActive ? "text-slate-800 animate-pulse" : "text-slate-400 group-hover:text-slate-700 transition-colors")} />
                                    <span>{item.label}</span>
                                    {isActive && (
                                        <motion.div
                                            layoutId="active-indicator"
                                            className="ml-auto w-1 h-3 bg-slate-700 rounded-full"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="pt-6 border-t border-slate-200/60 space-y-1">
                        <button
                            onClick={() => setIsSettingsOpen(true)}
                            className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 hover:text-slate-800 text-xs font-bold uppercase tracking-wider transition-colors group"
                        >
                            <Settings className="w-4.5 h-4.5 group-hover:rotate-45 transition-transform" />
                            <span>System Settings</span>
                        </button>

                        <a
                            href={logoutUrl}
                            className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 hover:text-red-650 text-xs font-bold uppercase tracking-wider transition-colors group"
                        >
                            <LogOut className="w-4.5 h-4.5 group-hover:text-red-600 transition-colors" />
                            <span>Terminate Session</span>
                        </a>
                    </div>
                </div>
            </aside>

            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </>
    );
};
