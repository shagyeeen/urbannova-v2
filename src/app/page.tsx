"use client";

import { useState, useEffect } from "react";
import { auth, googleProvider, signInWithPopup } from "@/lib/firebase";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { ShieldCheck, User as UserIcon, LogOut, Loader2, ArrowRight, Cpu } from "lucide-react";
import { verifyRole } from "@/lib/tidb";
import { motion, AnimatePresence } from "framer-motion";

export default function LandingPage() {
    const [user, setUser] = useState<User | null>(null);
    const [roleData, setRoleData] = useState<{ isAdmin: boolean; role: string | null } | null>(null);
    const [loading, setLoading] = useState(true);
    const [redirecting, setRedirecting] = useState(false);
    const [authMode, setAuthMode] = useState<"admin" | "public" | null>(null);
    const [hoveredCard, setHoveredCard] = useState<"admin" | "public" | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUser(user);
                const role = await verifyRole(user.email || "");
                setRoleData(role);
                
                setRedirecting(true);
                const targetUrl = role?.isAdmin 
                    ? "/admin" 
                    : "/guard/dashboard";

                setTimeout(() => {
                    window.location.href = targetUrl;
                }, 1500);
            } else {
                setUser(null);
                setRoleData(null);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleLogin = async (mode: "admin" | "public") => {
        setLoading(true);
        setAuthMode(mode);
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error) {
            console.error("Login failed:", error);
            setLoading(false);
        }
    };

    const handleLogout = () => {
        signOut(auth);
        setAuthMode(null);
        setRedirecting(false);
    };

    if (loading || (user && redirecting)) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-transparent relative overflow-hidden">
                <div className="absolute inset-0 cyber-grid opacity-[0.04] pointer-events-none" />
                <div className="absolute inset-0 scanline opacity-[0.05]" />
                
                <div className="absolute w-[500px] h-[500px] bg-slate-300/10 rounded-full blur-[140px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                
                <div className="z-10 flex flex-col items-center space-y-6 max-w-sm text-center px-6">
                    <motion.div
                        animate={{ 
                            rotate: 365,
                            scale: [1, 1.03, 1]
                        }}
                        transition={{ 
                            rotate: { duration: 3, repeat: Infinity, ease: "linear" },
                            scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                        }}
                        className="w-14 h-14 rounded-full border border-slate-300 border-t-slate-800 flex items-center justify-center shadow-sm bg-white/50 backdrop-blur-md"
                    >
                        <Cpu className="w-5 h-5 text-slate-700" />
                    </motion.div>
                    
                    <AnimatePresence>
                        {redirecting && (
                            <motion.div 
                                initial={{ y: 12, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -12, opacity: 0 }}
                                className="flex flex-col items-center space-y-4.5"
                            >
                                <div className="space-y-1.5">
                                    <motion.p 
                                        animate={{ opacity: [0.6, 1, 0.6] }}
                                        transition={{ duration: 1.8, repeat: Infinity }}
                                        className="text-slate-800 font-bold text-sm font-mono tracking-[0.2em] uppercase"
                                    >
                                        Connecting...
                                    </motion.p>
                                    <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">
                                        Opening Portal
                                    </p>
                                </div>
                                
                                <motion.button 
                                    whileHover={{ scale: 1.02, borderColor: "rgba(15, 23, 42, 0.2)", color: "#000000" }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleLogout}
                                    className="text-[9px] text-slate-500 font-bold tracking-[0.25em] uppercase px-5 py-2 rounded-full border border-slate-200 bg-white/70 hover:bg-slate-50 transition-all shadow-sm font-mono"
                                >
                                    Cancel
                                </motion.button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        );
    }

    if (user) {
        const isAdmin = roleData?.isAdmin;
        const borderStyle = "border-slate-200/80";

        return (
            <main className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden bg-transparent">
                <div className="absolute inset-0 cyber-grid opacity-[0.04] pointer-events-none" />
                
                <div className="absolute w-[500px] h-[500px] rounded-full blur-[140px] opacity-10 bg-slate-300 -top-1/4 -left-1/4" />
                <div className="absolute w-[500px] h-[500px] rounded-full blur-[140px] opacity-10 bg-slate-300 -bottom-1/4 -right-1/4" />

                <motion.div 
                    initial={{ scale: 0.96, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    className={`max-w-md w-full glass-card p-8 rounded-[2rem] border ${borderStyle} relative overflow-hidden`}
                >
                    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                    
                    <div className="flex flex-col items-center text-center space-y-6 relative z-10">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100/80 shadow-sm text-slate-700">
                            {isAdmin ? <ShieldCheck size={32} /> : <UserIcon size={32} />}
                        </div>

                        <div className="space-y-1.5">
                            <h2 className="text-[9px] font-mono font-bold tracking-[0.3em] uppercase text-slate-450">
                                {isAdmin ? "SECURE SECURITY ACCESS GRANTED" : "STANDARD OPERATIONAL ACCOUNT"}
                            </h2>
                            <h1 className="text-xl font-black font-outfit tracking-tight text-slate-800 uppercase">
                                Welcome, {isAdmin ? "Administrator" : "Civic Operator"}
                            </h1>
                        </div>

                        <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent my-1" />

                        <div className="flex flex-col items-center space-y-4 w-full">
                            {user.photoURL && (
                                <div className="relative">
                                    <motion.img 
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        src={user.photoURL} 
                                        alt="Profile" 
                                        className="w-14 h-14 rounded-full border border-slate-200/80 p-0.5 shadow-sm" 
                                    />
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white flex items-center justify-center bg-slate-700">
                                        <div className="w-1.5 h-1.5 bg-white rounded-full" />
                                    </div>
                                </div>
                            )}
                            <div className="space-y-0.5">
                                <p className="text-md font-bold text-slate-800 font-outfit">{user.displayName}</p>
                                <p className="text-xs text-slate-500 font-mono tracking-tight">{user.email}</p>
                            </div>

                            {isAdmin && roleData.role && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="px-4 py-1 bg-slate-50 border border-slate-100 rounded-full"
                                >
                                    <p className="text-slate-600 text-[9px] font-bold tracking-[0.2em] uppercase font-mono">
                                        LEVEL: {roleData.role}
                                    </p>
                                </motion.div>
                            )}
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.01, backgroundColor: "rgba(15, 23, 42, 0.03)", borderColor: "rgba(15, 23, 42, 0.15)" }}
                            whileTap={{ scale: 0.99 }}
                            onClick={handleLogout}
                            className="group flex items-center justify-center gap-2.5 w-full py-3 bg-white border border-slate-200 rounded-xl transition-all shadow-sm"
                        >
                            <LogOut size={15} className="text-slate-500 group-hover:text-slate-800 transition-colors" />
                            <span className="text-slate-700 group-hover:text-slate-900 font-bold text-xs uppercase tracking-wider font-mono">Disconnect Session</span>
                        </motion.button>
                    </div>
                </motion.div>
            </main>
        );
    }

    return (
        <main className="min-h-screen relative flex items-center justify-center p-8 md:p-16 bg-transparent overflow-hidden">
            <div className="absolute inset-0 cyber-grid opacity-[0.04] pointer-events-none" />
            <div className="absolute inset-0 scanline opacity-[0.04] pointer-events-none" />

            {/* Glowing Backdrop Elements - Ultra-soft and neutral */}
            <div className="ai-glow w-[800px] h-[800px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[170px] bg-slate-300 opacity-20" />

            {/* Centered Elegant Spacious Gateway Deck */}
            <motion.div 
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex flex-col items-center text-center space-y-12 max-w-4xl w-full py-8"
            >
                {/* Brand Header */}
                <div className="space-y-5">
                    
                    <div className="relative space-y-2.5">
                        <motion.h1 
                            className="text-6xl md:text-7xl lg:text-8xl font-black font-outfit tracking-tighter leading-none selection:bg-slate-200 uppercase text-slate-800"
                        >
                            Urban-Nova
                        </motion.h1>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-slate-200 h-[1px] w-48 rounded-full" />
                    </div>
                    
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.25 }}
                        className="max-w-xl mx-auto"
                    >
                        <h2 className="text-md md:text-lg font-light tracking-[0.08em] uppercase text-slate-500">
                            Security Gateway
                        </h2>
                    </motion.div>
                </div>

                {/* Highly Spacious Premium Minimal Access Cards - Low colors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl px-4">
                    {/* Admin Access Card */}
                    <motion.button
                        whileHover={{ y: -4, scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onHoverStart={() => setHoveredCard("admin")}
                        onHoverEnd={() => setHoveredCard(null)}
                        onClick={() => handleLogin('admin')}
                        className="group relative glass-card p-12 rounded-[2.5rem] overflow-hidden flex flex-col items-center space-y-6 text-center cursor-pointer border-2 border-black bg-white/70 shadow-sm"
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-slate-500/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
                        
                        <div className="p-5 rounded-2xl border transition-all duration-300 bg-slate-50 border-slate-200/80 text-slate-700 group-hover:bg-slate-100/80 shadow-sm">
                            <ShieldCheck size={36} className="group-hover:scale-103 transition-transform duration-300" />
                        </div>
                        
                        <div className="space-y-1.5 relative z-10">
                            <h3 className="text-xl font-black font-outfit uppercase text-slate-800">Admin</h3>
                            <p className="text-[8.5px] font-mono font-bold tracking-[0.25em] uppercase text-slate-500">Console</p>
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest transition-colors text-slate-400 group-hover:text-slate-800">
                            <span>Login</span>
                            <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                        </div>
                    </motion.button>

                    {/* Public Access Card */}
                    <motion.button
                        whileHover={{ y: -4, scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onHoverStart={() => setHoveredCard("public")}
                        onHoverEnd={() => setHoveredCard(null)}
                        onClick={() => handleLogin('public')}
                        className="group relative glass-card p-12 rounded-[2.5rem] overflow-hidden flex flex-col items-center space-y-6 text-center cursor-pointer border-2 border-black bg-white/70 shadow-sm"
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-slate-500/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
                        
                        <div className="p-5 rounded-2xl border transition-all duration-300 bg-slate-50 border-slate-200/80 text-slate-700 group-hover:bg-slate-100/80 shadow-sm">
                            <UserIcon size={36} className="group-hover:scale-103 transition-transform duration-300" />
                        </div>
                        
                        <div className="space-y-1.5 relative z-10">
                            <h3 className="text-xl font-black font-outfit uppercase text-slate-800">User</h3>
                            <p className="text-[8.5px] font-mono font-bold tracking-[0.25em] uppercase text-slate-500">Portal</p>
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest transition-colors text-slate-400 group-hover:text-slate-800">
                            <span>Login</span>
                            <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                        </div>
                    </motion.button>
                </div>
            </motion.div>
        </main>
    );
}
