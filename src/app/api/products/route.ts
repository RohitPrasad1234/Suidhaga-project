import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { auth } from '@/auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/products
 * Supports: ?q=search&category=Suits&page=1&limit=12
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const q = searchParams.get('q') || '';
        const category = searchParams.get('category') || '';
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '20', 10);
        const offset = (page - 1) * limit;

        let query = 'SELECT p.*, u.name as tailor_name FROM products p LEFT JOIN users u ON p.tailor_id = u.id WHERE p.is_active = 1';
        const params: any[] = [];

        // Search filter
        if (q) {
            query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
            params.push(`%${q}%`, `%${q}%`);
        }

        // Category filter
        if (category && category !== 'All') {
            query += ' AND p.category = ?';
            params.push(category);
        }

        // Count total for pagination
        const countQuery = query.replace('SELECT p.*, u.name as tailor_name FROM products p LEFT JOIN users u ON p.tailor_id = u.id', 'SELECT COUNT(*) as total FROM products p');
        const [countRows] = await pool.query<RowDataPacket[]>(countQuery, params);
        const total = countRows[0]?.total || 0;

        // Add sorting and pagination
        query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await pool.query<RowDataPacket[]>(query, params);

        // If no products exist, seed some initial data
        if (total === 0 && !q && !category) {
            const initialProducts = [
                { name: "Signature Navy Suit", description: "Bespoke navy blue suit tailored to perfection using premium Italian wool.", price: 499, image: "/images/suit_design_1.png", category: "Suits", rating: 4.8, reviews: 124, stock: 5 },
                { name: "Royal Golden Sherwani", description: "Exquisite wedding wear with intricate handcrafted gold embroidery.", price: 899, image: "/images/ethnic_wear_1.png", category: "Ethnic", rating: 4.9, reviews: 86, stock: 3 },
                { name: "Summer Floral Dress", description: "Lightweight linen floral dress, custom measured for a perfect summer silhouette.", price: 129, image: "/images/summer_dress_1.png", category: "Dresses", rating: 4.7, reviews: 52, stock: 12 },
                { name: "Egyptian Cotton Formal", description: "Crisp white formal shirt made from high-grade long-staple Egyptian cotton.", price: 79, image: "/images/formal_shirt_1.png", category: "Shirts", rating: 4.6, reviews: 210, stock: 25 }
            ];

            for (const p of initialProducts) {
                await pool.execute<ResultSetHeader>(
                    'INSERT INTO products (name, description, price, image, category, rating, reviews, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [p.name, p.description, p.price, p.image, p.category, p.rating, p.reviews, p.stock]
                );
            }

            const [seeded] = await pool.execute<RowDataPacket[]>(
                'SELECT p.*, u.name as tailor_name FROM products p LEFT JOIN users u ON p.tailor_id = u.id WHERE p.is_active = 1 ORDER BY p.created_at DESC'
            );
            return NextResponse.json({ products: seeded, total: seeded.length, page: 1, limit });
        }

        return NextResponse.json({ products: rows, total, page, limit });
    } catch (error: any) {
        console.error("API Products Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

/**
 * POST /api/products - Create a new product (admin/tailor only)
 */
export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== 'admin' && session.user.role !== 'tailor')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, description, price, image, category, stock } = body;
        
        // Inherit tailor ID directly from token if they are a tailor. Admin can specify.
        const tailor_id = session.user.role === 'tailor' ? session.user.id : (body.tailor_id || null);

        if (!name || !description || !price || !image || !category) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO products (name, description, price, image, category, tailor_id, stock) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, description, price, image, category, tailor_id, stock || 10]
        );

        return NextResponse.json({ id: result.insertId, message: 'Product created' }, { status: 201 });
    } catch (error: any) {
        console.error("API Create Product Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
