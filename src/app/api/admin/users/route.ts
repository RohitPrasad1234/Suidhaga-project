import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { auth } from '@/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/users
 * List all users with pagination, search, role filter (admin only)
 * Supports: ?page=1&limit=20&q=search&role=tailor
 */
export async function GET(request: Request) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '20', 10);
        const q = searchParams.get('q') || '';
        const role = searchParams.get('role') || '';
        const offset = (page - 1) * limit;

        let query = 'SELECT id, name, email, role, location, phone, is_active, created_at FROM users WHERE 1=1';
        let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
        const params: any[] = [];
        const countParams: any[] = [];

        if (q) {
            const searchClause = ' AND (name LIKE ? OR email LIKE ?)';
            query += searchClause;
            countQuery += searchClause;
            params.push(`%${q}%`, `%${q}%`);
            countParams.push(`%${q}%`, `%${q}%`);
        }

        if (role) {
            const roleClause = ' AND role = ?';
            query += roleClause;
            countQuery += roleClause;
            params.push(role);
            countParams.push(role);
        }

        const [countRows] = await pool.execute<RowDataPacket[]>(countQuery, countParams);
        const total = countRows[0]?.total || 0;

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await pool.execute<RowDataPacket[]>(query, params);

        return NextResponse.json({ users: rows, total, page, limit });
    } catch (error: any) {
        console.error("API Admin Users GET Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

/**
 * PATCH /api/admin/users - Update user role or status
 */
export async function PATCH(request: Request) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const body = await request.json();
        const { user_id, role, is_active } = body;

        if (!user_id) {
            return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
        }

        const updates: string[] = [];
        const params: any[] = [];

        if (role) {
            if (!['user', 'tailor', 'admin'].includes(role)) {
                return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
            }
            updates.push('role = ?');
            params.push(role);
        }

        if (is_active !== undefined) {
            updates.push('is_active = ?');
            params.push(is_active ? 1 : 0);
        }

        if (updates.length === 0) {
            return NextResponse.json({ error: 'No updates provided' }, { status: 400 });
        }

        params.push(user_id);
        await pool.execute<ResultSetHeader>(
            `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
            params
        );

        return NextResponse.json({ message: 'User updated successfully' });
    } catch (error: any) {
        console.error("API Admin Users PATCH Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

/**
 * DELETE /api/admin/users - Soft-delete a user
 */
export async function DELETE(request: Request) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('id');

        if (!userId) {
            return NextResponse.json({ error: 'User id required' }, { status: 400 });
        }

        // Soft delete
        await pool.execute<ResultSetHeader>(
            'UPDATE users SET is_active = 0 WHERE id = ?',
            [parseInt(userId)]
        );

        return NextResponse.json({ message: 'User deactivated' });
    } catch (error: any) {
        console.error("API Admin Users DELETE Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
