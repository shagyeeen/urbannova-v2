'use client'

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, Bot, User, Loader2, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useAssetStore } from '@/store/guard/useAssetStore';

export const AIChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
        { role: 'assistant', content: "Systems online. I am UrbanGuard AI. How can I assist with your infrastructure analysis today?" }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { assets, selectedCity } = useAssetStore();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [isOpen, messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            // Optimization: Provide current context to the AI
            const cityAssets = assets.filter((a: any) => a.city === selectedCity);
            const context = {
                city: selectedCity,
                assetCount: cityAssets.length,
                criticalNodes: cityAssets.filter((a: any) => a.status === 'Critical').map((a: any) => a.name),
                overallHealth: cityAssets.length > 0
                    ? Math.round(cityAssets.reduce((acc: number, a: any) => acc + a.healthScore, 0) / cityAssets.length)
                    : 100
            };

            const response = await fetch('/api/guard/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage,
                    context: context,
                    history: messages
                }),
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
        } catch (error: any) {
            console.error('Chat Error:', error);
            setMessages(prev => [...prev, { role: 'assistant', content: error.message || "Communication uplink failed. Please check network protocols or API limits." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Toggle Button */}
            <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(true)}
                className={cn(
                    "fixed bottom-8 right-8 z-[60] w-14 h-14 rounded-full bg-slate-800 text-white shadow-md flex items-center justify-center group border border-slate-700 transition-all cursor-pointer",
                    isOpen && "hidden"
                )}
            >
                <div className="relative">
                    <Bot className="w-6 h-6 stroke-[2]" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-800 animate-pulse shadow-sm" />
                </div>
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.95 }}
                        className={cn(
                            "fixed bottom-8 right-8 z-[70] glass-card flex flex-col overflow-hidden border border-slate-200/80 bg-white/95 backdrop-blur-3xl shadow-2xl rounded-[2rem] transition-all duration-300",
                            isExpanded ? "w-[600px] h-[700px]" : "w-[400px] h-[550px]"
                        )}
                    >
                        {/* Header */}
                        <div className="p-5 border-b border-slate-200/60 bg-slate-50 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-200 rounded-lg">
                                    <Bot className="w-5 h-5 text-slate-700" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">UrbanGuard AI</h3>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                        <span className="text-[8.5px] text-slate-400 uppercase font-black font-mono">Online · 7.4b Model</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/guard/chat"
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-800 transition-colors"
                                    title="Open Full Screen Analysis"
                                >
                                    <Maximize2 className="w-4 h-4" />
                                </Link>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                            {messages.map((msg, i) => (
                                <motion.div
                                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={i}
                                    className={cn(
                                        "flex gap-3.5 max-w-[85%]",
                                        msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                                    )}
                                >
                                    <div className={cn(
                                        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 border",
                                        msg.role === 'user' ? "bg-slate-50 border-slate-200" : "bg-slate-100 border-slate-200"
                                    )}>
                                        {msg.role === 'user' ? <User className="w-4 h-4 text-slate-500" /> : <Bot className="w-4 h-4 text-slate-650" />}
                                    </div>
                                    <div className={cn(
                                        "p-3.5 rounded-2xl text-xs leading-relaxed font-medium shadow-sm border",
                                        msg.role === 'user'
                                            ? "bg-slate-800 border-slate-800 text-white"
                                            : "bg-slate-50 border-slate-200 text-slate-700"
                                    )}>
                                        {msg.content}
                                    </div>
                                </motion.div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3.5">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                                        <Bot className="w-4 h-4 text-slate-650" />
                                    </div>
                                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-400 flex items-center gap-2.5 font-mono text-[10px] font-bold italic shadow-sm">
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        Generating analysis...
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200/60 bg-slate-50">
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Consult AI about infrastructure health..."
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 pr-14 text-xs font-bold text-slate-700 focus:outline-none focus:border-slate-400 transition-all placeholder:text-slate-350"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || isLoading}
                                    className="absolute right-2 p-2.5 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-30 transition-all shadow-sm cursor-pointer"
                                >
                                    <Send className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
