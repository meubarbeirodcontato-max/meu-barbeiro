'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ClientCard, type Client } from '@/components/ClientCard'
import { Trophy, Info } from 'lucide-react'

// ── Icons ──────────────────────────────────────────────────────────────────
function ScissorsCombIcon() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="header-icon"
    >
      <path
        d="M6 6l12 12m0-12L6 18M3 3h4l2 2h4l2-2h4v4l-2 2v4l2 2v4h-4l-2-2h-4l-2 2H3v-4l2-2V9L3 7V3z"
        opacity="0.8"
      />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="search-icon"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

// ── Main Page Component ────────────────────────────────────────────────────
export default function HomePage() {
  const router = useRouter()
  const supabase = createClient()

  const [clients, setClients] = useState<Client[]>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('cache_clients')
      return cached ? JSON.parse(cached) : []
    }
    return []
  })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(() => {
    if (typeof window !== 'undefined') {
      return !localStorage.getItem('cache_clients')
    }
    return true
  })
  const [barbeiroId, setBarbeiroId] = useState<string | null>(null)
  const [barberName, setBarberName] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('cache_barber_name') || 'Cavalheiro'
    }
    return 'Cavalheiro'
  })

  useEffect(() => {
    const fetchClients = async () => {
      const hasCache = typeof window !== 'undefined' && !!localStorage.getItem('cache_clients')
      if (!hasCache) {
        setLoading(true)
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      setBarbeiroId(user.id)

      // Fetch Barber details
      const { data: barberData } = await supabase
        .from('barbeiros')
        .select('nome')
        .eq('id', user.id)
        .single()

      if (barberData?.nome) {
        setBarberName(barberData.nome)
        localStorage.setItem('cache_barber_name', barberData.nome)
      }

      // Fetch clients only registered by this barber and not soft-deleted
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .eq('barbeiro_id', user.id)
        .eq('lixeira', false)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Erro ao buscar clientes:', error)
      } else if (data) {
        // Map database schema to expected Client interface
        const mappedClients: Client[] = data.map((c, index) => {
          // Calculate days since client was registered as a fallback for last cut
          const createdDate = new Date(c.created_at)
          const diffTime = Math.abs(Date.now() - createdDate.getTime())
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

          return {
            id: c.id,
            name: c.nome,
            phone: c.telefone,
            lastCutDaysAgo: diffDays || 1, // default to 1 day if registered today
            skinTone: index % 2 === 0 ? 'light' : 'medium',
            estilo_preferido: c.estilo_preferido,
          }
        })
        setClients(mappedClients)
        localStorage.setItem('cache_clients', JSON.stringify(mappedClients))
      }
      setLoading(false)
    }

    fetchClients()
  }, [router, supabase])

  const handleOferecerServico = async (client: Client) => {
    try {
      const response = await fetch('https://n8n-n8n.6jcwzd.easypanel.host/webhook-test/oferecer-servico', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          numero_cliente: client.phone || '',
          nome_cliente: client.name || '',
          id_vendedor: barbeiroId || '',
          nome_vendedor: barberName || '',
        }),
      })

      if (!response.ok) {
        throw new Error('Erro ao disparar webhook do n8n.')
      }
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Erro ao oferecer serviço.')
      throw err
    }
  }

  const filteredClients = clients.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="app-container">
      <div className="content-wrapper">
        <header className="header-row">
          <h1 className="page-title">Seus Clientes</h1>
          <ScissorsCombIcon />
        </header>

        {/* Gamified Club Progress Banner (Inspired by Attachment) */}
        <div className="app-card p-4.5 mb-6 relative overflow-hidden">
          <div className="flex items-center justify-between relative z-10">
            {/* Left side: Club & Progress info */}
            <div className="flex-1 mr-4">
              <div className="flex items-center gap-2 mb-2 text-[var(--text-muted)]">
                <span className="text-[11px] text-[var(--brand-green-dark)] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <Trophy size={12} className="text-[var(--brand-gold)]" />
                  Prêmios de Elite
                </span>
                <button
                  title="Meta de 100 Clientes cadastrados para atingir o Nível Diamante"
                  className="text-[var(--text-muted)] hover:text-[var(--brand-green)] transition-colors"
                >
                  <Info size={12} />
                </button>
                <span className="text-xs font-extrabold text-[var(--text-main)] ml-auto font-mono">
                  {clients.length} <span className="text-[var(--text-muted)]">/</span> 100
                </span>
              </div>

              {/* Premium Progress Bar */}
              <div className="app-progress-track">
                <div
                  className="app-progress-fill"
                  style={{ width: `${Math.min((clients.length / 100) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Right side: Barber profile (Initial style) */}
            <div className="flex items-center gap-3 border-l border-[var(--border-light)] pl-4 min-w-[120px]">
              <div className="text-right">
                <h4 className="text-[var(--text-main)] text-xs font-extrabold truncate max-w-[85px]">
                  {barberName.split(' ')[0]}
                </h4>
                <p className="text-[9px] text-[var(--text-muted)] uppercase tracking-widest font-bold">
                  Barbeiro
                </p>
              </div>
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center border border-white/10 shadow-md transform hover:rotate-12 transition-transform duration-350"
                style={{ background: 'var(--progress-gradient)' }}
              >
                <span className="text-[var(--text-main)] font-extrabold text-sm uppercase">
                  {barberName.charAt(0)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="search-container">
          <SearchIcon />
          <input
            type="text"
            placeholder="Pesquisar cliente..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <main className="client-list">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-[var(--accent-gold)] border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-[var(--secondary)] text-sm font-medium">
                Carregando seus clientes...
              </p>
            </div>
          ) : filteredClients.length > 0 ? (
            filteredClients.map((client) => (
              <ClientCard
                key={client.id}
                client={client}
                onClick={(c) => router.push(`/perfil/${c.id}`)}
                onOferecerServico={handleOferecerServico}
              />
            ))
          ) : (
            <div className="app-card flex flex-col items-center justify-center py-16 px-4 text-center">
              <svg
                className="w-12 h-12 text-[var(--accent-gold)]/60 mb-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <h3 className="text-xl font-extrabold mb-2">Nenhum Cliente Encontrado</h3>
              <p className="text-[var(--secondary)] text-sm font-medium max-w-[240px] leading-relaxed">
                {search
                  ? 'Nenhum cliente corresponde à sua pesquisa.'
                  : 'Cadastre seu primeiro cliente no botão de "+" no menu abaixo!'}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
