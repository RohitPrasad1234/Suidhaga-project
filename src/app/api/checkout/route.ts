import { NextResponse } from 'next/server';
import stripe from '@/lib/stripe';
import { auth } from '@/auth';
import pool from '@/lib/db';
import { ResultSetHeader } from 'mysql2';

/**
 * POST /api/checkout
 * Creates a Stripe Checkout Session and returns the session URL
 */
export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { items, customer_name, customer_phone, delivery_address } = body;

        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'No items provided' }, { status: 400 });
        }

        // Build Stripe line items from cart items
        const lineItems = items.map((item: any) => ({
            price_data: {
                currency: 'inr',
                product_data: {
                    name: item.name,
                    description: item.category || 'Custom tailored garment',
                    images: item.image?.startsWith('http') ? [item.image] : [],
                },
                unit_amount: Math.round(item.price * 100), // Stripe uses paise (cents)
            },
            quantity: item.quantity,
        }));

        // Add delivery charge
        lineItems.push({
            price_data: {
                currency: 'inr',
                product_data: {
                    name: 'Express Courier & Heritage Tax',
                    description: 'Premium delivery service',
                },
                unit_amount: 40000, // ₹400 in paise
            },
            quantity: 1,
        });

        // Calculate Total
        const totalAmount = items.reduce((sum: number, i: any) => sum + (i.price * i.quantity), 0) + 400; // include delivery

        // Create UNPAID Order in Database
        const [orderResult] = await pool.execute<ResultSetHeader>(
            `INSERT INTO orders (client_id, service_type, price, payment_status, delivery_address) 
             VALUES (?, ?, ?, 'PENDING', ?)`,
            [
                parseInt(session.user.id),
                items.map((i: any) => i.name).join(', '),
                totalAmount,
                delivery_address || 'Address Pending'
            ]
        );
        const orderId = orderResult.insertId;

        // Insert Order Items
        for (const item of items) {
            await pool.execute<ResultSetHeader>(
                `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [orderId, item.id || null, item.name, item.image || '', item.price, item.quantity]
            );
        }

        // Create Stripe Checkout Session
        const checkoutSession = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            billing_address_collection: 'required',
            shipping_address_collection: {
                allowed_countries: ['IN', 'US', 'GB', 'CA', 'AE', 'AU', 'SG']
            },
            line_items: lineItems,
            customer_email: session.user.email || undefined,
            metadata: {
                order_id: orderId.toString(),
            },
            success_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/checkout`,
        });

        return NextResponse.json({ 
            url: checkoutSession.url, 
            sessionId: checkoutSession.id 
        });
    } catch (error: any) {
        console.error("Stripe Checkout Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
