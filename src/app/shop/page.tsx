'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { ShoppingBag, Star, Search, Plus, X, Minus, Trash2, ChevronRight, Sparkles } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';

interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    image: string;
    category: string;
    rating: number;
    reviews: number;
    tailor_name?: string;
}

export default function ShopPage() {
    const router = useRouter();
    const { data: session } = useSession();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [isCartOpen, setIsCartOpen] = useState(false);

    const { cart, addToCart, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const params = new URLSearchParams();
                if (searchTerm) params.set('q', searchTerm);
                if (selectedCategory && selectedCategory !== 'All') params.set('category', selectedCategory);

                const res = await fetch(`/api/products?${params.toString()}`);
                const data = await res.json();
                setProducts(data.products || []);
            } catch (error) {
                console.error("Failed to fetch products", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [searchTerm, selectedCategory]);

    const categories = ['All', ...new Set(products.map(p => p.category))];

    return (
        <main className="min-h-screen bg-texture pt-32 pb-24 selection:bg-gold selection:text-ebony">
            <Navbar session={session} />

            <div className="container">
                {/* --- Header Section --- */}
                <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-10">
                    <div className="max-w-2xl">
                        <motion.div 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gold/10 to-accent/10 border border-gold/20 text-[10px] font-black uppercase tracking-[0.3em] mb-6"
                        >
                           <Sparkles size={14} className="text-gold" />
                           <span className="bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text">Artisan Marketplace</span>
                        </motion.div>
                        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tighter">Marketplace.</h1>
                        <p className="text-muted-foreground text-lg max-w-lg leading-relaxed">
                            Discover ready-to-measure designs from India&apos;s master tailors. Every garment is a masterpiece of tradition.
                        </p>
                    </div>

                    <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch gap-4">
                        <div className="relative group min-w-[300px]">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-gold transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Search by design or artisan..."
                                className="w-full pl-14 pr-6 py-5 rounded-[2rem] bg-white border border-black/5 shadow-xl focus:border-gold outline-none transition-all font-medium text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            className="bg-ebony text-white p-5 rounded-[2rem] relative hover:bg-gold hover:text-ebony transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 lg:px-6"
                            onClick={() => setIsCartOpen(true)}
                        >
                            <ShoppingBag size={24} />
                            <span className="lg:hidden font-bold">View Cart</span>
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-gold text-ebony text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                                    {cartCount}
                                </span>
                            )}
                        </button>
                    </div>
                </header>

                {/* --- Categories Filter --- */}
                <nav className="flex gap-3 mb-16 overflow-x-auto pb-4 scrollbar-hide no-scrollbar">
                    {categories.map(category => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                                selectedCategory === category
                                ? "bg-ebony text-white border-ebony shadow-xl"
                                : "bg-white text-muted-foreground border-black/5 hover:border-gold hover:text-gold"
                            }`}
                        >
                            {category}
                        </button>
                    ))}
                </nav>

                {/* --- Product Grid --- */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-[500px] rounded-[2.5rem] animate-pulse bg-black/5" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                        {products.map((product) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="card-artisan group flex flex-col p-4"
                            >
                                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-6">
                                    <Image
                                        src={product.image}
                                        alt={product.name}
                                        fill
                                        className="object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                                    />
                                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-black text-ebony uppercase tracking-widest flex items-center gap-2 shadow-xl">
                                        <Star size={12} fill="currentColor" className="text-gold" />
                                        {product.rating}
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-ebony/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                </div>
                                
                                <div className="flex-1 flex flex-col">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text">{product.category}</span>
                                        {product.tailor_name && (
                                            <span className="text-[10px] font-bold text-muted-foreground italic">By {product.tailor_name}</span>
                                        )}
                                    </div>
                                    <h3 className="text-xl font-bold mb-3 font-serif leading-tight">{product.name}</h3>
                                    <p className="text-xs text-muted-foreground mb-6 line-clamp-2 leading-relaxed font-medium">{product.description}</p>
                                    
                                    <div className="flex items-center justify-between mt-auto">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Base Rate</span>
                                            <span className="text-2xl font-black text-ebony">₹{product.price}</span>
                                        </div>
                                        <button
                                            onClick={() => addToCart(product)}
                                            className="w-14 h-14 rounded-2xl bg-ebony text-white flex items-center justify-center hover:bg-gold hover:text-ebony transition-all shadow-xl active:scale-90"
                                            aria-label="Add to cart"
                                        >
                                            <Plus size={24} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {!loading && products.length === 0 && (
                    <div className="text-center py-32 rounded-[3rem] border-2 border-dashed border-black/5 bg-black/[0.02]">
                        <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                            <Search size={32} className="text-gold" />
                        </div>
                        <h2 className="text-3xl font-bold mb-4 font-serif">No threads found.</h2>
                        <p className="text-muted-foreground text-sm font-medium">Try weaving a different search term or category.</p>
                        <button onClick={() => {setSearchTerm(''); setSelectedCategory('All')}} className="mt-10 btn-premium py-4">Show All Designs</button>
                    </div>
                )}
            </div>

            {/* --- Cart Sidebar Overlay --- */}
            <AnimatePresence>
                {isCartOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-ebony/60 backdrop-blur-md z-[200]"
                            onClick={() => setIsCartOpen(false)}
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 h-full w-full max-w-lg glass-dark z-[201] flex flex-col shadow-[-40px_0_80px_rgba(0,0,0,0.5)] border-l border-white/5"
                        >
                            <div className="p-10 border-b border-white/5 flex items-center justify-between">
                                <div className="space-y-1">
                                    <h2 className="text-3xl font-bold font-serif text-white">The Wardrobe.</h2>
                                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gold">{cartCount} Artisians Prepared</p>
                                </div>
                                <button 
                                    onClick={() => setIsCartOpen(false)} 
                                    className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 text-white hover:bg-gold hover:text-ebony transition-all"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                                {cart.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center">
                                        <motion.div 
                                          animate={{ rotate: [0, 5, -5, 0] }}
                                          transition={{ repeat: Infinity, duration: 4 }}
                                          className="w-32 h-32 bg-gold/5 rounded-full flex items-center justify-center mb-8 border border-gold/10"
                                        >
                                            <ShoppingBag size={48} className="text-gold/20" />
                                        </motion.div>
                                        <p className="text-xl font-medium text-white/40 font-serif mb-10 text-balance">Your wardrobe holds no stories yet.</p>
                                        <button
                                            onClick={() => setIsCartOpen(false)}
                                            className="text-gold font-black uppercase tracking-widest text-xs border-b-2 border-gold/20 pb-2 hover:border-gold transition-all"
                                        >
                                            Return to Marketplace
                                        </button>
                                    </div>
                                ) : (
                                    cart.map((item) => (
                                        <div key={item.id} className="flex gap-6 group">
                                            <div className="relative w-28 h-28 rounded-2xl overflow-hidden flex-shrink-0 border border-white/5 shadow-2xl">
                                                <Image src={item.image} alt={item.name} fill className="object-cover" />
                                            </div>
                                            <div className="flex-1 flex flex-col justify-between py-1">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <span className="text-[8px] font-black uppercase tracking-widest bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text mb-1 block">{item.category}</span>
                                                        <h4 className="font-bold text-lg text-white leading-none font-serif">{item.name}</h4>
                                                    </div>
                                                    <button
                                                        onClick={() => removeFromCart(item.id)}
                                                        className="w-8 h-8 flex items-center justify-center text-white/20 hover:text-red-400 transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                                
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                            className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-white/50 hover:bg-gold hover:text-ebony transition-all"
                                                        >
                                                            <Minus size={14} />
                                                        </button>
                                                        <span className="text-white font-bold w-8 text-center text-sm">{item.quantity}</span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-white/50 hover:bg-gold hover:text-ebony transition-all"
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                    </div>
                                                    <span className="text-lg font-black text-white">₹{item.price * item.quantity}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {cart.length > 0 && (
                                <div className="p-10 border-t border-white/5 space-y-8 bg-white/[0.02]">
                                    <div className="flex justify-between items-end">
                                        <div className="space-y-1">
                                           <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Investment Total</span>
                                           <p className="text-white/60 text-xs font-medium italic">Inc. Heritage Premium</p>
                                        </div>
                                        <span className="text-5xl font-black bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text font-serif tracking-tighter">₹{cartTotal}</span>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            setIsCartOpen(false);
                                            router.push('/checkout');
                                        }}
                                        className="btn-premium w-full py-6 text-xl shadow-[0_20px_40px_rgba(212,175,55,0.2)] flex items-center justify-center gap-4 bg-gold text-ebony"
                                    >
                                        <span>Secure Checkout</span>
                                        <ChevronRight size={24} />
                                    </button>
                                    <div className="flex items-center justify-center gap-2 opacity-20">
                                        <ShieldCheck size={14} className="text-gold" />
                                        <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white">End-to-End Heritage Encryption</p>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </main>
    );
}

const ShieldCheck = ({ size, className }: { size: number, className?: string }) => (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
);
