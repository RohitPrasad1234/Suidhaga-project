import { auth } from "@/auth";
import pool from "@/lib/db";
import { RowDataPacket } from "mysql2";
import { Package, TrendingUp, Scissors, Heart, Calendar, Sparkles, ChevronRight, User as UserIcon, MoreVertical } from "lucide-react";
import Link from "next/link";

const StatCard = ({ name, value, icon: Icon, colorClass }: { name: string, value: any, icon: any, colorClass: string }) => (
    <div className="card-artisan p-8 flex flex-col justify-between bg-white/50 border border-black/5 hover:bg-white transition-all">
        <div className="flex items-center justify-between mb-8">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">{name}</span>
            <div className={`w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center ${colorClass} shadow-inner`}>
                <Icon size={24} />
            </div>
        </div>
        <div className="space-y-1">
            <h4 className="text-5xl font-bold font-serif italic text-ebony tracking-tighter">{value}</h4>
            <p className="text-[10px] font-black uppercase tracking-widest text-gold/60">Verified Records</p>
        </div>
    </div>
);

export default async function TailorDashboard() {
    const session = await auth();
    if (!session) return null;

    const tailorId = parseInt(session.user.id);

    // Aggregate stats from MySQL
    const [totalOrderRows] = await pool.execute<RowDataPacket[]>('SELECT COUNT(*) as count FROM orders WHERE tailor_id = ?', [tailorId]);
    const [pendingRows] = await pool.execute<RowDataPacket[]>("SELECT COUNT(*) as count FROM orders WHERE tailor_id = ? AND status = 'PENDING'", [tailorId]);
    const [stitchingRows] = await pool.execute<RowDataPacket[]>("SELECT COUNT(*) as count FROM orders WHERE tailor_id = ? AND status = 'STITCHING'", [tailorId]);
    const [postRows] = await pool.execute<RowDataPacket[]>('SELECT COUNT(*) as count FROM posts WHERE tailor_id = ?', [tailorId]);

    const totalOrders = totalOrderRows[0]?.count || 0;
    const pendingOrders = pendingRows[0]?.count || 0;
    const stitchingOrders = stitchingRows[0]?.count || 0;
    const totalPosts = postRows[0]?.count || 0;

    const stats = [
        { name: 'Manifest Orders', value: totalOrders, icon: Package, colorClass: 'text-ebony' },
        { name: 'Pending Initial', value: pendingOrders, icon: Calendar, colorClass: 'text-gold' },
        { name: 'Active Stitches', value: stitchingOrders, icon: Scissors, colorClass: 'text-ebony' },
        { name: 'Portfolio Drops', value: totalPosts, icon: Sparkles, colorClass: 'text-gold' },
    ];

    // Recent orders with client info
    const [recentOrders] = await pool.execute<RowDataPacket[]>(
        `SELECT o.*, c.name as client_name, c.email as client_email 
         FROM orders o 
         LEFT JOIN users c ON o.client_id = c.id 
         WHERE o.tailor_id = ? 
         ORDER BY o.created_at DESC 
         LIMIT 6`,
        [tailorId]
    );

    return (
        <div className="space-y-20">
            {/* Header section */}
            <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 pb-16 border-b border-black/5">
                <div className="max-w-2xl space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 text-gold text-[10px] font-black uppercase tracking-[0.3em]">
                        <Sparkles size={12} />
                        <span>Artisan Atelier Control</span>
                    </div>
                    <h2 className="text-6xl md:text-7xl font-bold tracking-tighter leading-none italic font-serif">Greetings, {session.user?.name?.split(' ')[0] || 'Master'}.</h2>
                    <p className="text-xl text-muted-foreground font-medium leading-relaxed italic">
                        The guild is active. Your current artisan status is verified for premium commissions.
                    </p>
                </div>
                
                <div className="flex gap-4">
                    <Link href="/dashboard/tailor/orders" className="btn-premium px-10 py-5 text-xs">
                        View Order Ledger
                    </Link>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {stats.map((stat) => (
                    <StatCard key={stat.name} {...stat} />
                ))}
            </div>

            {/* Recent Orders Table */}
            <div className="space-y-10">
                <div className="flex items-center justify-between">
                    <h3 className="text-3xl font-bold font-serif flex items-center gap-4 italic tracking-tight">
                        <TrendingUp size={28} className="text-gold" />
                        Live Registry
                    </h3>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
                         <span>Cycle Updated Just Now</span>
                    </div>
                </div>

                <div className="bg-white/40 backdrop-blur-xl rounded-[3rem] border border-black/5 shadow-2xl overflow-hidden p-4">
                    <div className="overflow-x-auto no-scrollbar">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-black/5">
                                    <th className="px-10 py-8 font-black text-muted-foreground/40 uppercase tracking-[0.3em] text-[10px]">Client Identity</th>
                                    <th className="px-10 py-8 font-black text-muted-foreground/40 uppercase tracking-[0.3em] text-[10px]">Commission Type</th>
                                    <th className="px-10 py-8 font-black text-muted-foreground/40 uppercase tracking-[0.3em] text-[10px]">Staging Status</th>
                                    <th className="px-10 py-8 font-black text-muted-foreground/40 uppercase tracking-[0.3em] text-[10px] text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/5">
                                {recentOrders.length > 0 ? recentOrders.map((order: any) => (
                                    <tr key={order.id} className="group hover:bg-white transition-all">
                                        <td className="px-10 py-10">
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center text-ebony group-hover:bg-gold transition-colors shadow-inner">
                                                    <UserIcon size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-lg font-serif italic text-ebony leading-none mb-1">{order.client_name}</p>
                                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-40">{order.client_email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-10">
                                            <p className="font-black text-[10px] uppercase tracking-widest text-ebony">{order.service_type || 'Custom Creation'}</p>
                                            <p className="text-[8px] font-bold text-muted-foreground mt-1">Acquisition Val: ₹{(order.price || 0).toLocaleString()}</p>
                                        </td>
                                        <td className="px-10 py-10">
                                            <span className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase shadow-sm border ${
                                                order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-600 border-amber-500/10' :
                                                order.status === 'STITCHING' ? 'bg-ebony text-white border-ebony' :
                                                order.status === 'READY_FOR_DELIVERY' ? 'bg-gold text-ebony border-gold shadow-lg' :
                                                'bg-black/5 text-muted-foreground border-transparent'
                                            }`}>
                                                {order.status.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-10 py-10 text-right">
                                            <Link href={`/dashboard/tailor/orders/${order.id}`} className="inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-ebony text-white font-black text-[10px] uppercase tracking-widest hover:bg-gold hover:text-ebony transition-all shadow-xl">
                                                <span>Refine</span>
                                                <ChevronRight size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} className="py-24 text-center">
                                            <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mx-auto mb-8 opacity-20">
                                                <Package size={32} />
                                            </div>
                                            <p className="text-xl font-bold font-serif italic text-muted-foreground/40">The artisan ledger is currently blank.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <footer className="pt-10 flex flex-col md:flex-row justify-between items-center gap-8 opacity-20 text-[10px] font-black uppercase tracking-[0.4em]">
                    <div className="flex items-center gap-4">
                        <Sparkles size={16} className="text-gold" />
                        <span>Guild Verified Statistics</span>
                    </div>
                    <p>© 2026 Sui Dhaga Artisan Protocols</p>
                </footer>
            </div>
        </div>
    );
}
