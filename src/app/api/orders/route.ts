import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { auth } from '@/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export const dynamic = 'force-dynamic';

/**
 * GET /api/orders
 * Returns orders for the current authenticated user (client or tailor)
 * Supports: ?page=1&limit=10&status=PENDING
 */
export async function GET(request: Request) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '10', 10);
        const status = searchParams.get('status') || '';
        const offset = (page - 1) * limit;

        const userId = parseInt(session.user.id);
        const role = session.user.role;

        let query: string;
        let countQuery: string;
        const params: any[] = [];
        const countParams: any[] = [];

        if (role === 'admin') {
            // Admin sees all orders
            query = `SELECT o.*, 
                        c.name as client_name, c.email as client_email,
                        t.name as tailor_name, t.email as tailor_email
                     FROM orders o 
                     LEFT JOIN users c ON o.client_id = c.id 
                     LEFT JOIN users t ON o.tailor_id = t.id`;
            countQuery = 'SELECT COUNT(*) as total FROM orders o';
        } else if (role === 'tailor') {
            // Tailor sees orders assigned to them
            query = `SELECT o.*, 
                        c.name as client_name, c.email as client_email, c.phone as client_phone
                     FROM orders o 
                     LEFT JOIN users c ON o.client_id = c.id 
                     WHERE o.tailor_id = ?`;
            countQuery = 'SELECT COUNT(*) as total FROM orders o WHERE o.tailor_id = ?';
            params.push(userId);
            countParams.push(userId);
        } else {
            // User sees their own orders
            query = `SELECT o.*, 
                        t.name as tailor_name, t.email as tailor_email, t.phone as tailor_phone
                     FROM orders o 
                     LEFT JOIN users t ON o.tailor_id = t.id 
                     WHERE o.client_id = ?`;
            countQuery = 'SELECT COUNT(*) as total FROM orders o WHERE o.client_id = ?';
            params.push(userId);
            countParams.push(userId);
        }

        // Status filter
        if (status) {
            const statusClause = role === 'admin' ? ' WHERE o.status = ?' : ' AND o.status = ?';
            query += statusClause;
            countQuery += statusClause;
            params.push(status);
            countParams.push(status);
        }

        const [countRows] = await pool.execute<RowDataPacket[]>(countQuery, countParams);
        const total = countRows[0]?.total || 0;

        query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await pool.execute<RowDataPacket[]>(query, params);

        // Fetch order items for each order
        for (const order of rows) {
            const [items] = await pool.execute<RowDataPacket[]>(
                'SELECT * FROM order_items WHERE order_id = ?',
                [order.id]
            );
            
            if (items.length === 0) {
                // Static Item Fallback as requested
                order.items = [
                    {
                        product_name: order.service_type || 'Custom Heritage Piece',
                        product_image: '/images/suit_design_1.png',
                        price: order.price || 0.00,
                        quantity: 1
                    }
                ];
                console.log(`[API Orders] Applied static item fallback for order ID: ${order.id}`);
            } else {
                order.items = items;
            }
        }

        return NextResponse.json({ orders: rows, total, page, limit });
    } catch (error: any) {
        console.error("API Orders GET Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

/**
 * POST /api/orders
 * Create a new order with items (called from checkout)
 */
export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            items, // Array of { product_id, product_name, product_image, price, quantity }
            service_type,
            delivery_address,
            customer_name,
            customer_phone,
            tailor_id,
            total_price,
            stripe_session_id,
        } = body;

        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'No items in order' }, { status: 400 });
        }

        const clientId = parseInt(session.user.id);

        const orderTotalOutput = total_price || items.reduce((sum: number, i: any) => sum + (i.price * i.quantity), 0);

        // Create order (Updated to match SRS constraints)
        const [orderResult] = await pool.execute<ResultSetHeader>(
            `INSERT INTO orders (client_id, tailor_id, service_type, price, delivery_address, stripe_session_id, payment_status) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                clientId,
                tailor_id || null,
                service_type || items.map((i: any) => i.product_name).join(', '),
                orderTotalOutput,
                delivery_address || 'Address Pending',
                stripe_session_id || null,
                stripe_session_id ? 'PENDING' : 'UNPAID'
            ]
        );

        if (orderResult.affectedRows === 0) {
            throw new Error("Failed to create order record in database");
        }

        const orderId = orderResult.insertId;

        // Create order items
        for (const item of items) {
            const [itemResult] = await pool.execute<ResultSetHeader>(
                `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [orderId, item.product_id || null, item.product_name, item.product_image || '', item.price, item.quantity]
            );
            if (itemResult.affectedRows === 0) {
                console.warn(`[API Orders] Warning: Failed to insert item ${item.product_name} for order ${orderId}`);
            }
        }

        // Create Official Payment Record matching SRS Constraints
        await pool.execute<ResultSetHeader>(
             `INSERT INTO payments (payment_date, payment_method, payment_amount, order_id)
              VALUES (CURDATE(), ?, ?, ?)`,
             [
                 1, // 1 denotes Stripe integration
                 orderTotalOutput,
                 orderId
             ]
        );

        console.log(`[API Orders] Success: Order ${orderId} created for client ${clientId}`);
        return NextResponse.json({ id: orderId, message: 'Order created successfully' }, { status: 201 });
    } catch (error: any) {
        console.error("CRITICAL API Orders POST Error:", error);
        return NextResponse.json({ error: `Order creation failed: ${error.message}` }, { status: 500 });
    }
}
