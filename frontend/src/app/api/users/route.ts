import { NextRequest, NextResponse } from 'next/server'
import { getAllUsuarios, upsertUsuario, deleteUsuario, getUsuario } from '@/lib/db'

async function isAdmin(req: NextRequest) {
  const adminEmail = req.headers.get('x-admin-email')
  if (!adminEmail) return false
  const user = await getUsuario(adminEmail)
  return user?.role === 'admin'
}

// GET /api/users — list all users
export async function GET(req: NextRequest) {
  if (!await isAdmin(req)) return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
  const users = await getAllUsuarios()
  return NextResponse.json(users)
}

// POST /api/users — create or update user
export async function POST(req: NextRequest) {
  if (!await isAdmin(req)) return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
  const { email, loja, role } = await req.json()
  if (!email || !loja) return NextResponse.json({ error: 'Email e loja obrigatórios' }, { status: 400 })
  await upsertUsuario(email, loja, role || 'user')
  return NextResponse.json({ ok: true })
}

// DELETE /api/users — remove user
export async function DELETE(req: NextRequest) {
  if (!await isAdmin(req)) return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 })
  await deleteUsuario(id)
  return NextResponse.json({ ok: true })
}
