'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
    LogOut,
    ChevronRight,
    X,
    Send,
    Loader2,
    Bot,
    Activity,
    Terminal
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
    { icon: AlertTriangle, label: 'Prioritization', href: '/admin/priority' },
    { icon: MapIcon, label: 'City Heatmap', href: '/admin/heatmap' },
    { icon: Sparkles, label: 'AI Insights', href: '/admin/insights' },
    { icon: Users, label: 'About Us', href: '/admin/about' },
    { icon: ShieldCheck, label: 'Admin Panel', href: '/admin/admin' },
    { icon: Settings, label: 'Settings', href: '/admin/settings' },
];

// Helper to render ASCII tables dynamically as premium HTML tables
const renderMessageContent = (content: string) => {
    if (content.includes('|') && content.includes('-')) {
        const lines = content.split('\n');
        const renderedElements: React.ReactNode[] = [];
        let inTable = false;
        let currentTableRows: string[][] = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line.startsWith('|')) {
                if (!inTable) {
                    inTable = true;
                }
                const cells = line.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
                if (!cells.every(c => c.startsWith('-'))) {
                    currentTableRows.push(cells);
                }
            } else {
                if (inTable) {
                    inTable = false;
                    if (currentTableRows.length > 0) {
                        const headers = currentTableRows[0];
                        const rows = currentTableRows.slice(1);
                        renderedElements.push(
                            <div key={`table-${i}`} className="overflow-x-auto my-4 border border-slate-200 rounded-xl bg-slate-50/50 shadow-sm">
                                <table className="min-w-full text-xs font-mono text-left">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-100/80">
                                            {headers.map((h, idx) => (
                                                <th key={idx} className="px-5 py-3 text-slate-800 font-bold uppercase tracking-wider font-mono">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row, rIdx) => (
                                            <tr key={rIdx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                                {row.map((cell, cIdx) => (
                                                    <td key={cIdx} className="px-5 py-2.5 text-slate-700 font-medium font-mono">{cell}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        );
                        currentTableRows = [];
                    }
                }
                if (line) {
                    renderedElements.push(<p key={i} className="mb-2 whitespace-pre-line text-slate-850 text-sm leading-relaxed">{lines[i]}</p>);
                } else if (lines[i] === '') {
                    renderedElements.push(<div key={i} className="h-2.5" />);
                }
            }
        }

        if (inTable && currentTableRows.length > 0) {
            const headers = currentTableRows[0];
            const rows = currentTableRows.slice(1);
            renderedElements.push(
                <div key="table-end" className="overflow-x-auto my-4 border border-slate-200 rounded-xl bg-slate-50/50 shadow-sm">
                    <table className="min-w-full text-xs font-mono text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-100/80">
                                {headers.map((h, idx) => (
                                    <th key={idx} className="px-5 py-3 text-slate-800 font-bold uppercase tracking-wider font-mono">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, rIdx) => (
                                <tr key={rIdx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    {row.map((cell, cIdx) => (
                                        <td key={cIdx} className="px-5 py-2.5 text-slate-700 font-medium font-mono">{cell}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        }

        return <div>{renderedElements}</div>;
    }

    return <p className="whitespace-pre-line text-slate-850 text-sm leading-relaxed">{content}</p>;
};

// Typewriter Component for incoming AI messages
const TypewriterText = ({ text }: { text: string }) => {
    const [displayedText, setDisplayedText] = useState('');
    
    useEffect(() => {
        let index = 0;
        let currentText = '';
        const interval = setInterval(() => {
            if (index < text.length) {
                currentText += text.charAt(index);
                setDisplayedText(currentText);
                index++;
            } else {
                clearInterval(interval);
            }
        }, 6); // Rapid technical typewriter speed
        
        return () => clearInterval(interval);
    }, [text]);

    return <>{renderMessageContent(displayedText)}</>;
};

export default function Sidebar() {
    const pathname = usePathname();
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
        { role: 'assistant', content: "Welcome to Know your City AI support module. Municipal systems active. State your operational query or database directive." }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            const response = await fetch('/api/admin/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage,
                    history: messages.slice(-5)
                }),
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
        } catch (error: any) {
            console.error('Admin AI Chat Error:', error);
            setMessages(prev => [...prev, { role: 'assistant', content: "Command link connection timeout. Please check your Smart City Grid API keys or network status." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <motion.div
                initial={{ x: -80, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="fixed left-4 top-4 bottom-4 w-64 glass-panel border border-slate-200/80 z-50 flex flex-col p-4 bg-white/75 backdrop-blur-2xl rounded-[2rem] shadow-2xl"
            >
                {/* Branding Block */}
                <div className="mb-3 p-4">
                    <h1 className="text-xl font-black bg-gradient-to-r from-slate-800 via-slate-700 to-slate-900 bg-clip-text text-transparent font-outfit uppercase tracking-wider">
                        Urban Response
                    </h1>
                    <p className="text-[9px] text-slate-500 tracking-[0.25em] font-mono mt-0.5 uppercase">CITY INTEL v1.0</p>
                </div>

                {/* KNOW YOUR CITY AI Action Panel */}
                <div className="px-2 mb-4">
                    <button
                        onClick={() => setIsChatOpen(true)}
                        className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-800 transition-all active:scale-98 group relative overflow-hidden shadow-[0_4px_12px_rgba(15,23,42,0.03)] cursor-pointer"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-100/50 via-white/50 to-slate-100/50 opacity-0 group-hover:opacity-100 transition-opacity blur-md" />
                        <div className="flex items-center gap-2 relative z-10">
                            <Sparkles className="w-3.5 h-3.5 text-slate-600 animate-pulse" />
                            <span className="text-[10px] font-bold font-mono tracking-widest uppercase text-slate-700">KNOW YOUR CITY AI</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:translate-x-0.5 transition-transform relative z-10" />
                    </button>
                </div>

                {/* Navigation Menu Links */}
                <nav className="flex-1 space-y-1.5 px-1 overflow-y-auto no-scrollbar">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link key={item.label} href={item.href}>
                                <motion.div
                                    whileHover={{ x: 4 }}
                                    className={`flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-300 group cursor-pointer ${
                                        isActive 
                                            ? 'bg-slate-900 border border-slate-950 text-white shadow-[0_4px_12px_rgba(15,23,42,0.08)]' 
                                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                                    }`}
                                >
                                    <item.icon className={`w-4 h-4 transition-colors ${
                                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'
                                    }`} />
                                    <span className="text-xs font-bold uppercase tracking-wider font-outfit">
                                        {item.label}
                                    </span>
                                    {isActive && (
                                        <motion.div
                                            layoutId="active-nav-dot"
                                            className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                                        />
                                    )}
                                </motion.div>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Info Block & Logout */}
                <div className="mt-auto pt-4 border-t border-slate-100">
                    <div className="p-3.5 glass-card rounded-2xl mb-2.5 bg-slate-50/80 border border-slate-100 flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 shadow-[0_0_8px_rgba(15,23,42,0.1)] flex items-center justify-center font-bold text-white text-xs">
                            A
                        </div>
                        <div className="truncate">
                            <p className="text-xs font-bold text-slate-800 truncate font-outfit">Admin User</p>
                            <p className="text-[9px] text-slate-500 font-mono tracking-tight">Chennai Ops</p>
                        </div>
                    </div>

                    <motion.a
                        href="/logout"
                        whileHover={{ x: 4, backgroundColor: 'rgba(239, 68, 68, 0.05)' }}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group text-slate-500 hover:text-red-600 border border-transparent hover:border-red-100/50 cursor-pointer"
                    >
                        <LogOut className="w-4 h-4 group-hover:text-red-600 transition-colors" />
                        <span className="text-xs font-bold uppercase tracking-wider font-mono">Logout</span>
                    </motion.a>
                </div>
            </motion.div>

            {/* Premium AI Dialogue Overlay Panel */}
            <AnimatePresence>
                {isChatOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md">
                        <div className="absolute inset-0" onClick={() => setIsChatOpen(false)} />

                             <motion.div
                            initial={{ scale: 0.96, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.96, opacity: 0, y: 15 }}
                            transition={{ type: "spring", stiffness: 120, damping: 20 }}
                            className="relative w-full max-w-4xl h-[680px] max-h-[85vh] rounded-[2.5rem] border-2 border-black bg-white/95 backdrop-blur-3xl shadow-[0_10px_50px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden"
                        >
                            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-slate-500/40 to-transparent animate-pulse" />

                            <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-slate-100 rounded-xl shadow-inner text-slate-800">
                                        <Bot className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-black text-slate-900 font-outfit tracking-widest uppercase">Know your City AI</h3>
                                        <div className="flex items-center gap-1.5 mt-0.5 font-mono text-[9px] text-slate-500">
                                            <Activity className="w-3 h-3 text-emerald-600 animate-pulse" />
                                            <span className="uppercase tracking-wider">Synchronized Chennai Grid</span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Conversational Stream */}
                            <div className="flex-1 overflow-y-auto p-6.5 space-y-5 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
                                {messages.map((msg, i) => {
                                    const isLatestAssistantMessage = msg.role === 'assistant' && i === messages.length - 1;
                                    
                                    return (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            key={i}
                                            className={`flex gap-3.5 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                                        >
                                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${msg.role === 'user' ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 border border-slate-200 text-slate-800'}`}>
                                                {msg.role === 'user' ? <Users className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                                            </div>
                                            <div className={`px-4.5 py-3 rounded-2xl leading-relaxed ${
                                                msg.role === 'user' 
                                                    ? 'bg-slate-100 border border-slate-200 text-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)]' 
                                                    : 'bg-slate-50 border border-slate-150 text-slate-900 shadow-md'
                                            }`}>
                                                {isLatestAssistantMessage ? (
                                                    <TypewriterText text={msg.content} />
                                                ) : (
                                                    renderMessageContent(msg.content)
                                                )}
                                            </div>
                                        </motion.div>
                                    );
                                })}
                                {isLoading && (
                                    <div className="flex gap-3.5">
                                        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                                            <Bot className="w-3.5 h-3.5" />
                                        </div>
                                        <div className="px-4.5 py-3 rounded-2xl bg-slate-50 border border-slate-150 text-slate-600 flex items-center gap-2.5 font-mono text-[10px] italic">
                                            <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-800" />
                                            Scanning urban database structures...
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Dialogue Input Form */}
                            <form onSubmit={handleSendMessage} className="p-4.5 border-t border-slate-200 bg-slate-50">
                                <div className="relative flex items-center">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder="Query Chennai telemetry logs, regional hazard rates, or assets..."
                                        className="w-full bg-white border-2 border-black rounded-2xl px-5 py-4 pr-14 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800/25 transition-all placeholder:text-slate-400 font-mono"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!input.trim() || isLoading}
                                        className="absolute right-2.5 p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl hover:scale-103 active:scale-97 disabled:opacity-20 disabled:hover:scale-100 transition-all shadow-[0_2px_8px_rgba(0,0,0,0.15)] cursor-pointer"
                                    >
                                        <Send className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
