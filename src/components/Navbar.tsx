"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Scissors, User, Menu, X, ShoppingBag, PenSquare, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/context/CartContext";

export default function Navbar({ session }: { session: any }) {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();
    const { cartCount } = useCart();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 40);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const toggleMenu = () => setIsOpen(!isOpen);

    const navLinks = [
        { name: "Shop", href: "/shop", icon: ShoppingBag },
        { name: "Explore", href: "/explore", icon: Scissors },
        { name: "Portfolios", href: "/ideas", icon: PenSquare },
    ];

    return (
        <nav 
            className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ease-in-out ${
                scrolled 
                ? "py-3 glass-dark border-b border-gold/10" 
                : "py-6 bg-transparent"
            }`}
        >
            <div className="container flex items-center justify-between">
                {/* Logo Area */}
                <Link href="/" className="flex items-center gap-3 group relative z-10">
                    <div className="bg-gold p-2.5 rounded-2xl text-ebony shadow-[0_0_20px_rgba(212,175,55,0.3)] group-hover:rotate-[15deg] transition-all duration-500">
                        <Scissors size={22} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col">
                        <span className={`font-serif text-2xl font-bold tracking-tight leading-none ${scrolled || isOpen ? "text-white" : "text-white"}`}>
                            Sui Dhaga
                        </span>
                        <span className={`text-[10px] font-bold uppercase tracking-[0.3em] ${scrolled || isOpen ? "text-gold" : "text-gold/80"}`}>
                            Heritage Artisan
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-8">
                    <ul className="flex items-center gap-8">
                        {navLinks.map((link) => (
                            <li key={link.name}>
                                <Link
                                    href={link.href}
                                    className={`relative text-xs font-bold uppercase tracking-widest transition-all duration-300 py-2 group ${
                                        pathname === link.href ? "text-gold" : "text-white/70 hover:text-white"
                                    }`}
                                >
                                    {link.name}
                                    <span className={`absolute -bottom-1 left-0 h-0.5 bg-gold transition-all duration-300 ${
                                        pathname === link.href ? "w-full" : "w-0 group-hover:w-full"
                                    }`} />
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="h-6 w-px bg-white/10 mx-2" />

                    <div className="flex items-center gap-6">
                        {/* Cart Toggle */}
                        <Link href="/shop" className="relative p-2 text-white/70 hover:text-gold transition-colors duration-300">
                            <ShoppingBag size={22} strokeWidth={2} />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-gold text-ebony text-[10px] font-black min-w-[20px] h-[20px] rounded-full flex items-center justify-center shadow-lg border-2 border-ebony">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {/* Auth / Dashboard */}
                        {session ? (
                            <Link 
                                href={session.user.role === 'admin' ? '/dashboard/admin' : session.user.role === 'tailor' ? '/dashboard/tailor' : '/dashboard/user'} 
                                className="flex items-center gap-2 bg-white text-ebony px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-widest hover:bg-gold transition-all duration-300 shadow-xl active:scale-95"
                            >
                                <User size={16} />
                                <span>Dashboard</span>
                            </Link>
                        ) : (
                            <div className="flex items-center gap-6">
                                <Link href="/login" className="text-xs font-black uppercase tracking-widest text-white hover:text-gold transition-colors">SignIn</Link>
                                <Link href="/register" className="bg-gold text-ebony px-8 py-3 rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl active:scale-95">Join Us</Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Controls */}
                <div className="flex items-center gap-4 lg:hidden relative z-10">
                    <Link href="/shop" className="relative p-2 text-white">
                        <ShoppingBag size={24} />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-gold text-ebony text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-lg">
                                {cartCount}
                            </span>
                        )}
                    </Link>
                    <button 
                        onClick={toggleMenu} 
                        className="p-2 text-white hover:text-gold transition-colors"
                        aria-label="Toggle Menu"
                    >
                        {isOpen ? <X size={32} /> : <Menu size={32} />}
                    </button>
                </div>
            </div>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: "100%" }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="lg:hidden fixed inset-0 z-40 flex flex-col glass-dark p-8 pt-32"
                    >
                        <div className="flex flex-col gap-6">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={toggleMenu}
                                    className={`flex items-center justify-between p-6 rounded-3xl border ${
                                        pathname === link.href 
                                        ? "bg-gold text-ebony border-gold" 
                                        : "bg-white/5 text-white border-white/10"
                                    }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <link.icon size={24} />
                                        <span className="text-xl font-bold font-serif">{link.name}</span>
                                    </div>
                                    <ChevronRight size={20} />
                                </Link>
                            ))}
                            
                            <hr className="my-4 border-white/5" />
                            
                            {session ? (
                                <Link 
                                    href="/dashboard" 
                                    onClick={toggleMenu}
                                    className="flex items-center justify-center gap-3 bg-gold p-6 rounded-3xl font-black text-ebony uppercase tracking-widest"
                                >
                                    <User size={24} />
                                    Access Dashboard
                                </Link>
                            ) : (
                                <div className="grid grid-cols-1 gap-4">
                                    <Link 
                                        href="/register" 
                                        onClick={toggleMenu}
                                        className="bg-gold p-6 rounded-3xl font-black text-ebony uppercase tracking-widest text-center"
                                    >
                                        Create Identity
                                    </Link>
                                    <Link 
                                        href="/login" 
                                        onClick={toggleMenu}
                                        className="bg-white/10 p-6 rounded-3xl font-black text-white uppercase tracking-widest text-center border border-white/10"
                                    >
                                        Log In
                                    </Link>
                                </div>
                            )}
                        </div>
                        
                        <div className="mt-auto pb-10 text-center opacity-30">
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Heritage Protocols v2026</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
