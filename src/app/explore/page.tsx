import pool from "@/lib/db";
import Navbar from "@/components/Navbar";
import { auth } from "@/auth";
import { Search, Scissors, Star, MapPin, ChevronRight, User as UserIcon, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { RowDataPacket } from "mysql2";

export default async function ExploreTailors() {
    const session = await auth();

    const [tailors] = await pool.execute<RowDataPacket[]>(
        'SELECT id, name, email, bio, location, phone, image, created_at FROM users WHERE role = ? AND is_active = 1 ORDER BY created_at DESC',
        ['tailor']
    );

    // Fallback mock data if no tailors registered
    const mockTailors = [
        {
            id: 'mock-1',
            name: 'Arjun Verma',
            bio: 'Expert in ethnic wear and bridal costumes. 15 years of experience in the heart of Delhi.',
            location: 'New Delhi, India',
            image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        },
        {
            id: 'mock-2',
            name: 'Saira Khan',
            bio: 'Contemporary silhouettes and modern formal wear expert. Bringing Mumbai style to everyone.',
            location: 'Mumbai, India',
            image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        },
        {
            id: 'mock-3',
            name: 'Anwar Qureshi',
            bio: 'Traditional artisans specializing in sherwanis and heritage coats. Legacy of three generations.',
            location: 'Lucknow, India',
            image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        }
    ];

    const displayTailors = tailors.length > 0 ? tailors : mockTailors;

    return (
        <main className="min-h-screen bg-texture selection:bg-gold selection:text-ebony">
            <Navbar session={session} />

            <section className="pt-32 lg:pt-48 pb-24">
                <div className="container">
                    {/* Header Section */}
                    <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-12 mb-20">
                        <div className="max-w-2xl space-y-6">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gold/10 to-accent/10 border border-gold/20 text-[10px] font-black uppercase tracking-[0.3em]">
                                <Sparkles size={14} className="text-gold" />
                                <span className="bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text">Artisan Directory</span>
                            </div>
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text">Meet Experts.</h1>
                            <p className="text-muted-foreground text-xl leading-relaxed font-medium">
                                Connect with India&apos;s most distinguished master tailors. Every artisan in our guild is a gatekeeper of heritage craftsmanship.
                            </p>
                        </div>

                        <div className="w-full lg:w-auto">
                            <div className="relative group min-w-[320px]">
                                <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-gold transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Location or Craft Style..."
                                    className="w-full pl-14 pr-6 py-5 rounded-[2rem] bg-white border border-black/5 shadow-xl focus:border-gold outline-none transition-all font-bold text-sm"
                                />
                            </div>
                        </div>
                    </header>

                    {/* Tailors Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                        {displayTailors.map((tailor: any) => (
                            <div key={tailor.id} className="card-artisan group flex flex-col p-4">
                                <div className="relative aspect-[4/5] rounded-3xl overflow-hidden mb-8 shadow-2xl">
                                    <Image
                                        src={tailor.image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'}
                                        alt={tailor.name}
                                        fill
                                        className="object-cover transition-transform duration-[2s] group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-ebony/60 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-500" />
                                    
                                    <div className="absolute bottom-6 left-6 text-white">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="px-3 py-1 rounded-full bg-gold text-ebony text-[8px] font-black uppercase tracking-widest flex items-center gap-1">
                                                <Star size={8} fill="currentColor" />
                                                <span>Master Tailor</span>
                                            </div>
                                        </div>
                                        <h3 className="text-3xl font-bold font-serif leading-none tracking-tight">{tailor.name}</h3>
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-white/60 tracking-widest mt-2 uppercase">
                                            <MapPin size={12} className="text-gold" />
                                            {tailor.location || 'Heritage Hub, India'}
                                        </div>
                                    </div>
                                    
                                    <div className="absolute top-6 right-6 p-4 rounded-2xl glass border border-white/20 text-ebony shadow-xl">
                                        <Scissors size={20} />
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col space-y-8 px-2 pb-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text text-shadow-sm">
                                            <Star size={16} fill="currentColor" className="text-gold" />
                                            <span>4.9 Artisan Score</span>
                                        </div>
                                        <span className="text-[10px] font-bold text-muted-foreground italic">Legacy Member</span>
                                    </div>

                                    <p className="text-sm text-muted-foreground leading-relaxed italic font-serif flex-1">
                                        &ldquo;{tailor.bio || 'Preserving the art of custom tailoring through three generations of surgical precision and heritage aesthetics.'}&rdquo;
                                    </p>

                                    <div className="flex gap-4">
                                        <Link href={`/shop`} className="btn-premium flex-1 py-4 text-xs font-black uppercase tracking-[0.2em]">
                                            <span>Reserve Atelier</span>
                                            <ChevronRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                        <Link href={`/ideas`} className="w-14 h-14 rounded-2xl border-2 border-ebony flex items-center justify-center hover:bg-ebony hover:text-white transition-all shadow-lg active:scale-90">
                                            <Sparkles size={20} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
}
