'use client';

import { motion } from 'framer-motion';
import { Users, Target, Rocket, GraduationCap, Building2, UserCircle2, Code2 } from 'lucide-react';

const team = [
    { name: 'Sineshana S J', role: 'Project Lead and UI/UX' },
    { name: 'Sanjith S', role: 'Developer' },
    { name: 'Shagin Dharshanth', role: 'Developer' },
    { name: 'Tharikasini M S', role: 'Data Analyst' }
];

export default function AboutPage() {
    return (
        <div className="space-y-12 py-8 pb-20">
            {/* Hero Section */}
            <section className="text-center space-y-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600 text-[10px] font-mono font-bold uppercase tracking-widest"
                >
                    <Rocket className="w-3.5 h-3.5 text-slate-500" />
                    Powered by Urban Intelligence
                </motion.div>
                <h1 className="text-5xl font-black text-slate-800 tracking-tighter uppercase font-outfit">
                    Our Vision & <span className="text-slate-600">Mission</span>
                </h1>
                <p className="text-slate-600 max-w-2xl mx-auto text-sm leading-relaxed font-semibold">
                    Powering the Future of Urban Intelligence. UrbanGuard AI is a demonstration of how modern technology
                    can safeguard the critical infrastructure that keeps our cities moving.
                </p>
            </section>

            {/* Team Collective */}
            <section className="glass-card p-10 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-[0.015] group-hover:opacity-[0.03] transition-opacity">
                    <Building2 className="w-64 h-64 text-slate-800" />
                </div>

                <div className="max-w-3xl space-y-6 relative z-10">
                    <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight font-outfit">
                        shyne <span className="text-slate-650">Collective</span>
                    </h2>
                    <p className="text-slate-450 uppercase tracking-widest font-bold font-mono mt-0.5 text-sm">
                        Project Architecture & Execution
                    </p>
                    <p className="text-slate-600 leading-relaxed font-medium text-sm">
                        Formed at the intersection of innovation and urban resilience, <strong className="text-slate-800">shyne collective</strong> is a specialized collective from
                        <strong className="text-slate-800"> Sri Krishna College of Technology</strong>, dedicated to engineering the next generation of smart city infrastructure.
                    </p>
                </div>

                {/* Team Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-12 relative z-10">
                    {team.map((member, i) => (
                        <motion.div
                            key={member.name}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-5 bg-slate-50 border border-slate-200 rounded-[1.8rem] text-center group hover:border-slate-400 hover:bg-slate-100/50 transition-all shadow-sm flex flex-col items-center justify-between"
                        >
                            <div className="w-11 h-11 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform shadow-sm">
                                <Code2 className="w-5 h-5 text-slate-650" />
                            </div>
                            <div>
                                <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight mb-1">{member.name}</h4>
                                <p className="text-[8.5px] font-black text-slate-450 uppercase tracking-widest font-mono">{member.role}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Academic Excellence & Values */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="glass-card p-10 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] space-y-6">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
                        <GraduationCap className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight font-outfit">Academic Excellence</h3>
                    <p className="text-slate-550 text-xs leading-relaxed font-medium">
                        As students of the Information Technology department, we continuously explore modern tools and technologies
                        to create useful and user-friendly digital applications. This project is a part of our effort to gain
                        hands-on experience and contribute meaningful ideas through technology.
                    </p>
                    <p className="text-slate-550 text-xs leading-relaxed font-medium">
                        We are passionate about learning new technologies and applying them to build practical solutions
                        that can help people in their daily lives. Through this project, we aim to demonstrate our skills in
                        web development, problem solving, and innovative thinking.
                    </p>
                </section>

                <section className="glass-card p-10 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] space-y-8">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
                        <Target className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight font-outfit">Our Core Values</h3>
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="w-1 h-12 bg-slate-300 rounded-full shrink-0" />
                            <div>
                                <h4 className="text-slate-800 font-bold uppercase text-xs tracking-widest mb-1">Innovation First</h4>
                                <p className="text-slate-550 text-[10px] leading-relaxed font-bold font-mono">Pushing the boundaries of what's possible with AI and real-time data.</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-1 h-12 bg-slate-400 rounded-full shrink-0" />
                            <div>
                                <h4 className="text-slate-800 font-bold uppercase text-xs tracking-widest mb-1">Urban Resilience</h4>
                                <p className="text-slate-550 text-[10px] leading-relaxed font-bold font-mono">Building tools to protect and optimize the cities of tomorrow.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Footer Institution */}
            <footer className="text-center py-8 border-t border-slate-200/60">
                <p className="text-[10px] text-slate-450 font-mono tracking-[0.5em] uppercase font-bold">
                    Sri Krishna College of Technology, Coimbatore © 2026
                </p>
            </footer>
        </div>
    );
}
