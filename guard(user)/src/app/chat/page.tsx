'use client'

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles, Activity, ShieldAlert, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAssetStore } from '@/store/useAssetStore';

export default function GlobalChatPage() {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
        { role: 'assistant', content: "I am UrbanGuard AI. My vision engine is currently synchronized with the global CCTV infrastructure network. You can query specific visual hazards, structural integrity indices, or preventive maintenance schedules for Chennai and Coimbatore. What visual analysis do you require?" }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { assets } = useAssetStore();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const generateResponse = (userMessage: string, assets: any[]): string => {
        const q = userMessage.toLowerCase().trim();
        if (q.includes('who built') || q.includes('who made') || q.includes('creator') || q.includes('team') || q.includes('developer')) {
            return "I was engineered by shyne collective, an elite technical collective from Sri Krishna College of Technology.\n\n• Sineshana S J — Project Lead & UI/UX\n• Sanjith S — Developer\n• Shagin Dharshanth — Developer\n• Tharikasini M S — Data Analyst";
        }
        if (q.includes('help') || q.includes('what can you') || q.includes('what do you')) {
            const cities = [...new Set(assets.map(a => a.city))].join(', ');
            return `I am UrbanGuard AI. Active cities in network: ${cities}\n\nTry: "critical areas of [city]" or "bridge status in [city]"`;
        }
        const allCities = [...new Set(assets.map(a => (a.city || '').toLowerCase()))] as string[];
        const mentionedCity = allCities.find(city => city && q.includes(city.toLowerCase()));
        const cityAssets = mentionedCity ? assets.filter(a => a.city?.toLowerCase() === mentionedCity) : [];
        const displayCity = mentionedCity ? assets.find(a => a.city?.toLowerCase() === mentionedCity)?.city : null;
        const assetTypes = ['road', 'bridge', 'drainage', 'pipeline', 'traffic signal', 'signal'];
        const mentionedType = assetTypes.find(t => q.includes(t));
        const normalizedType = mentionedType === 'signal' ? 'traffic signal' : mentionedType;
        const isCritical = q.includes('critical') || q.includes('danger') || q.includes('hazard') || q.includes('risk') || q.includes('worst') || q.includes('bad');
        const isStatus = q.includes('status') || q.includes('health') || q.includes('condition') || q.includes('score');
        const isCount = q.includes('how many') || q.includes('count') || q.includes('number of') || q.includes('total');
        const isAll = q.includes('all') || q.includes('list') || q.includes('show');
        if (mentionedCity && cityAssets.length > 0 && isCritical) {
            const critical = cityAssets.filter(a => a.status === 'Critical');
            const warning = cityAssets.filter(a => a.status === 'Warning');
            if (critical.length === 0) return `✅ ${displayCity}: No critical hazards detected. ${warning.length} asset(s) in warning state.`;
            const list = critical.slice(0, 5).map(a => `• ${a.name} [${a.type}] — ${a.analysis?.[0]?.detectedIssue || 'Issue detected'} (Health: ${a.healthScore}%)`).join('\n');
            return `🔴 Critical Hazards in ${displayCity} (${critical.length}/${cityAssets.length} assets):\n\n${list}${critical.length > 5 ? `\n...and ${critical.length - 5} more.` : ''}\n\n⚠️ ${warning.length} in Warning state.`;
        }
        if (mentionedCity && cityAssets.length > 0 && mentionedType) {
            const typeMatch = normalizedType === 'traffic signal' ? 'Traffic Signal' : normalizedType ? normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1) : '';
            const typeAssets = cityAssets.filter(a => a.type?.toLowerCase() === normalizedType);
            if (typeAssets.length === 0) return `No ${typeMatch} assets found in ${displayCity}. Available types: ${[...new Set(cityAssets.map(a => a.type))].join(', ')}.`;
            return `${typeMatch} Assets in ${displayCity}:\n\n${typeAssets.map(a => `• ${a.name} — ${a.status} (${a.healthScore}%)`).join('\n')}`;
        }
        if (mentionedCity && cityAssets.length > 0 && (isStatus || isAll)) {
            const avg = Math.round(cityAssets.reduce((acc, a) => acc + a.healthScore, 0) / cityAssets.length);
            const critical = cityAssets.filter(a => a.status === 'Critical').length;
            const warning = cityAssets.filter(a => a.status === 'Warning').length;
            const healthy = cityAssets.filter(a => a.status === 'Healthy').length;
            return `📊 ${displayCity} Infrastructure Status:\n\nAvg Health: ${avg}%\n🔴 Critical: ${critical} | ⚠️ Warning: ${warning} | ✅ Healthy: ${healthy}\nTotal Assets: ${cityAssets.length}`;
        }
        if (mentionedCity && cityAssets.length > 0) {
            const avg = Math.round(cityAssets.reduce((acc, a) => acc + a.healthScore, 0) / cityAssets.length);
            const critical = cityAssets.filter(a => a.status === 'Critical').length;
            return `${displayCity} — ${cityAssets.length} assets monitored. Avg health: ${avg}%. ${critical > 0 ? `⚠️ ${critical} critical issues detected.` : '✅ No critical hazards.'}`;
        }
        if (mentionedType) {
            const typeLabel = normalizedType === 'traffic signal' ? 'Traffic Signal' : normalizedType ? normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1) : '';
            const typeAssets = assets.filter(a => a.type?.toLowerCase() === normalizedType);
            const criticalCount = typeAssets.filter(a => a.status === 'Critical').length;
            const cities = [...new Set(typeAssets.map(a => a.city))].join(', ');
            return `${typeLabel} Network: ${typeAssets.length} assets across ${cities}.\n🔴 ${criticalCount} critical. Avg health: ${Math.round(typeAssets.reduce((acc, a) => acc + a.healthScore, 0) / (typeAssets.length || 1))}%`;
        }
        if (isCritical) {
            const critical = assets.filter(a => a.status === 'Critical');
            const top5 = critical.slice(0, 5).map(a => `• ${a.name} (${a.city}) — ${a.type}`).join('\n');
            return `🔴 Global Critical Report: ${critical.length} assets at critical status.\n\n${top5}`;
        }
        if (isCount) {
            const summary = [...new Set(assets.map(a => a.city))].map(city => `${city}: ${assets.filter(a => a.city === city).length}`).join(' | ');
            return `📡 Global Network: ${assets.length} total assets.\n${summary}`;
        }
        const knownCities = [...new Set(assets.map(a => a.city))].join(', ');
        return `Monitoring ${assets.length} assets across: ${knownCities}.\n\nYou can ask:\n• "critical areas of [city]"\n• "bridge status in [city]"\n• "how many critical assets"\n• "health status of [city]"`;
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;
        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);
        setTimeout(() => {
            const response = generateResponse(userMessage, assets);
            setMessages(prev => [...prev, { role: 'assistant', content: response }]);
            setIsLoading(false);
        }, 800);
    };
;

    return (
        <div
            className="flex flex-col gap-4 overflow-hidden"
            style={{
                position: 'fixed',
                top: 0,
                left: '16rem',
                right: 0,
                bottom: 0,
                padding: '1.5rem 2rem',
            }}
        >
            <header className="flex items-center justify-between gap-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <Sparkles className="w-7 h-7 text-primary flex-shrink-0" />
                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tight leading-none">Universal AI Analyst</h2>
                        <p className="text-white/40 font-bold uppercase tracking-[0.18em] text-[9px] mt-0.5">Multi-Region Infrastructure Intelligence Engine</p>
                    </div>
                </div>
                <div className="flex gap-2 p-1 glass-card border-white/5 bg-white/5 flex-shrink-0">
                    <div className="flex items-center gap-2 px-3 py-1 border-r border-white/5 bg-primary/10 rounded-l-lg">
                        <Globe className="w-3 h-3 text-primary" />
                        <span className="text-[9px] uppercase font-black text-primary tracking-widest">Global Scan</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 rounded-r-lg">
                        <Activity className="w-3 h-3 text-emerald-500" />
                        <span className="text-[9px] uppercase font-black text-emerald-500 tracking-widest">Sync Active</span>
                    </div>
                </div>
            </header>

            <div className="flex-1 grid grid-cols-12 gap-8 min-h-0">
                {/* Chat Feed */}
                <div className="col-span-12 lg:col-span-8 glass-card flex flex-col min-h-0 overflow-hidden border-white/10 bg-black/40 relative">
                    <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar min-h-0">
                        <AnimatePresence mode='popLayout'>
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={cn(
                                        "flex gap-6 w-full",
                                        msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                                    )}
                                >
                                    <div className={cn(
                                        "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg border self-start mt-1",
                                        msg.role === 'user' ? "bg-white/10 border-white/10" : "bg-primary/20 border-primary/30"
                                    )}>
                                        {msg.role === 'user' ? <User className="w-6 h-6 text-white/60" /> : <Bot className="w-6 h-6 text-primary" />}
                                    </div>
                                    <div className={cn(
                                        "p-6 rounded-3xl text-[15px] leading-relaxed relative",
                                        msg.role === 'user'
                                            ? "bg-white/5 border border-white/10 text-white max-w-[80%]"
                                            : "glass-card border-primary/20 bg-primary/5 text-white/90 max-w-[85%]"
                                    )}>
                                        {msg.content}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {isLoading && (
                            <div className="flex gap-6 animate-pulse">
                                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30">
                                    <Bot className="w-6 h-6 text-primary" />
                                </div>
                                <div className="p-6 rounded-3xl glass-card border-primary/10 text-white/40 flex items-center gap-3 font-mono text-xs italic">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Analyzing multi-spectral vision data streams...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-8 border-t border-white/5 bg-black/60 backdrop-blur-3xl flex-shrink-0">
                        <form onSubmit={handleSendMessage} className="relative flex items-center max-w-5xl mx-auto">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Command AI to evaluate multi-region infrastructure..."
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 pr-20 text-sm text-white focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-white/20 font-medium"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="absolute right-3 p-4 bg-primary text-black rounded-xl hover:scale-105 active:scale-95 disabled:opacity-30 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                            >
                                <Send className="w-6 h-6" />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Network Overview Sidebar */}
                <div className="col-span-12 lg:col-span-4 space-y-6 flex flex-col min-h-0">
                    <div className="glass-card p-1 shadow-2xl border-primary/10 bg-primary/5">
                        <div className="p-6 border-b border-white/5 flex items-center gap-3">
                            <Activity className="w-5 h-5 text-primary" />
                            <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Live Matrix</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex justify-between items-center p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/20 transition-colors">
                                <span className="text-[10px] text-white/40 font-black uppercase tracking-widest">Chennai Sector</span>
                                <span className="text-lg font-black text-white">{assets.filter(a => a.city === 'Chennai').length} Nodes</span>
                            </div>
                            <div className="flex justify-between items-center p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/20 transition-colors">
                                <span className="text-[10px] text-white/40 font-black uppercase tracking-widest">Coimbatore Sector</span>
                                <span className="text-lg font-black text-white">{assets.filter(a => a.city === 'Coimbatore').length} Nodes</span>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card flex-1 flex flex-col shadow-2xl border-red-500/10 bg-red-500/5">
                        <div className="p-6 border-b border-white/5 flex items-center gap-3">
                            <ShieldAlert className="w-5 h-5 text-red-500" />
                            <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Hazard Log</h3>
                        </div>
                        <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1 min-h-0">
                            {assets.filter(a => a.status === 'Critical').map((asset) => (
                                <div key={asset.id} className="flex flex-col gap-1 p-4 rounded-xl bg-white/2 border border-white/5">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-black text-white uppercase tracking-tight">{asset.name}</span>
                                        <span className="text-[9px] text-red-500 font-black uppercase bg-red-500/10 px-2 py-0.5 rounded tracking-tighter">CRITICAL</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] text-primary/60 font-black tracking-widest uppercase">Detection: {asset.analysis[0].detectedIssue}</span>
                                        <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{asset.city} Region</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
