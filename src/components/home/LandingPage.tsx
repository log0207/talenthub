"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Play, Shield, Users, Zap } from "lucide-react";
import { LogoutButton } from "@/components/LogoutButton";

interface LandingPageProps {
    isLoggedIn: boolean;
    userRole?: string;
    userName?: string;
}

export function LandingPage({ isLoggedIn, userRole, userName }: LandingPageProps) {
    const dashboardUrl =
        userRole === "admin" || userRole === "system"
            ? "/dashboard/admin"
            : userRole === "recruiter"
                ? "/dashboard/recruiter"
                : "/dashboard/seeker";

    return (
        <div className="min-h-screen bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg group-hover:scale-105 transition-transform">
                            T
                        </div>
                        <span className="text-xl font-bold text-slate-900 tracking-tight">
                            TalentHub
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <NavLink href="#features">Features</NavLink>
                        <NavLink href="#how-it-works">How it works</NavLink>
                        <NavLink href="/pricing">Pricing</NavLink>
                    </div>

                    <div className="flex items-center gap-3">
                        {isLoggedIn ? (
                            <>
                                <span className="hidden sm:inline-block text-sm font-medium text-slate-600">
                                    Hi, {userName?.split(" ")[0]}
                                </span>
                                <Link
                                    href={dashboardUrl}
                                    className="px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/20 transition-all active:scale-95"
                                >
                                    Dashboard
                                </Link>
                                <div className="hidden sm:block">
                                    <LogoutButton />
                                </div>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/auth/login"
                                    className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href="/auth/register"
                                    className="px-5 py-2.5 rounded-full bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 transition-all active:scale-95"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-6 overflow-hidden">
                {/* Abstract Background Blobs */}
                {/* Enhanced Abstract Background Blobs */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl -z-10 pointer-events-none overflow-hidden">
                    <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-400/30 rounded-full blur-[120px] mix-blend-multiply animate-blob" />
                    <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-400/30 rounded-full blur-[120px] mix-blend-multiply animate-blob animation-delay-2000" />
                    <div className="absolute top-[20%] left-[20%] w-[600px] h-[600px] bg-pink-400/30 rounded-full blur-[120px] mix-blend-multiply animate-blob animation-delay-4000" />
                    <div className="absolute bottom-[-10%] left-[30%] w-[500px] h-[500px] bg-blue-400/30 rounded-full blur-[120px] mix-blend-multiply animate-blob animation-delay-3000" />
                </div>

                <div className="max-w-5xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-slate-600 text-sm font-medium mb-8 hover:border-indigo-200 hover:text-indigo-600 transition-colors cursor-default">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                            </span>
                            Validating the Future of Work
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-6xl md:text-8xl font-bold text-slate-900 tracking-tight leading-[1.0] mb-8"
                    >
                        Hiring made <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 animate-gradient">human</span> again.
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed"
                    >
                        TalentHub bridges the gap between top talent and world-class agencies.
                        Automated screening, video interviews, and reliable placements.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        {!isLoggedIn ? (
                            <>
                                <Link
                                    href="/auth/register"
                                    className="h-14 px-8 rounded-full bg-slate-900 text-white font-semibold text-lg flex items-center gap-2 hover:bg-slate-800 hover:scale-105 transition-all shadow-xl shadow-slate-900/10"
                                >
                                    Start Hiring Free <ArrowRight className="w-5 h-5" />
                                </Link>
                                <Link
                                    href="/demo"
                                    className="h-14 px-8 rounded-full bg-white text-slate-700 border border-slate-200 font-semibold text-lg flex items-center gap-2 hover:bg-slate-50 hover:border-slate-300 transition-all"
                                >
                                    <Play className="w-4 h-4 fill-current" /> Watch Demo
                                </Link>
                            </>
                        ) : (
                            <Link
                                href={dashboardUrl}
                                className="h-14 px-8 rounded-full bg-indigo-600 text-white font-semibold text-lg flex items-center gap-2 hover:bg-indigo-700 hover:scale-105 transition-all shadow-xl shadow-indigo-600/20"
                            >
                                Go to Dashboard <ArrowRight className="w-5 h-5" />
                            </Link>
                        )}
                    </motion.div>

                    {/* Social Proof */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 1 }}
                        className="mt-16 pt-8 border-t border-slate-200/60"
                    >
                        <p className="text-sm font-semibold text-slate-500 mb-6 uppercase tracking-wider">Trusted by innovative teams</p>
                        <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                            {/* Placeholders for logos */}
                            <div className="text-xl font-bold font-serif text-slate-800">Acme Corp</div>
                            <div className="text-xl font-bold text-slate-800">GlobalTech</div>
                            <div className="text-xl font-bold italic text-slate-800">Nebula</div>
                            <div className="text-xl font-bold font-mono text-slate-800">CodeStream</div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Bento Grid Features */}
            <section id="features" className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-4xl font-bold text-slate-900 mb-4">Everything needed to recruit top talent</h2>
                        <p className="text-lg text-slate-600">
                            Stop juggling spreadsheets and emails. TalentHub unifies your entire recruitment workflow into one beautiful OS.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[300px]">
                        {/* Card 1: Large */}
                        <BentoCard
                            className="md:col-span-2 bg-gradient-to-br from-indigo-50 to-white"
                            title="AI-Powered Verification"
                            description="Automatically verify candidate skills and history with our specialized AI agents."
                            icon={<Shield className="w-8 h-8 text-indigo-600" />}
                            delay={0.1}
                        />

                        {/* Card 2: Tall */}
                        <BentoCard
                            className="md:row-span-2 bg-slate-900 text-white overflow-hidden relative group"
                            title="Video Interviews"
                            description="Built-in high definition video conferencing. Record, transcribe, and analyze interviews."
                            icon={<div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm group-hover:bg-white/20 transition-colors"><Zap className="w-5 h-5 text-yellow-400" /></div>}
                            delay={0.2}
                        >
                            <div className="absolute bottom-0 right-0 w-32 h-32 bg-indigo-500 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity" />
                        </BentoCard>

                        {/* Card 3: Standard */}
                        <BentoCard
                            className="bg-white border border-slate-100 shadow-sm hover:shadow-md"
                            title="Team Collaboration"
                            description="Rate candidates together. Private notes and real-time syncing."
                            icon={<Users className="w-8 h-8 text-pink-500" />}
                            delay={0.3}
                        />

                        {/* Card 4: Standard */}
                        <BentoCard
                            className="bg-gradient-to-tl from-purple-50 to-white"
                            title="Instant Scheduling"
                            description="Share your calendar link and let candidates book slots."
                            icon={<CheckCircle className="w-8 h-8 text-purple-600" />}
                            delay={0.4}
                        />

                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 px-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-slate-900 -z-20" />
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/30 rounded-full blur-[120px] -z-10" />

                <div className="max-w-4xl mx-auto text-center text-white">
                    <h2 className="text-4xl md:text-5xl font-bold mb-8">Ready to modernize your hiring?</h2>
                    <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                        Join thousands of agencies and recruiters who have switched to TalentHub.
                        No credit card required for the 14-day trial.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/auth/register" className="h-14 px-8 rounded-full bg-white text-slate-900 font-bold text-lg flex items-center gap-2 hover:bg-indigo-50 transition-colors">
                            Get Started Now
                        </Link>
                        <Link href="/contact" className="h-14 px-8 rounded-full bg-transparent border border-slate-700 text-white font-medium text-lg flex items-center gap-2 hover:bg-slate-800 transition-colors">
                            Talk to Sales
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 bg-slate-50 border-t border-slate-200">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded bg-indigo-600" />
                        <span className="font-bold text-slate-900">TalentHub</span>
                    </div>
                    <div className="flex gap-8 text-sm text-slate-600 font-medium">
                        <Link href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</Link>
                        <Link href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</Link>
                        <Link href="#" className="hover:text-indigo-600 transition-colors">Twitter</Link>
                    </div>
                    <span className="text-sm text-slate-400">© 2026 TalentHub Inc.</span>
                </div>
            </footer>
        </div>
    );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors relative group"
        >
            {children}
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all group-hover:w-full" />
        </Link>
    );
}

function BentoCard({ className, title, description, icon, delay, children }: { className?: string, title: string, description: string, icon: React.ReactNode, delay: number, children?: React.ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: delay, duration: 0.5 }}
            className={`rounded-3xl p-8 flex flex-col justify-between hover:scale-[1.02] transition-transform duration-300 ${className}`}
        >
            <div className="relative z-10">
                <div className="mb-6">{icon}</div>
                <h3 className="text-2xl font-bold mb-2">{title}</h3>
                <p className="text-sm opacity-80 leading-relaxed">{description}</p>
            </div>
            {children}
        </motion.div>
    )
}
