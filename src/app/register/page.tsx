"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import { registerUser } from "@/app/actions/auth";
import Link from "next/link";
import { Scissors, User as UserIcon, Mail, Lock, UserPlus, ArrowLeft, ChevronRight, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function RegisterContent() {
    const searchParams = useSearchParams();
    const initialRole = searchParams.get("role") === "tailor" ? "tailor" : "user";
    const [role, setRole] = useState(initialRole);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");
        const formData = new FormData(e.currentTarget);
        formData.append("role", role);

        try {
            const res = await registerUser(formData);
            if (res?.error) {
                setError(res.error);
                setLoading(false);
            } else if (res?.success) {
                router.push("/login");
            }
        } catch (err: any) {
            if (err.message === "NEXT_REDIRECT") return;
            setError("Registration failed. Please try again.");
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen relative flex items-center justify-center p-6 md:p-12 font-inter bg-ebony overflow-hidden">
            {/* --- Background --- */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-ebony/70 z-10 backdrop-blur-md" />
                <img 
                    src="/images/golden_flower.png" 
                    alt="Heritage Art" 
                    className="w-full h-full object-cover scale-110 opacity-30"
                />
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[140px]" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gold/3 rounded-full blur-[140px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.2, 1, 0.3, 1] }}
                className="relative z-20 w-full max-w-[560px]"
            >
                {/* Premium Registration Card */}
                <div className="glass-dark p-10 md:p-14 rounded-[3.5rem] border border-white/5 shadow-[0_64px_128px_-32px_rgba(0,0,0,0.8)] overflow-hidden relative">
                    {/* Interior highlights */}
                    <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
                    
                    <header className="mb-12">
                        <Link href="/" className="group inline-flex items-center gap-3 text-[10px] font-black tracking-[0.4em] uppercase text-white/40 hover:text-gold transition-all mb-10">
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            <span>Return Path</span>
                        </Link>
                        
                        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tighter font-serif italic">Join the Guild.</h1>
                        <p className="text-white/40 text-sm font-medium uppercase tracking-[0.2em]">Initialize your Artisan Identity.</p>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-10">
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-5 bg-red-500/10 border border-red-500/20 text-red-200 text-xs text-center rounded-2xl font-black uppercase tracking-widest"
                            >
                                {error}
                            </motion.div>
                        )}

                        <div className="flex gap-3 p-2 bg-white/5 rounded-2xl border border-white/5 shadow-inner">
                            <button
                                type="button"
                                onClick={() => setRole('user')}
                                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${role === 'user' ? 'bg-gold text-ebony shadow-xl' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
                            >
                                Enthusiast
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('tailor')}
                                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${role === 'tailor' ? 'bg-gold text-ebony shadow-xl' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
                            >
                                Master Tailor
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="group space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 ml-2 group-focus-within:text-gold transition-colors">Digital Identity</label>
                                <div className="relative">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-gold transition-colors z-30 pointer-events-none">
                                        <UserIcon size={20} />
                                    </div>
                                    <input required name="name" type="text" placeholder="Full Sovereign Name" className="w-full h-16 pl-16 pr-6 bg-white/5 text-white font-bold text-sm rounded-2xl border border-white/5 focus:border-gold focus:ring-4 focus:ring-gold/5 outline-none transition-all placeholder:text-white/10" />
                                </div>
                            </div>
                            
                            <div className="group space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 ml-2 group-focus-within:text-gold transition-colors">Encrypted Communication</label>
                                <div className="relative">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-gold transition-colors z-30 pointer-events-none">
                                        <Mail size={20} />
                                    </div>
                                    <input required name="email" type="email" placeholder="artisan@domain.com" className="w-full h-16 pl-16 pr-6 bg-white/5 text-white font-bold text-sm rounded-2xl border border-white/5 focus:border-gold focus:ring-4 focus:ring-gold/5 outline-none transition-all placeholder:text-white/10" />
                                </div>
                            </div>

                            <div className="group space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 ml-2 group-focus-within:text-gold transition-colors">Access Signature</label>
                                <div className="relative">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-gold transition-colors z-30 pointer-events-none">
                                        <Lock size={20} />
                                    </div>
                                    <input 
                                        required 
                                        name="password" 
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Min. 8 Primordials" 
                                        className="w-full h-16 pl-16 pr-14 bg-white/5 text-white font-bold text-sm rounded-2xl border border-white/5 focus:border-gold focus:ring-4 focus:ring-gold/5 outline-none transition-all placeholder:text-white/10" 
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6">
                            <button 
                                disabled={loading} 
                                type="submit" 
                                className="btn-premium w-full py-7 text-xl bg-gold text-ebony shadow-[0_25px_50px_rgba(212,175,55,0.3)]"
                            >
                                {loading ? (
                                    <div className="w-8 h-8 border-4 border-ebony/20 border-t-ebony rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>Initialize Registry</span>
                                        <UserPlus size={28} className="ml-4" />
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="pt-12 text-center border-t border-white/5">
                            <Link href="/login" className="text-white/40 text-sm hover:text-white transition-all flex items-center justify-center gap-2 group italic">
                                Already identified? <span className="text-gold font-black uppercase tracking-widest not-italic border-b border-gold/20 group-hover:border-gold ml-1">Begin Authentication</span>
                                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </form>
                </div>

                {/* Secure Badge */}
                <div className="flex items-center justify-center gap-6 mt-16 opacity-20">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16} className="text-white" />
                        <p className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Heritage Vault Security</p>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-white" />
                        <p className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Node 2026</p>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}

export default function Register() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-ebony flex flex-col items-center justify-center font-serif">
                <div className="w-16 h-16 border-4 border-gold/20 border-t-gold rounded-full animate-spin mb-8 shadow-inner" />
                <div className="text-gold text-2xl font-black uppercase tracking-[0.4em] animate-pulse">Summoning Artisan Registry...</div>
            </div>
        }>
            <RegisterContent />
        </Suspense>
    );
}
