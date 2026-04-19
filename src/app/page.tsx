"use client";

import Navbar from "@/components/Navbar";
import { Scissors, Star, Truck, Heart, ChevronRight, Globe, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";

const FeatureCard = ({ icon: Icon, title, description, delay = 0 }: { icon: any, title: string, description: string, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay, ease: [0.2, 1, 0.3, 1] }}
    className="card-artisan group flex flex-col items-center text-center"
  >
    <div className="w-20 h-20 rounded-2xl bg-gold/10 flex items-center justify-center text-gold mb-8 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-gold group-hover:text-ebony">
      <Icon size={36} strokeWidth={1.5} />
    </div>
    <h3 className="text-2xl font-bold mb-4 font-serif">{title}</h3>
    <p className="text-muted-foreground leading-relaxed text-sm">{description}</p>
  </motion.div>
);

export default function Home() {
  const { data: session } = useSession();

  return (
    <main className="min-h-screen bg-texture selection:bg-gold selection:text-ebony">
      <Navbar session={session} />

      {/* --- Immersive Hero --- */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden py-24">
        {/* Background Visuals */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero.png"
            alt="Artisan Heritage"
            fill
            className="object-cover brightness-[0.4] scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ebony/60 via-transparent to-ebony/90" />
        </div>

        {/* Hero Content */}
        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto text-center px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="inline-flex items-center gap-3 px-6 py-2 rounded-full glass border border-white/10 text-white mb-10 overflow-hidden"
            >
              <div className="w-2 h-2 rounded-full bg-gold animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">The Artisan Digital Silk Route</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-6xl md:text-8xl xl:text-9xl font-bold text-white leading-none mb-8 tracking-tighter"
            >
              Every Stitch <br/> 
              <span className="bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text italic font-serif">Curates</span> a Legacy.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg md:text-2xl text-white/70 max-w-2xl mx-auto mb-12 font-medium leading-relaxed font-sans"
            >
              Bridging India&apos;s finest tailors with the world. Experience the intersection of heritage artistry and precision modern tailoring.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-6"
            >
              <Link href="/shop" className="btn-premium min-w-[240px] text-lg">
                <span>Browse Marketplace</span>
                <ChevronRight className="ml-2 group-hover:translate-x-2 transition-transform" />
              </Link>
              <Link href="/explore" className="btn-outline min-w-[240px] text-lg text-white border-white/20 hover:border-gold">
                Meet Artisians
              </Link>
            </motion.div>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:block opacity-40">
           <div className="w-px h-24 bg-gradient-to-b from-gold to-transparent" />
        </div>
      </section>

      {/* --- Features Grid --- */}
      <section className="py-40 bg-white">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <span className="bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text font-black uppercase tracking-[0.3em] text-[10px] mb-4 block">Our Manifesto</span>
            <h2 className="text-4xl md:text-6xl font-bold mb-8">Redefining Tailoring.</h2>
            <div className="h-1.5 w-24 bg-gradient-to-r from-gold to-accent mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <FeatureCard
              icon={Sparkles}
              title="Artisan Curation"
              description="Every tailor is vetted for heritage techniques, ensuring your garments carry the soul of traditional craftsmanship."
              delay={0.1}
            />
            <FeatureCard
              icon={Globe}
              title="Global Silk Route"
              description="No matter where you are, access the world's finest custom tailoring delivered with secure global logistics."
              delay={0.2}
            />
            <FeatureCard
              icon={ShieldCheck}
              title="Precision Guarantee"
              description="Proprietary digital measurement protocols ensure your custom fit is literal perfection, every single time."
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* --- Artisan Spotlight Section --- */}
      <section className="py-40 overflow-hidden border-t border-black/5 bg-texture">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-20 items-center">
            <div className="lg:col-span-6 relative">
               <motion.div 
                 initial={{ opacity: 0, x: -50 }}
                 whileInView={{ opacity: 1, x: 0 }}
                 viewport={{ once: true }}
                 className="relative z-10 aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)]"
               >
                  <Image
                    src="https://images.unsplash.com/photo-1558603668-6570496b66f8?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80"
                    alt="Legacy Craft"
                    fill
                    className="object-cover hover:scale-110 transition-transform duration-[2s]"
                  />
                  <div className="absolute inset-0 bg-gold/10 mix-blend-multiply" />
               </motion.div>
               
               {/* Decorative Element */}
               <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-gold rounded-full blur-[100px] opacity-20 -z-10" />
            </div>

            <div className="lg:col-span-6 space-y-12">
              <div className="space-y-4">
                <span className="bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text font-black uppercase tracking-[0.3em] text-[10px]">Empowering Craft</span>
                <h2 className="text-5xl md:text-7xl font-bold leading-none tracking-tighter">Your Digital Guild.</h2>
              </div>
              
              <p className="text-xl text-muted-foreground leading-relaxed font-medium">
                Sui Dhaga isn&apos;t just a marketplace; it&apos;s a heritage movement. We provide artisans the tools to digitize their legacy, reach global clientele, and manage orders with modern precision.
              </p>

              <div className="space-y-8">
                {[
                  { title: "Dynamic Order Tracking", desc: "Real-time lifecycle management for every stitch." },
                  { title: "High-Resolution Portfolios", desc: "Showcase your craftsmanship in 4K detail." },
                  { title: "Secure Patron Direct", desc: "Global communication layer for fashion enthusiasts." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 group">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-ebony transition-colors">
                      <Star size={20} fill="currentColor" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-1">{item.title}</h4>
                      <p className="text-muted-foreground text-sm font-medium">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6">
                <Link href="/register?role=tailor" className="btn-premium group flex items-center justify-center gap-4 px-12 py-6 text-xl">
                  <span>Open Your Atelier</span>
                  <Sparkles size={24} className="group-hover:rotate-12 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="bg-ebony text-white py-24 mt-0 relative overflow-hidden border-t border-white/5">
        {/* Background Visuals */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold via-white/20 to-gold opacity-30" />
        <div className="absolute -bottom-40 -left-40 w-[30rem] h-[30rem] bg-gold/10 rounded-full blur-[120px]" />

        <div className="container relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-20 mb-32">
            <div className="lg:col-span-5 space-y-10">
              <Link href="/" className="inline-flex items-center gap-4 group">
                <div className="bg-gold p-3 rounded-2xl text-ebony shadow-xl group-hover:rotate-12 transition-transform duration-500">
                  <Scissors size={32} strokeWidth={2.5} />
                </div>
                <span className="font-serif text-4xl font-black tracking-tighter bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text">Sui Dhaga</span>
              </Link>
              <p className="text-white/50 text-xl leading-relaxed font-medium max-w-md">
                Empowering the guild of artisans. We deliver premium, custom-stitched heritage directly to your doorstep. Every stitch verified for legacy.
              </p>
              <div className="flex gap-6">
                 {['Fb', 'Tw', 'Ig', 'Li'].map((s) => (
                   <div key={s} className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-ebony transition-all cursor-pointer font-black text-xs uppercase">{s}</div>
                 ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-16">
              <div>
                <h4 className="text-gold font-black uppercase tracking-[0.3em] text-[10px] mb-10">Directory</h4>
                <ul className="space-y-6">
                   {['Marketplace', 'Artisans', 'Narratives', 'Logbook'].map(l => (
                     <li key={l}><Link href="#" className="text-white/60 hover:text-gold transition-all text-sm font-bold uppercase tracking-widest">{l}</Link></li>
                   ))}
                </ul>
              </div>
              <div>
                <h4 className="text-gold font-black uppercase tracking-[0.3em] text-[10px] mb-10">Protocols</h4>
                <ul className="space-y-6">
                   {['Identity', 'Security', 'Logistics', 'Foundry'].map(l => (
                     <li key={l}><Link href="#" className="text-white/60 hover:text-gold transition-all text-sm font-bold uppercase tracking-widest">{l}</Link></li>
                   ))}
                </ul>
              </div>
              <div>
                <h4 className="text-gold font-black uppercase tracking-[0.3em] text-[10px] mb-10">Atelier</h4>
                <p className="text-white/40 mb-8 text-sm font-medium leading-relaxed">Join the registry for heritage insights and artisan drops.</p>
                <div className="relative group">
                  <input
                    type="email"
                    placeholder="E-mail"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm outline-none focus:border-gold transition-all pr-16 font-bold"
                  />
                  <button className="absolute right-2 top-2 bottom-2 bg-gold px-4 rounded-xl text-ebony hover:scale-105 active:scale-95 transition-all">
                    <ChevronRight size={24} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] font-black uppercase tracking-[0.4em] text-white/20 text-center md:text-left">
            <p>© {new Date().getFullYear()} Sui Dhaga. Heritage Verified.</p>
            <div className="flex items-center gap-8">
              <span className="text-gold/50">Made with Heritage</span>
              <div className="w-1.5 h-1.5 rounded-full bg-gold/50" />
              <span>Node 2026 Protocols</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
