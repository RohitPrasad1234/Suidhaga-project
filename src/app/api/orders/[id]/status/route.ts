import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { auth } from '@/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

/**
 * PATCH /api/orders/[id]/status
 * Update order status (tailor/admin only) or payment status
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const orderId = parseInt(id);
        const body = await request.json();
        const { status, payment_status, stripe_payment_intent } = body;

        // Verify order exists
        const [orderRows] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM orders WHERE id = ?',
            [orderId]
        );

        if (orderRows.length === 0) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const order = orderRows[0];
        const userId = parseInt(session.user.id);
        const role = session.user.role;

        // Only admin, assigned tailor, or order owner can update
        if (role !== 'admin' && order.tailor_id !== userId && order.client_id !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Build update query
        const updates: string[] = [];
        const updateParams: any[] = [];

        if (status) {
            // Validate status transition
            const validStatuses = ['PENDING', 'ACCEPTED', 'STITCHING', 'READY_FOR_DELIVERY', 'OUT_FOR_DELIVERY', 'DELIVERED'];
            if (!validStatuses.includes(status)) {
                return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
            }
            updates.push('status = ?');
            updateParams.push(status);
        }

        if (payment_status) {
            const validPaymentStatuses = ['UNPAID', 'PENDING', 'PAID', 'REFUNDED'];
            if (!validPaymentStatuses.includes(payment_status)) {
                return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 });
            }
            updates.push('payment_status = ?');
            updateParams.push(payment_status);
        }

        if (stripe_payment_intent) {
            updates.push('stripe_payment_intent = ?');
            updateParams.push(stripe_payment_intent);
        }

        if (updates.length === 0) {
            return NextResponse.json({ error: 'No updates provided' }, { status: 400 });
        }

        updateParams.push(orderId);

        await pool.execute<ResultSetHeader>(
            `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`,
            updateParams
        );

        return NextResponse.json({ message: 'Order updated successfully' });
    } catch (error: any) {
        console.error("API Order Status Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
