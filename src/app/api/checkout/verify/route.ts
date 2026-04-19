import { NextResponse } from 'next/server';
import stripe from '@/lib/stripe';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

/**
 * POST /api/checkout/verify
 * Verifies a Stripe Checkout session and updates the order status in the database.
 * This is used as a reliable alternative to webhooks for local development.
 */
export async function POST(request: Request) {
    try {
        const { sessionId } = await request.json();

        if (!sessionId) {
            return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
        }

        // 1. Retrieve the session from Stripe
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        
        if (session.payment_status !== 'paid') {
            return NextResponse.json({ error: 'Session is not paid' }, { status: 400 });
        }

        // 2. Extract Order ID from metadata
        const orderId = session.metadata?.order_id;
        if (!orderId) {
            return NextResponse.json({ error: 'Order ID missing in metadata' }, { status: 400 });
        }

        // 3. Check if order is already marked PAID
        const [orders] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM orders WHERE id = ?',
            [orderId]
        );

        if (orders.length === 0) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const order = orders[0];
        const totalAmount = (session.amount_total || 0) / 100;

        // 4. Update Database if status is still PENDING
        if (order.payment_status !== 'PAID') {
            // Update Order
            await pool.execute(
                `UPDATE orders SET payment_status = 'PAID', stripe_session_id = ? WHERE id = ?`,
                [session.id, orderId]
            );

            // Insert into Payments table (Per SRS Requirements)
            await pool.execute<ResultSetHeader>(
                `INSERT INTO payments (payment_date, payment_method, payment_amount, order_id)
                 VALUES (CURDATE(), 1, ?, ?)`,
                [totalAmount, orderId]
            );
            
            console.log(`Order #${orderId} verified and updated manually via Success Page fallback.`);
        }

        return NextResponse.json({ 
            success: true, 
            orderId,
            sessionId: session.id,
            amount: totalAmount
        });

    } catch (error: any) {
        console.error("Verification API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
