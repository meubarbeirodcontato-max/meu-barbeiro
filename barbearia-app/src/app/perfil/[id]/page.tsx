'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ClientChat } from '@/components/ClientChat'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Phone,
  MapPin,
  MessageSquare,
  Plus,
  DollarSign,
  Scissors,
  Calendar,
  Check,
  Trash2,
  TrendingUp,
  Sparkles,
} from 'lucide-react'

interface Transaction {
  id: string
  cliente_id: string
  barbeiro_id: string
  tipo_corte: string
  valor: number
  created_at: string
}

interface ClientDetails {
  id: string
  nome: string
  telefone: string
  regiao: string
  estilo_preferido: string | null
  lixeira: boolean
  created_at: string
}

export default function PerfilClientePage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const clientId = params.id as string

  const [client, setClient] = useState<ClientDetails | null>(() => {
    if (typeof window !== 'undefined' && clientId) {
      const cached = localStorage.getItem(`cache_profile_${clientId}`)
      return cached ? JSON.parse(cached) : null
    }
    return null
  })
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    if (typeof window !== 'undefined' && clientId) {
      const cached = localStorage.getItem(`cache_trans_${clientId}`)
      return cached ? JSON.parse(cached) : []
    }
    return []
  })
  const [loading, setLoading] = useState(() => {
    if (typeof window !== 'undefined' && clientId) {
      return !localStorage.getItem(`cache_profile_${clientId}`)
    }
    return true
  })

  // Chat state
  const [chatOpen, setChatOpen] = useState(false)

  // New transaction form state
  const [formOpen, setFormOpen] = useState(false)
  const [tipoCorte, setTipoCorte] = useState<
    'Social' | 'Jaca' | 'Americano' | 'Barba Completa' | 'Combo Elite'
  >('Social')
  const [valor, setValor] = useState('45.00')
  const [formLoading, setFormLoading] = useState(false)
  const [error, setError] = useState('')

  // Map cut type to a preset price to make it super fast for the barber!
  useEffect(() => {
    const prices = {
      Social: '45.00',
      Jaca: '50.00',
      Americano: '50.00',
      'Barba Completa': '35.00',
      'Combo Elite': '75.00',
    }
    setValor(prices[tipoCorte] || '45.00')
  }, [tipoCorte])

  const fetchClientData = async () => {
    const hasCache =
      typeof window !== 'undefined' && !!localStorage.getItem(`cache_profile_${clientId}`)
    if (!hasCache) {
      setLoading(true)
    }
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      // 1. Fetch Client Details
      const { data: clientData, error: clientErr } = await supabase
        .from('clientes')
        .select('*')
        .eq('id', clientId)
        .single()

      if (clientErr) throw clientErr
      setClient(clientData)
      localStorage.setItem(`cache_profile_${clientId}`, JSON.stringify(clientData))

      // 2. Fetch Client Transactions
      const { data: transData, error: transErr } = await supabase
        .from('transacoes')
        .select('*')
        .eq('cliente_id', clientId)
        .order('created_at', { ascending: false })

      if (transErr) throw transErr
      setTransactions(transData || [])
      localStorage.setItem(`cache_trans_${clientId}`, JSON.stringify(transData || []))
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Erro ao carregar dados do cliente.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (clientId) {
      fetchClientData()
    }
  }, [clientId])

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!client) return

    setFormLoading(true)
    setError('')

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Não autenticado')

      const { error: dbError } = await supabase.from('transacoes').insert({
        cliente_id: client.id,
        barbeiro_id: user.id,
        tipo_corte: tipoCorte,
        valor: parseFloat(valor),
      })

      if (dbError) throw dbError

      // Reset form and refresh transaction history
      setFormOpen(false)
      setTipoCorte('Social')
      fetchClientData()
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Erro ao lançar transação.')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteTransaction = async (id: string) => {
    if (!confirm('Deseja realmente excluir este registro de serviço?')) return

    try {
      const { error: dbErr } = await supabase.from('transacoes').delete().eq('id', id)

      if (dbErr) throw dbErr
      fetchClientData()
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Erro ao excluir registro.')
    }
  }

  const handleDeleteClient = async () => {
    if (!client) return
    const confirmed = confirm(
      `Deseja realmente remover o Cavalheiro ${client.nome} da sua carteira de clientes?`
    )
    if (!confirmed) return

    try {
      const { error: dbErr } = await supabase
        .from('clientes')
        .update({ lixeira: true })
        .eq('id', client.id)

      if (dbErr) throw dbErr

      alert(`Cavalheiro ${client.nome} foi removido com sucesso.`)
      router.push('/')
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Erro ao remover cliente.')
    }
  }

  const totalSpent = transactions.reduce((acc, t) => acc + Number(t.valor), 0)

  if (loading) {
    return (
      <div className="app-container flex flex-col items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-[var(--brand-green)] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-[var(--secondary)] text-sm font-medium">
          Carregando perfil do cavalheiro...
        </p>
      </div>
    )
  }

  if (!client) {
    return (
      <div className="app-container">
        <div className="content-wrapper app-card py-12 text-center p-8">
          <h2 className="font-display text-2xl font-extrabold mb-4">Cavalheiro Não Encontrado</h2>
          <button onClick={() => router.push('/')} className="app-button-primary py-3 px-6">
            <ArrowLeft size={16} />
            Voltar para Home
          </button>
        </div>
      </div>
    )
  }

  const hasCustomAvatar =
    client.estilo_preferido &&
    (client.estilo_preferido.startsWith('/') || client.estilo_preferido.startsWith('http'))

  return (
    <div className="app-container">
      <div className="content-wrapper">
        {/* Header Row */}
        <header className="header-row">
          <div className="flex gap-2">
            <button
              onClick={() => router.push('/')}
              className="bg-[var(--surface)] border border-[var(--border-light)] rounded-[12px] p-3 flex items-center justify-center hover:bg-[var(--surface-soft)] transition-colors shadow-sm"
            >
              <ArrowLeft size={18} className="text-[var(--text-main)]" />
            </button>
            <button
              onClick={handleDeleteClient}
              className="bg-[var(--surface)] border border-red-200 text-red-600 rounded-[12px] p-3 flex items-center justify-center hover:bg-red-50 transition-colors shadow-sm"
              title="Remover Cliente"
            >
              <Trash2 size={18} />
            </button>
          </div>
          <span className="text-[10px] text-[var(--brand-green-dark)] font-extrabold uppercase tracking-widest">
            Conta de Assinatura
          </span>
        </header>

        {/* ─── Profile Card ─── */}
        <div className="app-card p-6 flex flex-col items-center text-center relative overflow-hidden mb-6">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[var(--brand-green)] via-[var(--brand-gold)] to-[var(--brand-orange)]" />

          {/* Glowing Avatar Wrap */}
          <div className="w-[110px] h-[110px] rounded-full border-3 border-[var(--accent-gold)] overflow-hidden bg-white flex items-center justify-center shadow-lg mb-4 mt-2">
            {hasCustomAvatar ? (
              <img
                src={client.estilo_preferido!}
                alt={client.nome}
                className="w-full h-full object-cover scale-105"
              />
            ) : (
              <div className="w-full h-full bg-[var(--surface-soft)] flex items-center justify-center text-[var(--brand-green-dark)] font-extrabold text-3xl font-display">
                {client.nome.charAt(0)}
              </div>
            )}
          </div>

          <h2 className="font-display font-extrabold text-2xl text-[var(--primary)] tracking-tight leading-snug mb-1">
            {client.nome}
          </h2>

          <div className="flex flex-col gap-1.5 mt-2 mb-6 w-full max-w-[280px] text-left border-y border-[var(--border-light)] py-3 text-xs text-[var(--secondary)] font-semibold">
            <p className="flex items-center gap-2">
              <Phone size={14} className="text-[var(--accent-gold)]" />
              <span>{client.telefone}</span>
            </p>
            <p className="flex items-center gap-2 mt-1">
              <MapPin size={14} className="text-[var(--accent-gold)]" />
              <span>{client.regiao}</span>
            </p>
          </div>

          {/* Premium Quick CTAs */}
          <div className="grid grid-cols-2 gap-3.5 w-full">
            <button onClick={() => setChatOpen(true)} className="app-button-primary text-sm py-3.5">
              <MessageSquare size={16} />
              <span>Bate Papo</span>
            </button>

            <button
              onClick={() => setFormOpen(true)}
              className="app-button-secondary text-sm py-3.5"
            >
              <Plus size={16} />
              <span>Lançar Corte</span>
            </button>
          </div>
        </div>

        {/* ─── Faturamento Acumulado / Metrics (Dopamine Card) ─── */}
        <div className="rounded-[24px] p-5 text-white flex justify-between items-center shadow-lg border border-[#0B8C47] mb-6 bg-[var(--brand-green)]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-[rgba(255,255,255,0.16)] rounded-full flex items-center justify-center text-[var(--surface)]">
              <TrendingUp size={22} />
            </div>
            <div>
              <p className="text-[10px] text-[#FFE9B8] font-bold uppercase tracking-wider">
                Valor em Carteira
              </p>
              <h4 className="font-display text-xl font-extrabold mt-0.5">Faturamento Total</h4>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-[#DDF8E6] font-bold block">Acumulado</span>
            <span className="font-display text-2xl font-extrabold text-[#FFE9B8]">
              R${' '}
              {totalSpent.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        {/* ─── ADD TRANSACTION FORM POPUP ─── */}
        <AnimatePresence>
          {formOpen && (
            <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[rgba(23,33,27,0.45)]">
              <div className="absolute inset-0" onClick={() => setFormOpen(false)} />

              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="app-card w-full max-w-[400px] p-6 relative z-10"
              >
                <h3 className="font-display font-extrabold text-xl text-[var(--primary)] tracking-tight mb-4">
                  Lançar Novo Serviço
                </h3>

                <form onSubmit={handleAddTransaction} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-[var(--secondary)] font-bold uppercase tracking-wider">
                      Tipo de Serviço
                    </label>
                    <select
                      value={tipoCorte}
                      onChange={(e) => setTipoCorte(e.target.value as any)}
                      className="app-input text-sm"
                    >
                      <option value="Social">Corte Social</option>
                      <option value="Jaca">Corte Jaca</option>
                      <option value="Americano">Corte Americano</option>
                      <option value="Barba Completa">Barba Completa</option>
                      <option value="Combo Elite">Combo Elite (Cabelo + Barba)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-[var(--secondary)] font-bold uppercase tracking-wider">
                      Valor Cobrado (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={valor}
                      onChange={(e) => setValor(e.target.value)}
                      required
                      placeholder="45.00"
                      className="app-input text-sm"
                    />
                  </div>

                  {error && <p className="text-red-500 text-xs font-semibold">{error}</p>}

                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className="app-button-secondary py-3 text-xs"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={formLoading}
                      className="app-button-primary py-3 text-xs disabled:opacity-70"
                    >
                      {formLoading ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Check size={14} />
                          <span>Lançar Serviço</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ─── TRANSACTION HISTORY TABLE ─── */}
        <section className="app-card p-6">
          <h3 className="font-display font-extrabold text-lg text-[var(--primary)] mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-[var(--accent-gold)]" />
            <span>Histórico de Serviços</span>
          </h3>

          {transactions.length > 0 ? (
            <div className="overflow-x-auto w-full">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-light)] text-left">
                    <th className="pb-3 text-[10px] text-[var(--secondary)] font-bold uppercase tracking-wider">
                      Corte / Serviço
                    </th>
                    <th className="pb-3 text-[10px] text-[var(--secondary)] font-bold uppercase tracking-wider">
                      Data
                    </th>
                    <th className="pb-3 text-[10px] text-[var(--secondary)] font-bold uppercase tracking-wider text-right">
                      Valor
                    </th>
                    <th className="pb-3 text-[10px] text-[var(--secondary)] font-bold uppercase tracking-wider text-center">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-light)]">
                  {transactions.map((t) => (
                    <tr
                      key={t.id}
                      className="group hover:bg-[var(--surface-soft)] transition-colors"
                    >
                      <td className="py-3.5 text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5">
                        <Scissors size={12} className="text-[var(--accent-gold)] shrink-0" />
                        <span>{t.tipo_corte}</span>
                      </td>
                      <td className="py-3.5 text-[11px] font-semibold text-[var(--text-muted)]">
                        {new Date(t.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-3.5 text-xs font-bold text-[var(--text-main)] text-right">
                        R${' '}
                        {Number(t.valor).toLocaleString('pt-BR', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-3.5 text-center">
                        <button
                          onClick={() => handleDeleteTransaction(t.id)}
                          className="text-[var(--text-muted)] hover:text-red-600 transition-colors p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10 bg-[var(--surface-soft)] rounded-[20px] border border-dashed border-[var(--border-light)] p-4">
              <Scissors className="w-8 h-8 text-[var(--border-input)] mx-auto mb-2.5" />
              <p className="text-xs text-[var(--secondary)] font-bold">
                Nenhum serviço registrado ainda.
              </p>
              <button
                onClick={() => setFormOpen(true)}
                className="text-xs text-[var(--accent-gold)] hover:underline font-bold mt-1 block w-full text-center"
              >
                Clique para lançar o primeiro serviço
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Reusable ClientChat overlay component */}
      <ClientChat
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        clienteId={client.id}
        clienteNome={client.nome}
        estiloPreferido={client.estilo_preferido || undefined}
      />
    </div>
  )
}
