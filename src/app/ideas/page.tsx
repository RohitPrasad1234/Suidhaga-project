import pool from "@/lib/db";
import IdeaCard from "@/components/IdeaCard";
import Navbar from "@/components/Navbar";
import { auth } from "@/auth";
import { RowDataPacket } from "mysql2";
import { Sparkles, PenSquare, ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function CreativeIdeas() {
    const session = await auth();

    // Fetch posts with tailor info, images, tags, and like counts
    const [posts] = await pool.execute<RowDataPacket[]>(
        `SELECT p.*, u.name as tailor_name, u.image as tailor_image,
            (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) as like_count
         FROM posts p 
         LEFT JOIN users u ON p.tailor_id = u.id 
         ORDER BY p.created_at DESC`
    );

    // Fetch images and tags for each post
    for (const post of posts) {
        const [images] = await pool.execute<RowDataPacket[]>(
            'SELECT image_url FROM post_images WHERE post_id = ? ORDER BY sort_order',
            [post.id]
        );
        post.images = images.map((img: any) => img.image_url);

        const [tags] = await pool.execute<RowDataPacket[]>(
            'SELECT tag FROM post_tags WHERE post_id = ?',
            [post.id]
        );
        post.tags = tags.map((t: any) => t.tag);

        // Format for IdeaCard compatibility
        post.likes = Array.from({ length: post.like_count }, (_, i) => i);
        post.tailorId = { name: post.tailor_name };
    }

    // Fallback mock posts if DB is empty
    const mockPosts = [
        {
            id: 'mock-1',
            _id: 'mock-1',
            title: 'Handcrafted Chikankari Saree',
            content: 'Exquisite handcrafted chikankari saree with intricate floral motifs and royal aesthetics. Perfect for every occasion.',
            images: ['https://images.unsplash.com/photo-1610030469983-ca885539c928?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
            tags: ['Traditional', 'Saree'],
            likes: [1, 2, 3, 4, 5],
            tailorId: { name: 'Arjun Verma' }
        },
        {
            id: 'mock-2',
            _id: 'mock-2',
            title: 'Modern Minimalist Suit',
            content: 'Custom tailored modern minimalist suit with clean lines and premium wool fabric. Designed for the contemporary professional.',
            images: ['https://images.unsplash.com/photo-1594932224010-75f430537039?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
            tags: ['Modern', 'Suit'],
            likes: [1, 2, 3],
            tailorId: { name: 'Saira Khan' }
        },
        {
            id: 'mock-3',
            _id: 'mock-3',
            title: 'Heritage Bandhgala Coat',
            content: 'A masterpiece created with traditional heritage techniques. Royal bandhgala coat perfect for the wedding season.',
            images: ['https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
            tags: ['Heritage', 'Royal'],
            likes: [1, 2, 3, 4, 5, 6, 7, 8],
            tailorId: { name: 'Anwar Qureshi' }
        }
    ];

    const displayPosts = posts.length > 0 ? posts : mockPosts;

    return (
        <main className="min-h-screen bg-texture selection:bg-gold selection:text-ebony">
            <Navbar session={session} />

            <section className="pt-32 lg:pt-48 pb-24">
                <div className="container">
                    {/* Architectural Header */}
                    <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-12 mb-24">
                        <div className="max-w-3xl space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 text-gold text-[10px] font-black uppercase tracking-[0.3em]">
                                <Sparkles size={12} />
                                <span>The Canvas of Artisans</span>
                            </div>
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">Creative Vision.</h1>
                            <p className="text-muted-foreground text-xl leading-relaxed font-medium">
                                Discover the latest fashion narratives and portfolio drops from our global collective of master tailors.
                                Every post is a seed for your next custom evolution.
                            </p>
                        </div>
                        
                        <div className="w-full lg:w-auto">
                           {session?.user?.role === 'tailor' && (
                               <Link href="/dashboard/tailor/posts/new" className="btn-premium flex items-center gap-4 py-5 px-10">
                                   <span>Share Portfolio</span>
                                   <PenSquare size={20} />
                               </Link>
                           )}
                        </div>
                    </header>

                    {/* Creative Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                        {displayPosts.map((post: any) => (
                            <IdeaCard key={post.id || post._id} post={post} />
                        ))}
                    </div>

                    {!displayPosts.length && (
                        <div className="text-center py-32 rounded-[3rem] border-2 border-dashed border-black/5 bg-black/[0.02]">
                            <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                                <PenSquare size={32} className="text-gold" />
                            </div>
                            <h2 className="text-3xl font-bold mb-4 font-serif">The Canvas is Empty.</h2>
                            <p className="text-muted-foreground text-sm font-medium italic">Our artisans are currently weaving new narratives. Check back for the next drop.</p>
                        </div>
                    )}

                    {/* Footer CTA */}
                    <footer className="mt-32 p-12 lg:p-20 bg-ebony rounded-[3.5rem] relative overflow-hidden text-center lg:text-left">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/10 rounded-full blur-[120px] -z-10" />
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            <div className="space-y-6">
                                <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter font-serif">Have a vision of your own?</h2>
                                <p className="text-white/40 text-lg font-medium leading-relaxed italic">Collaborate with our masters to bring your unique design concepts to life.</p>
                            </div>
                            <div className="flex justify-center lg:justify-end">
                                <Link href="/explore" className="btn-premium bg-gold text-ebony py-6 px-12 text-xl group">
                                    <span>Find Your Master</span>
                                    <ArrowRight size={24} className="ml-4 group-hover:translate-x-2 transition-transform" />
                                </Link>
                            </div>
                        </div>
                    </footer>
                </div>
            </section>
        </main>
    );
}
