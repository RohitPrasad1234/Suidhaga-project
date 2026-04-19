import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { auth } from '@/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

/**
 * POST /api/posts/[id]/like - Toggle like on a post
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const postId = parseInt(id);
        const userId = parseInt(session.user.id);

        // Check if already liked
        const [existing] = await pool.execute<RowDataPacket[]>(
            'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );

        if (existing.length > 0) {
            // Unlike
            await pool.execute<ResultSetHeader>(
                'DELETE FROM post_likes WHERE post_id = ? AND user_id = ?',
                [postId, userId]
            );
            return NextResponse.json({ liked: false, message: 'Post unliked' });
        } else {
            // Like
            await pool.execute<ResultSetHeader>(
                'INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)',
                [postId, userId]
            );
            return NextResponse.json({ liked: true, message: 'Post liked' });
        }
    } catch (error: any) {
        console.error("API Post Like Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
