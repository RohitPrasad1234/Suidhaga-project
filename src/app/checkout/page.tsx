"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ShoppingBag, CreditCard, Trash2, Truck, ShieldCheck, Sparkles, MoveRight } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function CheckoutPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const { cart, cartTotal, removeFromCart, clearCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [error, setError] = useState('');

    if (!session) {
        return (
            <div className="min-h-screen bg-ebony flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gold/5 rounded-full blur-[120px]" />
                </div>
                <div className="relative z-10 max-w-xl space-y-10">
                    <div className="w-24 h-24 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-gold/20">
                      <ShieldCheck size={48} className="text-gold" />
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold text-white font-serif tracking-tighter">Identity Required.</h1>
                    <p className="text-white/40 text-xl font-medium leading-relaxed italic max-w-md mx-auto">
                        The artisan journey requires your digital signature. Please authenticate to finalize your selection.
                    </p>
                    <Link href="/login" className="btn-premium w-full py-6 text-xl shadow-[0_20px_40px_rgba(212,175,55,0.2)] flex items-center justify-center gap-4 bg-gold text-ebony">
                        <span>Authenticate Now</span>
                        <MoveRight size={24} />
                    </Link>
                </div>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <main className="min-h-screen bg-texture pb-20 pt-32 selection:bg-gold selection:text-ebony">
                <Navbar session={session} />
                <div className="container flex flex-col items-center justify-center py-40 text-center">
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-40 h-40 bg-gold/5 rounded-full flex items-center justify-center mb-10 border border-gold/10 shadow-inner"
                    >
                        <ShoppingBag size={64} className="text-gold/20" />
                    </motion.div>
                    <h2 className="text-5xl md:text-7xl font-bold text-ebony mb-8 font-serif tracking-tighter">Your Wardrobe is Idle.</h2>
                    <p className="text-muted-foreground text-xl font-medium italic mb-12 max-w-lg mx-auto">
                        You haven&apos;t curated any custom creations yet. Visit the global marketplace to begin your heritage collection.
                    </p>
                    <Link href="/shop" className="btn-premium px-12 py-6 text-xl flex items-center gap-4 shadow-xl">
                        <span>Return to Marketplace</span>
                        <MoveRight size={24} />
                    </Link>
                </div>
            </main>
        );
    }

    const handleCheckout = async () => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        image: item.image,
                        category: item.category,
                    })),
                    customer_name: customerName || session.user?.name || '',
                    customer_phone: customerPhone,
                    delivery_address: deliveryAddress,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Checkout failed');
            }

            if (data.url) {
                window.location.href = data.url;
            } else {
                throw new Error('No checkout URL received');
            }
        } catch (err: any) {
            console.error('Checkout error:', err);
            setError(err.message || 'Something went wrong. Please try again.');
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-texture pb-24 selection:bg-gold selection:text-ebony">
            <Navbar session={session} />
            
            <div className="container pt-32 lg:pt-48">
                <div className="flex flex-col xl:flex-row items-start gap-20">
                    <div className="flex-1 w-full space-y-16">
                        <header>
                            <Link href="/shop" className="group inline-flex items-center gap-3 text-[10px] font-black tracking-[0.4em] uppercase text-gold hover:text-ebony transition-all mb-10">
                                <ArrowLeft size={16} className="group-hover:-translate-x-2 transition-transform" /> 
                                <span>Continue Curating</span>
                            </Link>
                            <motion.div 
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="space-y-4"
                            >
                                <h1 className="text-6xl md:text-8xl font-bold text-ebony leading-none tracking-tighter">Order Processing.</h1>
                                <p className="text-xl text-muted-foreground font-medium italic">Review your artisan selections before final encryption.</p>
                            </motion.div>
                        </header>

                        {error && (
                            <motion.div 
                               initial={{ opacity: 0, scale: 0.95 }}
                               animate={{ opacity: 1, scale: 1 }}
                               className="p-6 bg-red-500/10 border border-red-500/20 text-red-600 font-bold rounded-3xl flex items-center gap-4"
                            >
                                <div className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center flex-shrink-0">!</div>
                                {error}
                            </motion.div>
                        )}

                        {/* Order Items List */}
                        <div className="space-y-10">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gold flex items-center gap-4">
                                <ShoppingBag size={18} /> THE SELECTION
                            </h3>
                            <div className="space-y-6">
                                {cart.map((item) => (
                                    <div key={item.id} className="card-artisan p-6 flex flex-col sm:flex-row gap-10 group bg-white/50 backdrop-blur-md">
                                        <div className="w-full sm:w-40 aspect-square relative rounded-3xl overflow-hidden shadow-2xl flex-shrink-0">
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s]" />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-center py-2">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <span className="text-[10px] font-black tracking-[0.3em] uppercase text-gold mb-2 block">{item.category}</span>
                                                    <h3 className="text-3xl font-bold font-serif text-ebony leading-none">{item.name}</h3>
                                                </div>
                                                <button 
                                                  onClick={() => removeFromCart(item.id)} 
                                                  className="w-12 h-12 flex items-center justify-center rounded-2xl bg-black/5 text-muted-foreground hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                >
                                                    <Trash2 size={24} />
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                                <span className="bg-black/5 px-4 py-2 rounded-lg">Quantity: {item.quantity}</span>
                                                <span className="text-lg font-black text-ebony tracking-tighter">₹{item.price.toLocaleString()} unit</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Delivery Information */}
                        <div className="space-y-12">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gold flex items-center gap-4">
                                <Truck size={18} /> DELIVERY LOGISTICS
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground px-1">Artisan Full Name</label>
                                    <input
                                        type="text"
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        defaultValue={session.user?.name || ""}
                                        placeholder="Identification"
                                        className="w-full px-8 py-5 bg-white border border-black/5 rounded-[2rem] shadow-xl focus:border-gold outline-none transition-all font-bold text-sm"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground px-1">Contact Protocol</label>
                                    <input
                                        type="tel"
                                        value={customerPhone}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                        placeholder="+91 00000 00000"
                                        className="w-full px-8 py-5 bg-white border border-black/5 rounded-[2rem] shadow-xl focus:border-gold outline-none transition-all font-bold text-sm"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground px-1">Atelier Address</label>
                                    <textarea
                                        rows={4}
                                        value={deliveryAddress}
                                        onChange={(e) => setDeliveryAddress(e.target.value)}
                                        placeholder="Full geographic coordinates for delivery..."
                                        className="w-full px-8 py-6 bg-white border border-black/5 rounded-[2.5rem] shadow-xl focus:border-gold outline-none transition-all font-bold text-sm resize-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Summary Sidebar */}
                    <aside className="w-full xl:w-[480px] sticky top-40">
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="glass-dark p-12 rounded-[3.5rem] shadow-[0_64px_128px_-32px_rgba(0,0,0,0.4)] border border-white/5 space-y-12 backdrop-blur-3xl overflow-hidden relative"
                        >
                            {/* Decorative Glow */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-[100px] -z-10" />

                            <div className="space-y-1">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gold">THE TRANSCRIPT</h3>
                                <h2 className="text-4xl font-bold font-serif text-white tracking-tighter">Billing Ledger</h2>
                            </div>
                            
                            <div className="space-y-8">
                                <div className="flex justify-between items-center group">
                                    <span className="text-white/40 text-[10px] font-black uppercase tracking-widest group-hover:text-gold transition-colors">Artisan Base Fee</span>
                                    <span className="font-bold text-white tracking-tighter text-xl">₹{cartTotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center group">
                                    <span className="text-white/40 text-[10px] font-black uppercase tracking-widest group-hover:text-gold transition-colors">Express Courier</span>
                                    <span className="font-bold text-white tracking-tighter text-xl">₹250</span>
                                </div>
                                <div className="flex justify-between items-center group">
                                    <span className="text-white/40 text-[10px] font-black uppercase tracking-widest group-hover:text-gold transition-colors">Heritage Premium</span>
                                    <span className="font-bold text-white tracking-tighter text-xl">₹150</span>
                                </div>
                                <div className="h-px bg-white/5 mx-[-48px]" />
                                <div className="flex justify-between items-end pt-4">
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gold">Commitment Total</span>
                                        <p className="text-white/30 text-[8px] font-bold uppercase tracking-widest italic">All Protocols Included</p>
                                    </div>
                                    <span className="text-6xl font-black text-white font-serif tracking-tighter">₹{(cartTotal + 400).toLocaleString()}</span>
                                </div>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={loading}
                                className="btn-premium w-full py-7 text-xl shadow-[0_20px_40px_rgba(212,175,55,0.3)] flex items-center justify-center gap-6 bg-gold text-ebony"
                            >
                                {loading ? (
                                    <div className="w-8 h-8 border-4 border-ebony/20 border-t-ebony rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>Authorize with Stripe</span>
                                        <CreditCard size={28} />
                                    </>
                                )}
                            </button>

                            <div className="flex flex-col items-center gap-6 pt-4">
                                <div className="flex items-center gap-3 opacity-30 group cursor-help transition-opacity hover:opacity-100">
                                   <ShieldCheck size={18} className="text-gold" />
                                   <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white">End-to-End Encryption Enabled</p>
                                </div>
                                <div className="flex gap-4 opacity-10">
                                    <Sparkles size={16} className="text-white" />
                                    <div className="w-1 h-1 rounded-full bg-white self-center" />
                                    <Sparkles size={16} className="text-white" />
                                </div>
                            </div>
                        </motion.div>
                    </aside>
                </div>
            </div>
        </main>
    );
}
