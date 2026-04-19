"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, LogIn, ArrowLeft, ChevronRight, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                setError("Invalid email or password.");
                setLoading(false);
            } else {
                window.location.href = "/";
            }
        } catch (err: any) {
            setError("Service unavailable. Please try again later.");
            setLoading(false);
        }
    }

    return (
        <main className="relative min-h-screen w-full flex items-center justify-center bg-ebony font-sans p-6 overflow-hidden">
            {/* --- Background Visuals --- */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-ebony/60 z-10 backdrop-blur-md" />
                <img
                    src="/images/golden_flower.png"
                    alt="Heritage Background"
                    className="w-full h-full object-cover opacity-30 scale-110"
                />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[120px]" />
            </div>

            {/* --- Login Card --- */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.2, 1, 0.3, 1] }}
                className="relative z-20 w-full max-w-[480px]"
            >
                <div className="glass-dark shadow-[0_64px_128px_-32px_rgba(0,0,0,0.6)] border border-white/5 rounded-[3rem] p-10 md:p-14 overflow-hidden relative">
                    {/* Interior Glow */}
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-gold/10 rounded-full blur-3xl" />
                    
                    <header className="mb-12 text-center">
                        <Link href="/" className="group inline-flex items-center gap-3 text-[10px] font-black tracking-[0.4em] uppercase text-white/40 hover:text-gold transition-all mb-10">
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            <span>Return Home</span>
                        </Link>
                        
                        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text tracking-tighter mb-4 font-serif italic">Sui Dhaga.</h1>
                        <p className="text-white/40 text-sm font-medium uppercase tracking-widest">Verify Guild Credentials</p>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="p-5 bg-red-500/10 border border-red-500/20 text-red-200 text-xs text-center rounded-2xl font-black uppercase tracking-widest"
                                >
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-6">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 ml-2">Identity Path</label>
                                <div className="relative group">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-gold transition-colors z-30 pointer-events-none">
                                        <Mail size={20} />
                                    </div>
                                    <input
                                        required
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="artisan@suidhaga.com"
                                        className="w-full h-16 pl-16 pr-6 bg-white/5 text-white font-bold text-sm rounded-2xl border border-white/5 focus:border-gold focus:ring-4 focus:ring-gold/5 outline-none transition-all placeholder:text-white/10"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center ml-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Digital Seal</label>
                                </div>
                                <div className="relative group">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-gold transition-colors z-30 pointer-events-none">
                                        <Lock size={20} />
                                    </div>
                                    <input
                                        required
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full h-16 pl-16 pr-14 bg-white/5 text-white font-bold text-sm rounded-2xl border border-white/5 focus:border-gold focus:ring-4 focus:ring-gold/5 outline-none transition-all placeholder:text-white/10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-5 top-1/2 -translate-y-1/2 p-2 text-white/20 hover:text-white transition-colors z-30"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6">
                            <button
                                disabled={loading}
                                type="submit"
                                className="btn-premium w-full py-6 text-lg bg-gold text-ebony shadow-[0_20px_40px_rgba(212,175,55,0.3)]"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-4 border-ebony/20 border-t-ebony rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>Authorize Session</span>
                                        <LogIn size={22} className="ml-3" />
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="pt-10 text-center border-t border-white/5 mt-6">
                            <Link href="/register" className="text-white/40 text-xs hover:text-white transition-all flex items-center justify-center gap-2 group italic font-medium">
                                New to the guild? <span className="text-gold font-black uppercase tracking-widest not-italic border-b border-gold/20 group-hover:border-gold ml-1">Create Identity</span>
                                <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </form>
                </div>

                {/* Footer Attribution */}
                <div className="flex items-center justify-center gap-6 mt-12 opacity-20">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={14} className="text-white" />
                        <p className="text-[9px] font-black text-white uppercase tracking-[0.4em]">Heritage Protocols</p>
                    </div>
                    <div className="w-1 h-1 rounded-full bg-white" />
                    <div className="flex items-center gap-2">
                        <Sparkles size={14} className="text-white" />
                        <p className="text-[9px] font-black text-white uppercase tracking-[0.4em]">Node 2026</p>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}