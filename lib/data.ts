import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export type UserRecord = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};

export async function getUserByEmail(email: string): Promise<UserRecord | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const rows = await sql`
    SELECT id, name, email, password_hash, created_at
    FROM users
    WHERE LOWER(email) = ${normalizedEmail}
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) return null;

  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
  };
}