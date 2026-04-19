import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { auth } from '@/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export const dynamic = 'force-dynamic';

/**
 * GET /api/posts
 * Fetch posts with tailor info, images, tags, like counts
 * Supports: ?page=1&limit=12&tailor_id=2
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '12', 10);
        const tailorId = searchParams.get('tailor_id') || '';
        const offset = (page - 1) * limit;

        let query = `SELECT p.*, u.name as tailor_name, u.image as tailor_image,
                        (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) as like_count
                     FROM posts p 
                     LEFT JOIN users u ON p.tailor_id = u.id`;
        const params: any[] = [];

        if (tailorId) {
            query += ' WHERE p.tailor_id = ?';
            params.push(parseInt(tailorId));
        }

        // Count
        const countQ = tailorId
            ? 'SELECT COUNT(*) as total FROM posts WHERE tailor_id = ?'
            : 'SELECT COUNT(*) as total FROM posts';
        const [countRows] = await pool.execute<RowDataPacket[]>(countQ, tailorId ? [parseInt(tailorId)] : []);
        const total = countRows[0]?.total || 0;

        query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [posts] = await pool.execute<RowDataPacket[]>(query, params);

        // Fetch images and tags for each post
        for (const post of posts) {
            const [images] = await pool.execute<RowDataPacket[]>(
                'SELECT image_url FROM post_images WHERE post_id = ? ORDER BY sort_order',
                [post.id]
            );
            post.images = images.map((img: any) => img.image_url);

            const [tags] = await pool.execute<RowDataPacket[]>(
                'SELECT tag FROM post_tags WHERE post_id = ?',
                [post.id]
            );
            post.tags = tags.map((t: any) => t.tag);
        }

        return NextResponse.json({ posts, total, page, limit });
    } catch (error: any) {
        console.error("API Posts GET Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

/**
 * POST /api/posts
 * Create a new portfolio post (tailor only)
 */
export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user || (session.user.role !== 'tailor' && session.user.role !== 'admin')) {
            return NextResponse.json({ error: 'Only tailors can create posts' }, { status: 403 });
        }

        const body = await request.json();
        const { title, content, images, tags } = body;

        if (!title || !content) {
            return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
        }

        const tailorId = parseInt(session.user.id);

        // Create post
        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO posts (tailor_id, title, content) VALUES (?, ?, ?)',
            [tailorId, title, content]
        );

        const postId = result.insertId;

        // Insert images
        if (images && images.length > 0) {
            for (let i = 0; i < images.length; i++) {
                await pool.execute<ResultSetHeader>(
                    'INSERT INTO post_images (post_id, image_url, sort_order) VALUES (?, ?, ?)',
                    [postId, images[i], i]
                );
            }
        }

        // Insert tags
        if (tags && tags.length > 0) {
            for (const tag of tags) {
                await pool.execute<ResultSetHeader>(
                    'INSERT INTO post_tags (post_id, tag) VALUES (?, ?)',
                    [postId, tag]
                );
            }
        }

        return NextResponse.json({ id: postId, message: 'Post created' }, { status: 201 });
    } catch (error: any) {
        console.error("API Posts POST Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
