import postgres from 'postgres'

const sql = postgres(process.env.DATABASE_URL!, { ssl: 'require' })

export async function initDb() {
  await sql`
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      loja TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `
  // Seed admins if table is empty
  const count = await sql`SELECT COUNT(*) FROM usuarios`
  if (Number(count[0].count) === 0) {
    const admins = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean)
    for (const email of admins) {
      await sql`
        INSERT INTO usuarios (email, loja, role)
        VALUES (${email.trim().toLowerCase()}, '*', 'admin')
        ON CONFLICT (email) DO NOTHING
      `
    }
  }
}

export async function getUsuario(email: string) {
  const rows = await sql`
    SELECT * FROM usuarios WHERE email = ${email.toLowerCase()}
  `
  return rows[0] || null
}

export async function getAllUsuarios() {
  return sql`SELECT id, email, loja, role, created_at FROM usuarios ORDER BY created_at DESC`
}

export async function upsertUsuario(email: string, loja: string, role: string) {
  return sql`
    INSERT INTO usuarios (email, loja, role)
    VALUES (${email.toLowerCase()}, ${loja}, ${role})
    ON CONFLICT (email) DO UPDATE SET loja = ${loja}, role = ${role}
  `
}

export async function deleteUsuario(id: number) {
  return sql`DELETE FROM usuarios WHERE id = ${id}`
}

export default sql
