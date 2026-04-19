"use server";

import pool from "@/lib/db";
import bcrypt from "bcryptjs";
import { RowDataPacket, ResultSetHeader } from "mysql2";

export async function registerUser(formData: FormData) {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = (formData.get("role") as string) || "user";

    // Validation
    if (!email || !password || !name) {
        return { error: "Please fill all fields" };
    }

    if (password.length < 8) {
        return { error: "Password must be at least 8 characters" };
    }

    if (!['user', 'tailor'].includes(role)) {
        return { error: "Invalid role selected" };
    }

    try {
        console.log(`[Registration] Attempting to register user: ${email} with role: ${role}`);
        
        // Check if user already exists
        const [existing] = await pool.execute<RowDataPacket[]>(
            'SELECT id FROM users WHERE email = ? LIMIT 1',
            [email]
        );

        if (existing.length > 0) {
            console.warn(`[Registration] User registration failed: Email ${email} already exists`);
            return { error: "User already exists with this email" };
        }

        // Hash password with bcrypt cost 12
        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert new user
        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, role]
        );

        if (result.affectedRows === 1) {
            console.log(`[Registration] Success: User ${email} (ID: ${result.insertId}) successfully registered`);
            return { success: true };
        } else {
            throw new Error("Failed to insert user into database");
        }
    } catch (error: any) {
        console.error("Critical Registration Error:", error);
        return { error: `Internal registration failure: ${error.message || "Unknown error"}` };
    }
}
