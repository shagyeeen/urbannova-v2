'use client'

import { motion } from 'framer-motion';

interface Props {
    score: number;
}

export const RadialHealthGauge = ({ score }: Props) => {
    const radius = 90;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const color =
        score > 85 ? '#059669' : // Emerald 600
            score > 60 ? '#d97706' : // Amber 600
                '#dc2626'; // Red 600

    return (
        <div className="relative flex items-center justify-center w-64 h-64">
            {/* Background Ring */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 256 256">
                <circle
                    cx="128"
                    cy="128"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-slate-200/80"
                />
                {/* Progress Ring */}
                <motion.circle
                    cx="128"
                    cy="128"
                    r={radius}
                    stroke={color}
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    strokeLinecap="round"
                    className="filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.05)]"
                />
            </svg>
            {/* Center Label */}
            <div className="absolute flex flex-col items-center">
                <motion.span
                    className="text-6xl font-black bg-clip-text text-transparent bg-gradient-to-b from-slate-800 to-slate-600 font-outfit"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    {score.toFixed(0)}
                </motion.span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2 px-3 py-1 bg-slate-50 rounded-full border border-slate-200/80 font-mono">
                    Health Index
                </span>
            </div>
        </div>
    );
};
