'use client';

import { useState, useEffect } from 'react';

import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    Database,
    Map as MapIcon,
    AlertTriangle,
    Users,
    Trophy,
    Sparkles,
    Settings,
    ShieldCheck,
    LogOut
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/response' },
    { icon: AlertTriangle, label: 'Prioritization', href: '/response/priority' },
    { icon: MapIcon, label: 'City Heatmap', href: '/response/heatmap' },
    { icon: Sparkles, label: 'AI Insights', href: '/response/insights' },
    { icon: Users, label: 'About Us', href: '/response/about' },
    { icon: ShieldCheck, label: 'Admin Panel', href: '/response/admin' },
    { icon: Settings, label: 'Settings', href: '/response/settings' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [logoutUrl, setLogoutUrl] = useState("https://urbannova-ai.vercel.app/logout");

    useEffect(() => {
        if (typeof window !== "undefined") {
            const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
            if (isLocal) {
                setLogoutUrl("http://localhost:3000/logout");
            }
        }
    }, []);

    return (
        <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="fixed left-0 top-0 h-screen w-64 glass-panel border-r border-slate-200/80 z-50 flex flex-col p-4 bg-white/75 backdrop-blur-2xl"
        >
            <div className="mb-8 p-4">
                <h1 className="text-2xl font-black bg-gradient-to-r from-slate-800 via-slate-700 to-slate-900 bg-clip-text text-transparent font-outfit">
                    URBAN RESPONSE
                </h1>
                <p className="text-[10px] text-slate-500 tracking-[0.2em] font-mono">CIY INTELLIGENCE v1.0</p>
            </div>

            <nav className="flex-1 space-y-2">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.label} href={item.href}>
                            <motion.div
                                whileHover={{ x: 5, backgroundColor: 'rgba(15, 23, 42, 0.05)' }}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group ${isActive ? 'bg-slate-900 border border-slate-950 text-white shadow-[0_4px_12px_rgba(15,23,42,0.08)]' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                            >
                                <item.icon className={`w-5 h-5 group-hover:text-slate-650 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'
                                    }`} />
                                <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-800'
                                    }`}>
                                    {item.label}
                                </span>
                                {isActive && (
                                    <motion.div
                                        layoutId="active-pill"
                                        className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                                    />
                                )}
                            </motion.div>
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto">
                <div className="p-4 glass-card rounded-xl mb-4 bg-slate-50/80 border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 shadow-[0_0_8px_rgba(15,23,42,0.1)]" />
                        <div>
                            <p className="text-xs font-bold text-slate-800">Admin User</p>
                            <p className="text-[10px] text-slate-500">Chennai Ops</p>
                        </div>
                    </div>
                </div>

                <motion.a
                    href={logoutUrl}
                    whileHover={{ x: 5, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group text-slate-500 hover:text-red-600 border border-transparent hover:border-red-100/50"
                >
                    <LogOut className="w-5 h-5 group-hover:text-red-400 transition-colors" />
                    <span className="text-sm font-medium">Logout</span>
                </motion.a>
            </div>
        </motion.div>
    );
}
