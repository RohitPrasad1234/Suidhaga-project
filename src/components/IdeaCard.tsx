"use client";

import Image from "next/image";
import { Heart, MessageSquare, Share2, Scissors, User as UserIcon, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function IdeaCard({ post }: { post: any }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="card-artisan group flex flex-col p-4 bg-white/50 backdrop-blur-sm"
        >
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-8 shadow-xl">
                <Image
                    src={post.images?.[0] || 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                />
                <div className="absolute top-4 right-4 px-4 py-2 bg-ebony/90 backdrop-blur-md rounded-xl text-gold text-[10px] font-black tracking-[0.2em] uppercase shadow-2xl border border-gold/20">
                    {post.tags?.[0] || 'Original Design'}
                </div>
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ebony/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>

            <div className="flex-1 flex flex-col space-y-6 px-1">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold border border-gold/10 shadow-inner">
                        <UserIcon size={20} />
                    </div>
                    <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-gold leading-none mb-1">Curated By</h4>
                        <p className="text-sm font-bold text-ebony font-serif leading-none italic">{post.tailorId?.name || 'Master Artisan'}</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <h3 className="text-2xl font-bold font-serif text-ebony leading-tight tracking-tight group-hover:text-gold transition-colors">{post.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-medium italic">&ldquo;{post.content}&rdquo;</p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-black/5 mt-auto">
                    <div className="flex items-center gap-6">
                        <button className="flex items-center gap-2 text-muted-foreground hover:text-red-500 transition-all group/btn">
                            <Heart size={18} className="group-hover/btn:fill-red-500 transition-all" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{post.likes?.length || 0}</span>
                        </button>
                        <button className="flex items-center gap-2 text-muted-foreground hover:text-gold transition-all group/btn">
                            <MessageSquare size={18} className="group-hover/btn:fill-gold transition-all" />
                            <span className="text-[10px] font-black uppercase tracking-widest">12</span>
                        </button>
                    </div>
                    <button className="w-10 h-10 rounded-xl bg-ebony/5 flex items-center justify-center text-ebony hover:bg-ebony hover:text-white transition-all active:scale-90">
                        <Share2 size={16} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
