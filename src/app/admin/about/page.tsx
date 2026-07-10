'use client';

import { motion } from 'framer-motion';
import { Users, Target, Rocket, GraduationCap, Building2, UserCircle2 } from 'lucide-react';

const team = [
    { name: 'Sineshana S J', role: 'Project Lead and UI/UX' },
    { name: 'Sanjith S', role: 'Developer' },
    { name: 'Shagin Dharshanth', role: 'Developer' },
    { name: 'Tharikasini M S', role: 'Data Analyst' }
];

export default function AboutPage() {
    return (
        <div className="space-y-16 pb-32">
            {/* Hero Section */}
            <section className="text-center space-y-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-[9px] font-mono font-bold uppercase tracking-widest shadow-sm"
                >
                    <Rocket className="w-3 h-3 text-slate-500" />
                    Powered by Urban Intelligence
                </motion.div>
                <h1 className="text-5xl font-black text-slate-800 tracking-tight uppercase font-outfit">
                    Our Vision & <span className="text-slate-600">Mission</span>
                </h1>
                <p className="text-slate-600 max-w-2xl mx-auto text-sm leading-relaxed font-semibold">
                    Powering the Future of Urban Intelligence. UrbanGuard AI is a demonstration of how modern technology
                    can safeguard the critical infrastructure that keeps our cities moving.
                </p>
            </section>

            {/* Team Collective */}
            <section className="glass-card p-12 rounded-[40px] border border-slate-200/60 bg-white/60 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-[0.015] group-hover:opacity-5 transition-opacity">
                    <Building2 className="w-64 h-64 text-slate-700" />
                </div>

                <div className="max-w-3xl space-y-6 relative z-10">
                    <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight font-outfit">
                        shyne <span className="text-slate-650">collective</span>
                    </h2>
                    <p className="text-slate-500 leading-relaxed italic text-lg font-bold font-mono">
                        "Project Architecture & Execution"
                    </p>
                    <p className="text-slate-600 leading-relaxed text-sm font-medium">
                        Formed at the intersection of innovation and urban resilience, <strong>shyne collective</strong> is a specialized collective from
                        <strong> Sri Krishna College of Technology</strong>, dedicated to engineering the next generation of smart city infrastructure.
                    </p>
                </div>

                {/* Team Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-16 relative z-10">
                    {team.map((member, i) => (
                        <motion.div
                            key={member.name}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-6 bg-slate-50 border border-slate-200/60 rounded-2xl hover:border-slate-400 hover:bg-slate-100/50 transition-all flex flex-col items-center text-center shadow-sm"
                        >
                            <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-250 flex items-center justify-center text-slate-600 mb-4 shadow-inner">
                                <UserCircle2 className="w-8 h-8" />
                            </div>
                            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-tight">{member.name}</h4>
                            <p className="text-[9px] text-slate-450 font-mono mt-2 uppercase tracking-widest font-bold">{member.role}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Academic Excellence & Values */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="glass-card p-10 rounded-3xl border border-slate-200/60 bg-white/60 shadow-sm space-y-6">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm">
                        <GraduationCap className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight font-outfit">Academic Excellence</h3>
                    <p className="text-slate-650 text-xs leading-relaxed font-semibold">
                        As students of the Information Technology department, we continuously explore modern tools and technologies
                        to create useful and user-friendly digital applications. This project is a part of our effort to gain
                        hands-on experience and contribute meaningful ideas through technology.
                    </p>
                    <p className="text-slate-650 text-xs leading-relaxed font-semibold">
                        We are passionate about learning new technologies and applying them to build practical solutions
                        that can help people in their daily lives. Through this project, we aim to demonstrate our skills in
                        web development, problem solving, and innovative thinking.
                    </p>
                </section>

                <section className="glass-card p-10 rounded-3xl border border-slate-200/60 bg-white/60 shadow-sm space-y-8">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-650 shadow-sm">
                        <Target className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight font-outfit">Our Core Values</h3>
                    <div className="space-y-6 font-mono font-bold">
                        <div className="flex gap-4">
                            <div className="w-1 h-12 bg-slate-700 rounded-full shrink-0" />
                            <div>
                                <h4 className="text-slate-750 font-black uppercase text-[10px] tracking-widest mb-1">Innovation First</h4>
                                <p className="text-slate-450 text-[9px] leading-relaxed italic">"Pushing the boundaries of what's possible with AI and real-time data."</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-1 h-12 bg-slate-500 rounded-full shrink-0" />
                            <div>
                                <h4 className="text-slate-750 font-black uppercase text-[10px] tracking-widest mb-1">Resilience Build</h4>
                                <p className="text-slate-450 text-[9px] leading-relaxed italic">"Building tools to protect and optimize the cities of tomorrow."</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-1 h-12 bg-slate-300 rounded-full shrink-0" />
                            <div>
                                <h4 className="text-slate-750 font-black uppercase text-[10px] tracking-widest mb-1">Institutional Pride</h4>
                                <p className="text-slate-450 text-[9px] leading-relaxed italic">"Proudly representing Sri Krishna College of Technology, Coimbatore."</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Footer Institution */}
            <footer className="text-center py-12 border-t border-slate-200">
                <p className="text-[9px] text-slate-450 font-mono tracking-[0.5em] uppercase font-bold">
                    Sri Krishna College of Technology, Coimbatore © 2026
                </p>
            </footer>
        </div>
    );
}
