'use client'

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles, Activity, ShieldAlert, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAssetStore } from '@/store/guard/useAssetStore';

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
            const cities = [...new Set(assets.map((a: any) => a.city))].join(', ');
            return `I am UrbanGuard AI. Active cities: ${cities}\n\nTry: "critical areas of [city]" or "bridge status in [city]"`;
        }
        const allCities: string[] = [...new Set(assets.map((a: any) => (a.city || '').toLowerCase()))] as string[];
        const mentionedCity = allCities.find(city => city && q.includes(city.toLowerCase()));
        const cityAssets = mentionedCity ? assets.filter((a: any) => a.city?.toLowerCase() === mentionedCity) : [];
        const displayCity = mentionedCity ? assets.find((a: any) => a.city?.toLowerCase() === mentionedCity)?.city : null;
        const assetTypes = ['road', 'bridge', 'drainage', 'pipeline', 'traffic signal', 'signal'];
        const mentionedType = assetTypes.find(t => q.includes(t));
        const normalizedType = mentionedType === 'signal' ? 'traffic signal' : mentionedType;
        const isCritical = q.includes('critical') || q.includes('danger') || q.includes('hazard') || q.includes('risk') || q.includes('worst') || q.includes('bad');
        const isStatus = q.includes('status') || q.includes('health') || q.includes('condition') || q.includes('score');
        const isCount = q.includes('how many') || q.includes('count') || q.includes('number of') || q.includes('total');
        const isAll = q.includes('all') || q.includes('list') || q.includes('show');
        if (mentionedCity && cityAssets.length > 0 && isCritical) {
            const critical = cityAssets.filter((a: any) => a.status === 'Critical');
            const warning = cityAssets.filter((a: any) => a.status === 'Warning');
            if (critical.length === 0) return `✅ ${displayCity}: No critical hazards. ${warning.length} in warning state.`;
            const list = critical.slice(0, 5).map((a: any) => `• ${a.name} [${a.type}] — ${a.analysis?.[0]?.detectedIssue || 'Issue detected'} (Health: ${a.healthScore}%)`).join('\n');
            return `🔴 Critical Hazards in ${displayCity} (${critical.length}/${cityAssets.length} assets):\n\n${list}${critical.length > 5 ? `\n...and ${critical.length - 5} more.` : ''}\n\n⚠️ ${warning.length} in Warning state.`;
        }
        if (mentionedCity && cityAssets.length > 0 && mentionedType) {
            const typeMatch = normalizedType === 'traffic signal' ? 'Traffic Signal' : normalizedType ? normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1) : '';
            const typeAssets = cityAssets.filter((a: any) => a.type?.toLowerCase() === normalizedType);
            if (typeAssets.length === 0) return `No ${typeMatch} assets in ${displayCity}. Available: ${[...new Set(cityAssets.map((a: any) => a.type))].join(', ')}.`;
            return `${typeMatch} Assets in ${displayCity}:\n\n${typeAssets.map((a: any) => `• ${a.name} — ${a.status} (${a.healthScore}%)`).join('\n')}`;
        }
        if (mentionedCity && cityAssets.length > 0 && (isStatus || isAll)) {
            const avg = Math.round(cityAssets.reduce((acc: number, a: any) => acc + a.healthScore, 0) / cityAssets.length);
            const critical = cityAssets.filter((a: any) => a.status === 'Critical').length;
            const warning = cityAssets.filter((a: any) => a.status === 'Warning').length;
            const healthy = cityAssets.filter((a: any) => a.status === 'Healthy').length;
            return `📊 ${displayCity} Status:\n\nHealth: ${avg}% avg\n🔴 Critical: ${critical} | ⚠️ Warning: ${warning} | ✅ Healthy: ${healthy}\nAssets: ${cityAssets.length} total`;
        }
        if (mentionedCity && cityAssets.length > 0) {
            const avg = Math.round(cityAssets.reduce((acc: number, a: any) => acc + a.healthScore, 0) / cityAssets.length);
            const critical = cityAssets.filter((a: any) => a.status === 'Critical').length;
            return `${displayCity} — ${cityAssets.length} assets, avg health ${avg}%. ${critical > 0 ? `⚠️ ${critical} critical.` : '✅ All clear.'}`;
        }
        if (mentionedType) {
            const typeLabel = normalizedType === 'traffic signal' ? 'Traffic Signal' : normalizedType ? normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1) : '';
            const typeAssets = assets.filter((a: any) => a.type?.toLowerCase() === normalizedType);
            const criticalCount = typeAssets.filter((a: any) => a.status === 'Critical').length;
            return `${typeLabel} Network: ${typeAssets.length} assets, 🔴 ${criticalCount} critical. Avg health: ${Math.round(typeAssets.reduce((acc: number, a: any) => acc + a.healthScore, 0) / (typeAssets.length || 1))}%`;
        }
        if (isCritical) {
            const critical = assets.filter((a: any) => a.status === 'Critical');
            const top5 = critical.slice(0, 5).map((a: any) => `• ${a.name} (${a.city}) — ${a.type}`).join('\n');
            return `🔴 Global: ${critical.length} critical assets.\n\n${top5}`;
        }
        if (isCount) {
            const summary = [...new Set(assets.map((a: any) => a.city))].map(city => `${city}: ${assets.filter((a: any) => a.city === city).length}`).join(' | ');
            return `📡 ${assets.length} total assets.\n${summary}`;
        }
        const knownCities = [...new Set(assets.map((a: any) => a.city))].join(', ');
        return `Monitoring ${assets.length} assets across: ${knownCities}.\n\nTry: "critical areas of [city]" or "bridge status in [city]"`;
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
            {/* Header */}
            <header className="flex items-center justify-between gap-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <Sparkles className="w-7 h-7 text-slate-700 flex-shrink-0" />
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight font-outfit uppercase leading-none">Universal AI Analyst</h2>
                        <p className="text-slate-500 font-bold uppercase tracking-[0.18em] text-[9px] font-mono mt-0.5">Multi-Region Infrastructure Intelligence Engine</p>
                    </div>
                </div>
                <div className="flex gap-2 p-1 bg-white/60 border border-slate-200/60 rounded-xl flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 px-3 py-1 border-r border-slate-200 bg-slate-50 rounded-l-lg">
                        <Globe className="w-3 h-3 text-slate-600" />
                        <span className="text-[9px] uppercase font-black text-slate-700 tracking-widest font-mono">Global Scan</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-r-lg">
                        <Activity className="w-3 h-3 text-emerald-600" />
                        <span className="text-[9px] uppercase font-black text-emerald-700 tracking-widest font-mono">Sync Active</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 grid grid-cols-12 gap-8 min-h-0">
                {/* Chat Column */}
                <div className="col-span-12 lg:col-span-8 flex flex-col min-h-0 glass-card border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] overflow-hidden">
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar min-h-0">
                        <AnimatePresence mode='popLayout'>
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={cn(
                                        "flex gap-4 w-full",
                                        msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                                    )}
                                >
                                    <div className={cn(
                                        "w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border self-start mt-1",
                                        msg.role === 'user' ? "bg-slate-50 border-slate-200" : "bg-slate-100 border-slate-200"
                                    )}>
                                        {msg.role === 'user' ? <User className="w-5 h-5 text-slate-500" /> : <Bot className="w-5 h-5 text-slate-650" />}
                                    </div>
                                    <div className={cn(
                                        "p-5 rounded-[1.5rem] text-sm leading-relaxed border shadow-sm whitespace-pre-line",
                                        msg.role === 'user'
                                            ? "bg-slate-800 border-slate-800 text-white max-w-[80%]"
                                            : "bg-slate-50 border-slate-200 text-slate-700 max-w-[85%]"
                                    )}>
                                        {msg.content}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {isLoading && (
                            <div className="flex gap-4 animate-pulse">
                                <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 shadow-sm flex-shrink-0">
                                    <Bot className="w-5 h-5 text-slate-650" />
                                </div>
                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-400 flex items-center gap-3 font-mono text-xs italic shadow-sm">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Analyzing vision data streams...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input bar — pinned, never shrinks */}
                    <div className="flex-shrink-0 p-5 border-t border-slate-200 bg-white/80 backdrop-blur-sm rounded-b-[2.2rem]">
                        <form onSubmit={handleSendMessage} className="relative flex items-center gap-3">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask the AI about infrastructure..."
                                className="flex-1 bg-white border border-slate-200 rounded-2xl px-6 py-4 text-sm text-slate-800 focus:outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100 transition-all placeholder:text-slate-400 font-medium shadow-sm"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="flex-shrink-0 p-4 bg-slate-800 text-white rounded-2xl hover:bg-slate-900 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 min-h-0">
                    <div className="glass-card border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] flex-shrink-0">
                        <div className="p-5 border-b border-slate-200/60 flex items-center gap-3 bg-slate-50 rounded-t-[2.2rem]">
                            <Activity className="w-4 h-4 text-slate-700" />
                            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Live Matrix</h3>
                        </div>
                        <div className="p-5 space-y-3">
                            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm">
                                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest font-mono">Chennai Sector</span>
                                <span className="text-sm font-black text-slate-800">{assets.filter((a: any) => a.city === 'Chennai').length} Nodes</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm">
                                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest font-mono">Coimbatore Sector</span>
                                <span className="text-sm font-black text-slate-800">{assets.filter((a: any) => a.city === 'Coimbatore').length} Nodes</span>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] flex-1 flex flex-col min-h-0">
                        <div className="p-5 border-b border-slate-200/60 flex items-center gap-3 bg-slate-50 rounded-t-[2.2rem] flex-shrink-0">
                            <ShieldAlert className="w-4 h-4 text-red-600" />
                            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">Hazard Log</h3>
                        </div>
                        <div className="p-5 space-y-3 overflow-y-auto custom-scrollbar flex-1 min-h-0">
                            {assets.filter((a: any) => a.status === 'Critical').map((asset: any) => (
                                <div key={asset.id} className="flex flex-col gap-1 p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm">
                                    <div className="flex justify-between items-center gap-2">
                                        <span className="text-xs font-black text-slate-800 uppercase tracking-tight truncate">{asset.name}</span>
                                        <span className="text-[8px] text-red-700 font-black uppercase bg-red-50 px-2 py-0.5 rounded border border-red-100 font-mono flex-shrink-0">CRITICAL</span>
                                    </div>
                                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wide font-mono">Detection: {asset.analysis[0].detectedIssue}</span>
                                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wide font-mono">{asset.city} Region</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
