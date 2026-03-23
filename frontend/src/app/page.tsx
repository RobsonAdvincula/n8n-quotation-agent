'use client'

import { useState, useRef, useEffect } from 'react'
import { ALL_STORES, PRODUCT_CATEGORIES, N8N_WEBHOOK_URL } from '@/lib/config'

type Message = {
  id: string
  role: 'user' | 'agent'
  text: string
  time: string
}

type UserSession = {
  email: string
  loja: string   // '*' = todas as lojas
  role: string
}

function getTime() {
  return new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
}

function genId() {
  return Math.random().toString(36).slice(2) + Date.now()
}

function getStores(loja: string) {
  return loja === '*' ? ALL_STORES : [loja]
}

export default function Home() {
  const [email, setEmail] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [user, setUser] = useState<UserSession | null>(null)

  const [selectedStore, setSelectedStore] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(PRODUCT_CATEGORIES[0].tag)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(genId)

  const chatRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const saved = sessionStorage.getItem('cabeceiras_user')
    if (saved) {
      const u = JSON.parse(saved) as UserSession
      setUser(u)
      setSelectedStore(getStores(u.loja)[0])
    }
  }, [])

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoginLoading(true)
    setLoginError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { setLoginError(data.error || 'Erro ao entrar'); return }
      const u: UserSession = data
      setUser(u)
      setSelectedStore(getStores(u.loja)[0])
      sessionStorage.setItem('cabeceiras_user', JSON.stringify(u))
    } catch {
      setLoginError('Erro de ligação. Tente novamente.')
    } finally {
      setLoginLoading(false)
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('cabeceiras_user')
    setUser(null)
    setMessages([])
    setEmail('')
  }

  async function sendMessage() {
    const text = input.trim()
    if (!text || loading) return

    const chatInput = `${selectedCategory} ${text}`
    const userMsg: Message = { id: genId(), role: 'user', text, time: getTime() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatInput, sessionId, loja: selectedStore }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const outputText = data.output || data.response || JSON.stringify(data)
      setMessages(prev => [...prev, { id: genId(), role: 'agent', text: outputText, time: getTime() }])
    } catch {
      setMessages(prev => [...prev, { id: genId(), role: 'agent', text: 'Erro ao contactar o agente. Tente novamente.', time: getTime() }])
    } finally {
      setLoading(false)
      textareaRef.current?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  // LOGIN
  if (!user) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-logo">
            <img src="/logo.jpg" alt="Cabeceiras" className="login-logo-img" />
            <h1>Cabeceiras</h1>
            <p>Backoffice de Orçamentos</p>
          </div>
          <form onSubmit={handleLogin}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="nome@cabeceiras.pt"
              value={email}
              onChange={e => { setEmail(e.target.value); setLoginError('') }}
              autoFocus
            />
            {loginError && <p className="error">{loginError}</p>}
            <button type="submit" className="btn-primary" disabled={loginLoading}>
              {loginLoading ? 'A entrar...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  const stores = getStores(user.loja)

  return (
    <div className="app-shell">
      <header className="topbar">
        <span className="topbar-brand">
          <img src="/logo.jpg" alt="" className="topbar-logo" />
          Cabeceiras · Orçamentos
        </span>
        <div className="topbar-right">
          {user.role === 'admin' && (
            <a href="/admin" className="btn-admin">Admin</a>
          )}
          <span className="topbar-user">{user.email}</span>
          <button className="btn-logout" onClick={handleLogout}>Sair</button>
        </div>
      </header>

      <div className="controls-bar">
        <span className="controls-label">Loja</span>
        <select value={selectedStore} onChange={e => { setSelectedStore(e.target.value); setMessages([]) }}>
          {stores.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="controls-label">Produto</span>
        <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
          {PRODUCT_CATEGORIES.map(c => <option key={c.tag} value={c.tag}>{c.label}</option>)}
        </select>
      </div>

      <div className="chat-area" ref={chatRef}>
        {messages.length === 0 && !loading && (
          <div className="chat-empty">
            <div className="icon">💬</div>
            <p>Escreva o pedido de orçamento abaixo</p>
          </div>
        )}
        {messages.map(msg => (
          <div key={msg.id} className={`message ${msg.role}`}>
            <span className="message-meta">{msg.role === 'user' ? 'Você' : 'Agente AI'} · {msg.time}</span>
            <div className="bubble">{msg.text}</div>
          </div>
        ))}
        {loading && (
          <div className="message agent">
            <span className="message-meta">Agente AI</span>
            <div className="agent bubble bubble-loading"><span /><span /><span /></div>
          </div>
        )}
      </div>

      <div className="input-area">
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder={`Pedido de orçamento — ${PRODUCT_CATEGORIES.find(c => c.tag === selectedCategory)?.label}...`}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button className="btn-send" onClick={sendMessage} disabled={!input.trim() || loading}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      <div className="footer-wp">
        <span>by</span>
        <img src="/wp-logo.svg" alt="Wise Pirates" className="footer-wp-logo" />
      </div>
    </div>
  )
}
