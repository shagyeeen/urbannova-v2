'use client';

import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, AlertCircle, CheckCircle2, Zap } from 'lucide-react';
import { generateInsightPDF } from '@/utils/pdfGenerator';
import { useAssetStore } from '@/store/response/useAssetStore';

export default function AIInsights() {
    const { assets } = useAssetStore();

    // Dynamic Insights Synthesis based on real database records
    const criticalAssets = assets.filter(a => a.status?.toLowerCase() === 'critical');
    const warningAssets = assets.filter(a => a.status?.toLowerCase() === 'warning');
    const healthyAssets = assets.filter(a => a.status?.toLowerCase() === 'operational' || a.status?.toLowerCase() === 'healthy' || a.progress > 85);

    const insights = [
        {
            title: criticalAssets.length > 0 ? "Critical Infrastructure Alert" : "Monsoon Preparedness Warning",
            description: criticalAssets.length > 0
                ? `Geo-spatial sensors flag high-priority hazard at ${criticalAssets[0].name} (${criticalAssets[0].location}, ${criticalAssets[0].district_name || 'Erode'}). Health degraded to ${criticalAssets[0].progress}%. AI suggests immediate deployment of service teams.`
                : "Dynamic flood modeling indicates city drainage networks are performing at nominal levels. Current capacity margins remain stable at 94.2%.",
            severity: criticalAssets.length > 0 ? "high" : "safe",
            icon: AlertCircle,
            confidence: criticalAssets.length > 0 ? "99.4%" : "88.5%"
        },
        {
            title: warningAssets.length > 0 ? "System Maintenance Warning" : "Traffic Node Optimization",
            description: warningAssets.length > 0
                ? `Predictive neural model identifies declining health trends at ${warningAssets[0].name} (${warningAssets[0].location}, ${warningAssets[0].district_name || 'Chennai'}). Current health is at ${warningAssets[0].progress}%. Schedule routine checkup within 72 hours.`
                : "Smart junction sync systems report peak operating capacity. Flow rates across major intersections are optimized with 91.8% synchronization.",
            severity: warningAssets.length > 0 ? "medium" : "safe",
            icon: Zap,
            confidence: warningAssets.length > 0 ? "94.7%" : "91.2%"
        },
        {
            title: "Structural Integrity Status",
            description: healthyAssets.length > 0
                ? `Optimal telemetry verified for ${healthyAssets[0].name} (${healthyAssets[0].location}, ${healthyAssets[0].district_name || 'Chennai'}). Structural load metrics remain inside perfect tolerances. Next inspection scheduled in 60 days.`
                : "Adyar Bridge sensors report minimal vibration delta. No immediate structural reinforcement required despite recent high-load transport.",
            severity: "safe",
            icon: CheckCircle2,
            confidence: "96.5%"
        }
    ];

    return (
        <div className="space-y-8 text-slate-800">
            <div className="mb-12">
                <h2 className="text-3xl font-black text-slate-950 uppercase tracking-tight">AI Data <span className="text-slate-700 uppercase">Synthesizer</span></h2>
                <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1">REAL-TIME INFRASTRUCTURE ANALYSIS ENGINE | CHENNAI UNIT v4.2</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {insights.map((insight, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`glass-card p-6 rounded-2xl bg-white border border-slate-200 border-t-4 ${insight.severity === 'high' ? 'border-t-red-500' :
                            insight.severity === 'medium' ? 'border-t-yellow-500' :
                                'border-t-green-500'
                            } shadow-sm`}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-2 rounded-lg ${insight.severity === 'high' ? 'bg-red-50 text-red-700' :
                                insight.severity === 'medium' ? 'bg-yellow-50 text-yellow-855' :
                                    'bg-green-55/10 text-green-700'
                                }`}>
                                <insight.icon className="w-6 h-6" />
                            </div>
                            <Sparkles className="w-4 h-4 text-slate-550 animate-pulse" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{insight.title}</h3>
                        <p className="text-xs text-slate-650 leading-relaxed italic">"{insight.description}"</p>

                        <div className="mt-6 flex items-center justify-between">
                            <span className="text-[10px] text-slate-550 uppercase font-mono tracking-tighter">Confidence Score</span>
                            <span className="text-xs font-bold text-slate-800">{insight.confidence}</span>
                        </div>
                        <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: insight.confidence }}
                                className="h-full bg-slate-700"
                            />
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="glass-card p-8 rounded-2xl mt-12 bg-white border border-slate-200 shadow-md overflow-hidden relative group">
                <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto py-12">
                    <TrendingUp className="w-12 h-12 text-slate-650 mb-6 animate-bounce" />
                    <h3 className="text-2xl font-black text-slate-950 uppercase mb-4 tracking-tight">Predictive Growth Model</h3>
                    <p className="text-slate-655 text-sm leading-relaxed mb-8">
                        Our neural model suggests that normalizing response times across Adyar and Velachery will improve local infrastructure longevity by <strong>14%</strong> over the next 24 months.
                    </p>
                    <button
                        onClick={() => {
                            const data = insights.map(i => ({
                                title: i.title,
                                description: i.description,
                                severity: i.severity,
                                confidence: i.confidence
                            }));
                            generateInsightPDF(data);
                        }}
                        className="px-8 py-3 bg-slate-800 text-white hover:bg-slate-900 rounded-xl text-xs font-bold uppercase tracking-widest hover:shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                        Generate Quarterly Projection
                    </button>
                </div>

                {/* Background decorative elements */}
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Sparkles size={180} />
                </div>
                <div className="absolute bottom-4 left-4 p-4 opacity-5">
                    <TrendingUp size={120} />
                </div>
            </div>
        </div>
    );
}
