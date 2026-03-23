import { NextRequest, NextResponse } from 'next/server'
import { getUsuario, initDb } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    await initDb()
    const { email } = await req.json()
    if (!email) return NextResponse.json({ error: 'Email obrigatório' }, { status: 400 })

    const user = await getUsuario(email.trim().toLowerCase())
    if (!user) return NextResponse.json({ error: 'Email não reconhecido' }, { status: 401 })

    return NextResponse.json({
      email: user.email,
      loja: user.loja,
      role: user.role,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
