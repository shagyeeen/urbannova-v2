'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const loadingSteps = [
    "Initializing City Intelligence Network...",
    "Connecting Infrastructure Data Streams...",
    "Analyzing Chennai Urban Assets...",
];

export default function LoadingScreen() {
    const [step, setStep] = useState(0);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const stepInterval = setInterval(() => {
            setStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
        }, 1500);

        const loaderTimeout = setTimeout(() => {
            setIsVisible(false);
        }, 5000);

        return () => {
            clearInterval(stepInterval);
            clearTimeout(loaderTimeout);
        };
    }, []);

    if (!isVisible) return null;

    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999] bg-slate-50 flex flex-col items-center justify-center text-slate-800"
        >
            {/* Neural Network Pattern Background */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.05)_0,transparent_70%)]" />
                <svg className="w-full h-full">
                    <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
                        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(15,23,42,0.1)" strokeWidth="0.5" />
                        <circle cx="0" cy="0" r="1.5" fill="rgba(15,23,42,0.2)" />
                    </pattern>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
            </div>

            {/* Futuristic Logo Design */}
            <motion.div
                animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="relative mb-12"
            >
                <div className="w-32 h-32 rounded-3xl border border-slate-200 bg-white flex items-center justify-center rotate-45 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
                    <div className="-rotate-45 text-4xl font-black text-slate-900">
                        UA
                    </div>
                </div>
                <div className="absolute -inset-4 border border-slate-300 rounded-[40px] animate-ping opacity-10" />
            </motion.div>

            <div className="max-w-md w-full px-8 text-center space-y-6">
                <h2 className="text-3xl font-black bg-gradient-to-r from-slate-800 to-slate-950 bg-clip-text text-transparent tracking-tight font-outfit uppercase">
                    URBAN RESPONSE.AI
                </h2>

                <div className="h-1 bg-slate-200 rounded-full overflow-hidden relative shadow-inner">
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: '0%' }}
                        transition={{ duration: 4.5, ease: "easeInOut" }}
                        className="absolute inset-0 bg-slate-800 shadow-[0_0_8px_rgba(15,23,42,0.15)]"
                    />
                </div>

                <AnimatePresence mode="wait">
                    <motion.p
                        key={step}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-xs font-mono text-slate-500 tracking-widest uppercase font-bold"
                    >
                        {loadingSteps[step]}
                    </motion.p>
                </AnimatePresence>
            </div>

            {/* Floating Particles Simulation */}
            <div className="absolute inset-x-0 bottom-20 flex justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                    <motion.div
                        key={i}
                        animate={{ scaleY: [1, 2, 1], opacity: [0.1, 0.4, 0.1] }}
                        transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                        className="w-0.5 h-12 bg-slate-400 blur-[0.5px]"
                    />
                ))}
            </div>
        </motion.div>
    );
}
