import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';
import pool from './lib/db';
import bcrypt from 'bcryptjs';
import { RowDataPacket } from 'mysql2';

export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        CredentialsProvider({
            async authorize(credentials) {
                if (!credentials) return null;
                const { email, password } = credentials as { email: string; password: string };

                try {
                    const [rows] = await pool.execute<RowDataPacket[]>(
                        'SELECT id, name, email, password, role FROM users WHERE email = ? AND is_active = 1 LIMIT 1',
                        [email]
                    );

                    if (rows.length === 0) return null;

                    const user = rows[0];
                    const isMatch = await bcrypt.compare(password, user.password);
                    if (!isMatch) return null;

                    return {
                        id: user.id.toString(),
                        name: user.name,
                        email: user.email,
                        role: user.role,
                    };
                } catch (error) {
                    console.error('Auth error:', error);
                    return null;
                }
            },
        }),
    ],
});
