import { auth } from "@/auth";
import pool from "@/lib/db";
import { RowDataPacket } from "mysql2";
import Link from "next/link";
import { 
    Package, Truck, Check, Clock, Scissors, ShoppingBag, 
    ShieldCheck, PhoneCall, Download, FileText, ChevronRight, 
    User as LucideUser, CreditCard, Sparkles 
} from "lucide-react";

const OrderTimeline = ({ status }: { status: string }) => {
    const steps = [
        { name: 'Ordered', icon: Clock, targetStatus: 'PENDING' },
        { name: 'Tailoring', icon: Scissors, targetStatus: 'STITCHING' },
        { name: 'Ready', icon: ShoppingBag, targetStatus: 'READY_FOR_DELIVERY' },
        { name: 'Dispatched', icon: Truck, targetStatus: 'OUT_FOR_DELIVERY' },
        { name: 'Delivered', icon: Check, targetStatus: 'DELIVERED' },
    ];

    const statusMap: Record<string, number> = {
        'PENDING': 0,
        'ACCEPTED': 0,
        'STITCHING': 1,
        'READY_FOR_DELIVERY': 2,
        'OUT_FOR_DELIVERY': 3,
        'DELIVERED': 4
    };

    const currentStep = statusMap[status] || 0;

    return (
        <div className="flex items-center justify-between w-full max-w-md py-6">
            {steps.map((step, idx) => (
                <div key={step.name} className="flex flex-col items-center gap-3 relative">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 ${
                        idx <= currentStep 
                        ? 'bg-gold text-ebony shadow-[0_0_20px_rgba(212,175,55,0.4)]' 
                        : 'bg-black/5 text-muted-foreground opacity-30'
                    }`}>
                        <step.icon size={16} />
                    </div>
                    <span className={`text-[8px] font-black uppercase tracking-[0.2em] ${idx <= currentStep ? 'text-ebony' : 'text-muted-foreground/40'}`}>{step.name}</span>
                    {idx < steps.length - 1 && (
                        <div className={`absolute left-full top-5 w-16 h-[1px] -translate-x-1/2 -z-10 ${idx < currentStep ? 'bg-gold' : 'bg-black/5'}`} />
                    )}
                </div>
            ))}
        </div>
    );
}

export default async function UserDashboard() {
    const session = await auth();
    if (!session) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-10 text-center">
            <div className="w-24 h-24 bg-gold/10 rounded-full flex items-center justify-center border border-gold/20">
                <ShieldCheck size={48} className="text-gold" />
            </div>
            <div className="space-y-4">
                <h2 className="text-5xl font-bold tracking-tighter font-serif italic">Access Reserved.</h2>
                <p className="text-muted-foreground text-lg max-w-md mx-auto">Please identify your artisan signature to access your heritage collection.</p>
            </div>
            <Link href="/login" className="btn-premium px-12 py-5 text-lg">Sign In Path</Link>
        </div>
    );

    const userId = parseInt(session.user.id);

    // Fetch orders with tailor info
    const [orders] = await pool.execute<RowDataPacket[]>(
        `SELECT o.*, t.name as tailor_name, t.email as tailor_email, t.phone as tailor_phone
         FROM orders o 
         LEFT JOIN users t ON o.tailor_id = t.id 
         WHERE o.client_id = ? 
         ORDER BY o.created_at DESC`,
        [userId]
    );

    // Fetch order items for each order
    for (const order of orders) {
        const [items] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM order_items WHERE order_id = ?',
            [order.id]
        );
        
        if (items.length === 0) {
            order.items = [
                {
                    product_name: order.service_type || 'Artisan Creation',
                    product_image: '/images/suit_design_1.png',
                    price: order.price || 0,
                    quantity: 1
                }
            ];
        } else {
            order.items = items;
        }
    }

    const mockOrder = {
        id: 'DEMO-721',
        service_type: 'Heritage Bandhgala Coat',
        status: 'STITCHING',
        price: 8500,
        tailor_name: 'Master Anwar Qureshi',
        tailor_phone: '+91 98765 43210',
        created_at: new Date()
    };

    const displayOrders = orders.length > 0 ? orders : [mockOrder];

    return (
        <div className="space-y-20">
            {/* Architectural Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 pb-16 border-b border-black/5">
                <div className="max-w-2xl space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-gold/10 to-accent/10 border border-gold/20 text-[10px] font-black uppercase tracking-[0.3em]">
                        <Sparkles size={14} className="text-gold" />
                        <span className="bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text">The Artisan Portal</span>
                    </div>
                    <h2 className="text-6xl md:text-7xl font-bold tracking-tighter leading-none italic font-serif">Registry.</h2>
                    <p className="text-xl text-muted-foreground font-medium leading-relaxed italic">
                        Track the lifecycle of your handcrafted commissions and manage your heritage acquisition diary.
                    </p>
                </div>
                
                <div className="flex gap-6">
                    <div className="px-8 py-6 min-w-[140px] bg-white/50 rounded-3xl border border-black/5 shadow-xl text-center flex flex-col justify-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Commission<br/>Active</span>
                        <span className="text-4xl font-bold font-serif italic text-ebony mt-2">{displayOrders.filter((o: any) => o.status !== 'DELIVERED').length}</span>
                    </div>
                    <div className="px-8 py-6 min-w-[140px] bg-ebony text-white rounded-3xl shadow-[0_20px_50px_hsla(var(--primary),0.3)] text-center flex flex-col justify-center gap-2 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/20 blur-[50px] rounded-full" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 relative z-10">Heritage<br/>Points</span>
                        <span className="text-4xl font-bold font-serif bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text relative z-10 mt-2">1,240</span>
                    </div>
                </div>
            </div>

            {/* Active Orders Section */}
            <div className="space-y-12">
                <div className="flex items-center justify-between">
                    <h3 className="text-3xl font-bold font-serif flex items-center gap-4 italic tracking-tight">
                        <Package size={28} className="text-gold" />
                        In-Progress Crafts
                    </h3>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
                         <Clock size={14} />
                         <span>Syncronizing Cycle</span>
                    </div>
                </div>

                <div className="space-y-10">
                    {displayOrders.map((order: any) => (
                        <div key={order.id} className="card-artisan p-0 rounded-[3rem] overflow-hidden bg-white/40 border border-black/5 hover:bg-white/60">
                            <div className="flex flex-col xl:flex-row">
                                <div className="flex-1 p-12 lg:p-16 space-y-10">
                                    <div className="flex flex-wrap items-center gap-6">
                                        <span className="px-5 py-2 rounded-2xl bg-gold text-ebony text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">Order Initialized</span>
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Archival Ref: <span className="text-ebony">#{order.id.toString().slice(-6).toUpperCase()}</span></p>
                                    </div>
                                    
                                    <h4 className="text-2xl md:text-3xl font-bold font-serif tracking-tight leading-tight italic">{order.service_type}</h4>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                        <div className="p-6 rounded-3xl bg-black/[0.03] border border-black/5 space-y-3">
                                            <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60 block">Assigned Artisan</span>
                                            <div className="flex items-center gap-3 text-sm font-bold text-ebony">
                                                <LucideUser size={16} className="text-gold" />
                                                <span>{order.tailor_name || 'Guild Unassigned'}</span>
                                            </div>
                                        </div>
                                        <div className="p-6 rounded-3xl bg-black/[0.03] border border-black/5 space-y-3">
                                            <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60 block">Expected Arrival</span>
                                            <div className="flex items-center gap-3 text-sm font-bold text-ebony">
                                                <Clock size={16} className="text-gold" />
                                                <span>4 Delivery Cycles</span>
                                            </div>
                                        </div>
                                        <div className="p-6 rounded-3xl bg-black/[0.03] border border-black/5 space-y-3">
                                            <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60 block">Commission Total</span>
                                            <div className="flex items-center gap-3 text-sm font-bold text-ebony">
                                                <CreditCard size={16} className="text-gold" />
                                                <span className="text-lg">₹{(order.price || 0).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="w-full xl:w-[480px] p-12 lg:p-16 glass xl:border-l border-t xl:border-t-0 border-black/5 flex flex-col items-center justify-center gap-12 text-center">
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gold">Staging Protocol</p>
                                        <OrderTimeline status={order.status} />
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                                        <a href={`tel:${order.tailor_phone || '+910000000000'}`} className="btn-premium py-5 px-8 text-[10px] flex items-center justify-center gap-3 rounded-[1.5rem] bg-ebony">
                                            <PhoneCall size={20} />
                                            <span>Atelier Comms</span>
                                        </a>
                                        <button className="flex items-center justify-center gap-3 px-8 py-5 rounded-[1.5rem] border-2 border-ebony text-ebony font-black text-[10px] uppercase tracking-widest hover:bg-ebony hover:text-white transition-all shadow-xl">
                                            <FileText size={20} />
                                            <span>Ledger</span>
                                        </button>
                                        <button className="sm:col-span-2 py-5 rounded-[1.5rem] bg-gold/10 text-gold flex items-center justify-center gap-4 hover:bg-gold hover:text-ebony transition-all shadow-inner font-black text-[10px] uppercase tracking-[0.2em]">
                                            <Download size={20} />
                                            <span>Download Heritage Certificate</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Archive History */}
            <div className="pt-32 border-t border-black/5">
                <header className="flex items-center justify-between mb-16">
                    <div className="space-y-4 text-center lg:text-left">
                        <h3 className="text-4xl font-bold font-serif tracking-tighter italic bg-gradient-to-r from-gold to-accent text-transparent bg-clip-text">Acquisition History.</h3>
                        <p className="text-muted-foreground text-sm font-medium italic">Your archival collection of verified artisan creations.</p>
                    </div>
                </header>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {[1, 2].map((i) => (
                        <div key={i} className="card-artisan p-10 flex flex-col gap-8 group">
                            <div className="flex justify-between items-start">
                                <span className="bg-green-500/10 text-green-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-green-500/10 shadow-inner">Delivered Protocol</span>
                                <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-widest">#ACQ-202{i}X</span>
                            </div>
                            <h4 className="text-3xl font-bold font-serif leading-none tracking-tight">Custom Ethnic Sherwani</h4>
                            <div className="flex justify-between items-end pt-6 border-t border-black/5">
                                <div className="space-y-2">
                                    <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest leading-none">Archival Value</p>
                                    <p className="text-3xl font-bold font-serif text-ebony">₹12,450</p>
                                </div>
                                <button className="w-12 h-12 rounded-2xl bg-gold/10 text-gold flex items-center justify-center hover:bg-gold hover:text-ebony transition-all shadow-xl">
                                    <Download size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
