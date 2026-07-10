'use client'

import { motion } from 'framer-motion';
import { Users, GraduationCap, Code2, Rocket, Heart, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

const TEAM_MEMBERS = [
    "Sineshana S J",
    "Sanjith S",
    "Shagin Dharshanth",
    "Tharikasini M S"
];

export default function AboutPage() {
    return (
        <div className="space-y-12 py-8 pb-20">
            <header className="relative">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-3xl"
                >
                    <div className="flex items-center gap-3 text-slate-500 mb-4 font-black uppercase text-xs tracking-widest font-mono">
                        <Globe className="w-4 h-4 text-slate-400" />
                        Our Vision & Mission
                    </div>
                    <h2 className="text-5xl font-black text-slate-800 tracking-tight mb-6 leading-tight font-outfit uppercase">
                        Powering the Future of <span className="text-slate-650">Urban Intelligence.</span>
                    </h2>
                    <p className="text-lg text-slate-600 leading-relaxed font-semibold">
                        UrbanGuard AI is a demonstration of how modern technology can safeguard the critical infrastructure that keeps our cities moving.
                    </p>
                </motion.div>
            </header>

            <div className="grid grid-cols-12 gap-8">
                {/* Team Section */}
                <motion.div
                    className="col-span-12 lg:col-span-7 space-y-8"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="glass-card p-10 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem]">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 bg-slate-100 rounded-2xl border border-slate-200">
                                <Users className="w-8 h-8 text-slate-650" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight font-outfit">shyne <span className="text-slate-650">collective</span></h3>
                                <p className="text-sm text-slate-450 uppercase tracking-widest font-bold font-mono mt-0.5">Project Architecture & Execution</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <p className="text-md text-slate-600 leading-relaxed font-medium">
                                Formed at the intersection of innovation and urban resilience, <span className="text-slate-850 font-black">shyne collective</span> is a specialized collective from <span className="text-slate-850 font-black">Sri Krishna College of Technology</span>, dedicated to engineering the next generation of smart city infrastructure.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6">
                                {[
                                    { name: "Sineshana S J", role: "Project Lead and UI/UX" },
                                    { name: "Sanjith S", role: "Developer" },
                                    { name: "Shagin Dharshanth", role: "Developer" },
                                    { name: "Tharikasini M S", role: "Data Analyst" }
                                ].map((member, i) => (
                                    <div key={i} className="p-5 bg-slate-50 border border-slate-200 rounded-[1.8rem] text-center group hover:border-slate-400 hover:bg-slate-100/50 transition-all shadow-sm">
                                        <div className="w-11 h-11 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-3.5 group-hover:scale-105 transition-transform shadow-sm">
                                            <Code2 className="w-5 h-5 text-slate-650" />
                                        </div>
                                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight mb-1">{member.name}</h4>
                                        <p className="text-[8.5px] font-black text-slate-450 uppercase tracking-widest font-mono">{member.role}</p>
                                    </div>
                                ))}
                            </div>

                            <p className="text-slate-550 leading-relaxed font-medium text-xs">
                                We are passionate about learning new technologies and applying them to build practical solutions that can help people in their daily lives. Through this project, we aim to demonstrate our skills in web development, problem solving, and innovative thinking.
                            </p>
                        </div>
                    </div>

                    <div className="glass-card p-10 space-y-6 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem]">
                        <div className="flex items-center gap-4 mb-4">
                            <GraduationCap className="w-6 h-6 text-slate-650" />
                            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest font-mono">Academic Excellence</h4>
                        </div>
                        <p className="text-xs text-slate-550 leading-relaxed font-medium italic">
                            As students of the Information Technology department, we continuously explore modern tools and technologies to create useful and user-friendly digital applications. This project is a part of our effort to gain hands-on experience and contribute meaningful ideas through technology.
                        </p>
                    </div>
                </motion.div>

                {/* Values Section */}
                <motion.div
                    className="col-span-12 lg:col-span-5 space-y-6"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <div className="glass-card p-8 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] space-y-8">
                        <div className="space-y-4">
                            <div className="p-3 bg-red-50 border border-red-100 w-fit rounded-2xl shadow-sm">
                                <Heart className="w-6 h-6 text-red-500" />
                            </div>
                            <h4 className="text-xl font-black text-slate-800 uppercase tracking-tight font-outfit">Our Core Values</h4>
                            <p className="text-xs text-slate-550 leading-relaxed font-medium">
                                We believe that creativity, teamwork, and dedication are the key factors in building impactful solutions, and this project reflects our collaborative learning journey.
                            </p>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-slate-200/60">
                            <div className="flex gap-4">
                                <div className="mt-1 p-2 bg-emerald-50 border border-emerald-100 rounded-xl h-fit shadow-sm">
                                    <Rocket className="w-4 h-4 text-emerald-600" />
                                </div>
                                <div>
                                    <h5 className="text-xs font-bold text-slate-800 mb-1 uppercase tracking-tight">Innovation First</h5>
                                    <p className="text-[10px] text-slate-400 font-bold font-mono">Pushing the boundaries of what's possible with AI and real-time data.</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="mt-1 p-2 bg-slate-50 border border-slate-200 rounded-xl h-fit shadow-sm">
                                    <Globe className="w-4 h-4 text-slate-650" />
                                </div>
                                <div>
                                    <h5 className="text-xs font-bold text-slate-800 mb-1 uppercase tracking-tight">Urban Resilience</h5>
                                    <p className="text-[10px] text-slate-400 font-bold font-mono">Building tools to protect and optimize the cities of tomorrow.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 border border-slate-200/60 bg-white/60 shadow-sm rounded-[2.2rem] relative overflow-hidden group">
                        <div className="absolute -right-4 -bottom-4 opacity-[0.015] group-hover:scale-105 transition-transform duration-750">
                            <GraduationCap size={120} />
                        </div>
                        <h4 className="text-[8.5px] font-black text-slate-450 uppercase tracking-[0.2em] mb-2 font-mono">Institution</h4>
                        <p className="text-md font-bold text-slate-800 leading-tight uppercase font-outfit">
                            Sri Krishna College of Technology, Coimbatore
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
