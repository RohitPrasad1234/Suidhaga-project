import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
    BarChart3,
    Package,
    Settings,
    ShoppingBag,
    User as UserIcon,
    LogOut,
    Scissors,
    PlusCircle,
    LayoutDashboard,
    Heart,
    Tag,
    ChevronRight,
    Sparkles
} from "lucide-react";
import Navbar from "@/components/Navbar";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    if (!session) redirect("/login");

    const role = session.user.role;

    const userLinks = [
        { name: "My Orders", href: "/dashboard/user", icon: ShoppingBag },
        { name: "My Likes", href: "/dashboard/user/likes", icon: Heart },
        { name: "Profile Settings", href: "/dashboard/user/profile", icon: Settings },
    ];

    const tailorLinks = [
        { name: "Atelier Overview", href: "/dashboard/tailor", icon: LayoutDashboard },
        { name: "Client Requests", href: "/dashboard/tailor/orders", icon: Package },
        { name: "Artisan Catalog", href: "/dashboard/tailor/products", icon: Tag },
        { name: "Portfolio Drops", href: "/dashboard/tailor/posts", icon: Scissors },
    ];

    const adminLinks = [
        { name: "Command Center", href: "/dashboard/admin", icon: BarChart3 },
        { name: "Guild Members", href: "/dashboard/admin/users", icon: UserIcon },
        { name: "Master Tailors", href: "/dashboard/admin/tailors", icon: Scissors },
        { name: "Global Orders", href: "/dashboard/admin/orders", icon: Package },
    ];

    const links = role === 'admin' ? adminLinks : role === 'tailor' ? tailorLinks : userLinks;

    return (
        <div className="min-h-screen bg-texture selection:bg-gold selection:text-ebony">
            <Navbar session={session} />
            <div className="container pt-32 lg:pt-48 pb-24">
                <div className="flex flex-col xl:flex-row gap-12">
                    {/* --- Architectural Sidebar --- */}
                    <aside className="w-full xl:w-80 shrink-0">
                        <div className="glass-dark p-8 rounded-[2.5rem] border border-white/5 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] sticky top-40 overflow-hidden relative">
                             {/* Side Glow */}
                             <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-3xl" />
                             
                            <div className="flex items-center gap-4 mb-12 pb-8 border-b border-white/5">
                                <div className="w-14 h-14 rounded-2xl bg-gold/10 flex items-center justify-center text-gold font-black text-xl border border-gold/10 shadow-inner">
                                    <Sparkles size={24} className="animate-pulse" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white tracking-tight truncate w-32 leading-none mb-2 font-serif uppercase text-[10px] tracking-[0.2em] opacity-40">Digital Identity</h3>
                                    <p className="text-white font-bold text-sm truncate w-32">{session.user.name}</p>
                                    <p className="text-gold text-[8px] font-black uppercase tracking-[0.4em] mt-1">{role} Protokol</p>
                                </div>
                            </div>

                            <nav className="flex flex-col gap-3">
                                {links.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        className="flex items-center justify-between px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white hover:bg-white/5 transition-all group border border-transparent hover:border-white/5"
                                    >
                                        <div className="flex items-center gap-4">
                                            <link.icon size={18} className="group-hover:text-gold transition-colors" />
                                            <span>{link.name}</span>
                                        </div>
                                        <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0" />
                                    </Link>
                                ))}
                                
                                <div className="h-px bg-white/5 my-6 mx-[-2rem]" />
                                
                                <Link
                                    href="/api/auth/signout"
                                    className="flex items-center gap-4 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-400/10 transition-all border border-transparent hover:border-red-400/20"
                                >
                                    <LogOut size={18} />
                                    <span>Terminate Session</span>
                                </Link>
                            </nav>
                        </div>
                    </aside>

                    {/* --- Main Dashboard Content --- */}
                    <main className="flex-1">
                        <div className="card-artisan p-12 lg:p-16 min-h-[70vh] bg-white/50 backdrop-blur-3xl overflow-hidden relative">
                             {/* Grid Overlay */}
                             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')] opacity-[0.03] pointer-events-none" />
                             
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
