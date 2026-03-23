'use client'

import { useState, useEffect } from 'react'
import { ALL_STORES } from '@/lib/config'

type Usuario = {
  id: number
  email: string
  loja: string
  role: string
  created_at: string
}

type Session = { email: string; role: string }

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [authError, setAuthError] = useState('')
  const [emailInput, setEmailInput] = useState('')

  const [users, setUsers] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(false)

  // Form state
  const [form, setForm] = useState({ email: '', loja: ALL_STORES[0], role: 'user' })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem('cabeceiras_user')
    if (saved) {
      const u = JSON.parse(saved)
      if (u.role === 'admin') setSession(u)
      else setAuthError('Acesso restrito a administradores.')
    }
  }, [])

  useEffect(() => {
    if (session) fetchUsers()
  }, [session])

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    setAuthError('')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput.trim() }),
    })
    const data = await res.json()
    if (!res.ok || data.role !== 'admin') {
      setAuthError('Acesso restrito a administradores.')
      return
    }
    setSession(data)
    sessionStorage.setItem('cabeceiras_user', JSON.stringify(data))
  }

  async function fetchUsers() {
    setLoading(true)
    const res = await fetch('/api/users', {
      headers: { 'x-admin-email': session!.email },
    })
    const data = await res.json()
    setUsers(data)
    setLoading(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    if (!form.email) { setFormError('Email obrigatório'); return }
    setSaving(true)
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-email': session!.email },
      body: JSON.stringify(form),
    })
    if (!res.ok) { setFormError('Erro ao guardar'); setSaving(false); return }
    setForm({ email: '', loja: ALL_STORES[0], role: 'user' })
    setSaving(false)
    fetchUsers()
  }

  async function handleDelete(id: number, email: string) {
    if (!confirm(`Remover ${email}?`)) return
    await fetch('/api/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-admin-email': session!.email },
      body: JSON.stringify({ id }),
    })
    fetchUsers()
  }

  function handleEdit(u: Usuario) {
    setForm({ email: u.email, loja: u.loja, role: u.role })
  }

  // Auth gate
  if (!session) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-logo">
            <img src="/logo.jpg" alt="Cabeceiras" className="login-logo-img" />
            <h1>Admin</h1>
            <p>Área restrita</p>
          </div>
          <form onSubmit={handleAuth}>
            <label>Email de administrador</label>
            <input
              type="email"
              placeholder="admin@cabeceiras.pt"
              value={emailInput}
              onChange={e => setEmailInput(e.target.value)}
              autoFocus
            />
            {authError && <p className="error">{authError}</p>}
            <button type="submit" className="btn-primary">Entrar</button>
          </form>
          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <a href="/" style={{ fontSize: '0.8rem', color: '#6b6b6b' }}>Voltar ao chat</a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-shell">
      <header className="topbar">
        <span className="topbar-brand">
          <img src="/logo.jpg" alt="" className="topbar-logo" />
          Cabeceiras · Admin
        </span>
        <div className="topbar-right">
          <a href="/" className="btn-logout">Voltar ao chat</a>
        </div>
      </header>

      <div className="admin-body">
        {/* Add / Edit form */}
        <div className="admin-card">
          <h2>Adicionar / Editar utilizador</h2>
          <form onSubmit={handleSave} className="admin-form">
            <div className="admin-form-row">
              <div className="admin-field">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="nome@cabeceiras.pt"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label>Loja</label>
                <select value={form.loja} onChange={e => setForm(f => ({ ...f, loja: e.target.value }))}>
                  <option value="*">Todas as lojas</option>
                  {ALL_STORES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>Perfil</label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="user">Utilizador</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <button type="submit" className="btn-primary admin-btn" disabled={saving}>
                {saving ? 'A guardar...' : 'Guardar'}
              </button>
            </div>
            {formError && <p className="error">{formError}</p>}
          </form>
        </div>

        {/* Users table */}
        <div className="admin-card">
          <h2>Utilizadores ({users.length})</h2>
          {loading ? (
            <p style={{ color: '#6b6b6b', fontSize: '0.9rem' }}>A carregar...</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Loja</th>
                  <th>Perfil</th>
                  <th>Criado em</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.loja === '*' ? 'Todas' : u.loja}</td>
                    <td>
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString('pt-PT')}</td>
                    <td className="admin-actions">
                      <button onClick={() => handleEdit(u)} className="btn-edit">Editar</button>
                      <button onClick={() => handleDelete(u.id, u.email)} className="btn-delete">Remover</button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: '#6b6b6b' }}>Nenhum utilizador</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
