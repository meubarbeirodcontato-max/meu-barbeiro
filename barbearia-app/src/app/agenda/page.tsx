'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { format, isSameMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CheckCircle2, AlertCircle, Edit, Check, X, RefreshCw } from 'lucide-react'

// ── Components ─────────────────────────────────────────────────────────────
interface ClientData {
  nome: string
  telefone: string
  estilo_preferido: string | null
  lixeira: boolean
}

interface Appointment {
  id: string
  data_agendamento: string
  atendido: boolean
  remarcado: boolean
  cliente_id: string
  clientes: ClientData | null
}

function formatStyleName(stylePath?: string | null) {
  if (!stylePath) return 'Não informado'

  const normalized = decodeURIComponent(stylePath).toLowerCase()
  if (normalized.includes('jaca')) return 'Corte Jaca'
  if (normalized.includes('americano')) return 'Corte Americano'
  if (normalized.includes('social')) return 'Corte Social'

  return 'Estilo personalizado'
}

interface SectionProps {
  title: string
  subtitle: string
  isOpen: boolean
  onToggle: () => void
  appointments: Appointment[]
  onRescheduleClick: (id: string) => void
  onToggleAtendido: (id: string, current: boolean) => void
}

function AppointmentCard({
  appt,
  onRescheduleClick,
  onToggleAtendido,
}: {
  appt: Appointment
  onRescheduleClick: (id: string) => void
  onToggleAtendido: (id: string, current: boolean) => void
}) {
  const date = new Date(appt.data_agendamento)
  const timeStr = format(date, 'HH:mm')
  const dateStr = format(date, 'dd/MM')

  return (
    <div
      className={`appt-card transition-all duration-300 border ${appt.atendido ? 'opacity-70 bg-[#EAFFF2] border-[#BDEBCC]' : 'bg-[var(--surface)] border-[var(--border-light)] shadow-[0_4px_14px_rgba(23,33,27,0.05)]'}`}
    >
      <div className="flex items-center gap-4 w-full">
        {/* Time Badge */}
        <div className="flex flex-col items-center justify-center p-2 bg-[var(--surface-soft)] rounded-[12px] min-w-[64px] border border-[var(--border-light)]">
          <span className="text-xs text-[var(--secondary)] font-semibold">{dateStr}</span>
          <span className="text-base text-[var(--primary)] font-extrabold tracking-tight">
            {timeStr}
          </span>
        </div>

        {/* Content Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4
              className={`appt-client text-lg font-extrabold truncate ${appt.atendido ? 'line-through text-[var(--secondary)]' : 'text-[var(--primary)]'}`}
            >
              {appt.clientes?.nome || 'Cliente Sem Nome'}
            </h4>
            {appt.remarcado && (
              <span className="text-[10px] bg-amber-50 text-amber-700 font-semibold px-2 py-0.5 rounded-full border border-amber-200">
                Remarcado
              </span>
            )}
          </div>
          <p className="appt-service text-xs text-[var(--secondary)] font-medium">
            Estilo: {formatStyleName(appt.clientes?.estilo_preferido)}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Remarcar */}
          <button
            onClick={() => onRescheduleClick(appt.id)}
            className="p-2.5 rounded-full bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/20 active:scale-95 transition-all"
            title="Remarcar corte"
          >
            <Edit size={16} />
          </button>

          {/* Atendido Checkbox Toggle */}
          <button
            onClick={() => onToggleAtendido(appt.id, appt.atendido)}
            className={`p-2.5 rounded-full transition-all active:scale-95 ${appt.atendido ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
            title={appt.atendido ? 'Marcar como pendente' : 'Marcar como concluído'}
          >
            {appt.atendido ? <Check size={16} strokeWidth={3} /> : <CheckCircle2 size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}

function AccordionSection({
  title,
  subtitle,
  isOpen,
  onToggle,
  appointments,
  onRescheduleClick,
  onToggleAtendido,
}: SectionProps) {
  return (
    <div className="accordion-item">
      <button className={`accordion-header ${isOpen ? 'active' : ''}`} onClick={onToggle}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <span className="accordion-title">{title}</span>
          <span className="accordion-subtitle">{subtitle}</span>
        </div>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {isOpen && (
        <div className="accordion-content flex flex-col gap-4">
          {appointments.length > 0 ? (
            appointments.map((a) => (
              <AppointmentCard
                key={a.id}
                appt={a}
                onRescheduleClick={onRescheduleClick}
                onToggleAtendido={onToggleAtendido}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-6 px-4 border border-dashed border-[var(--border-light)] rounded-[16px] text-center bg-[var(--surface-soft)]">
              <AlertCircle size={24} className="text-[var(--secondary)] mb-2" />
              <p className="empty-text text-sm font-medium">Nenhum agendamento nesta fila.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Reschedule Modal ────────────────────────────────────────────────────────
interface RescheduleModalProps {
  apptId: string | null
  onClose: () => void
  onConfirm: (newDate: string) => Promise<void>
}

function RescheduleModal({ apptId, onClose, onConfirm }: RescheduleModalProps) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!apptId) return null

  const handleConfirm = async () => {
    if (!date || !time) return
    setSubmitting(true)
    const newDateTimeStr = `${date}T${time}`
    await onConfirm(newDateTimeStr)
    setSubmitting(false)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header border-b border-[var(--border-light)] pb-4 mb-4">
          <h2 className="modal-title text-xl font-extrabold">Remarcar Corte</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label text-sm">Escolha a Nova Data</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="search-input"
              required
              style={{ paddingLeft: '16px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label text-sm">Escolha o Novo Horário</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="search-input"
              required
              style={{ paddingLeft: '16px' }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 font-semibold py-3 px-4 rounded-full border border-[var(--border-light)] text-[var(--secondary)] hover:bg-[var(--surface-soft)] active:scale-95 transition-all text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={!date || !time || submitting}
            className="app-button-primary flex-1 py-3 px-4 text-sm"
          >
            {submitting ? 'Salvando...' : 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page Component ────────────────────────────────────────────────────
export default function AgendaPage() {
  const router = useRouter()
  const supabase = createClient()

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('cache_appointments')
      return cached ? JSON.parse(cached) : []
    }
    return []
  })
  const [loading, setLoading] = useState(() => {
    if (typeof window !== 'undefined') {
      return !localStorage.getItem('cache_appointments')
    }
    return true
  })
  const [openSection, setOpenSection] = useState<'hoje' | 'amanha' | 'semana' | 'mes' | null>(
    'hoje'
  )
  const [rescheduleApptId, setRescheduleApptId] = useState<string | null>(null)

  const fetchAppointments = async () => {
    const hasCache = typeof window !== 'undefined' && !!localStorage.getItem('cache_appointments')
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

    // Fetch and join clientes table
    const { data, error } = await supabase
      .from('agendamentos')
      .select(
        `
        id,
        data_agendamento,
        atendido,
        remarcado,
        cliente_id,
        clientes (
          nome,
          telefone,
          estilo_preferido,
          lixeira
        )
      `
      )
      .eq('barbeiro_id', user.id)
      .order('data_agendamento', { ascending: true })

    if (error) {
      console.error('Erro ao carregar agendamentos:', error)
    } else if (data) {
      // Filter out any appointments where client is soft-deleted (lixeira === true)
      const activeAppts = (data as unknown as Appointment[]).filter(
        (a) => a.clientes && !a.clientes.lixeira
      )
      setAppointments(activeAppts)
      localStorage.setItem('cache_appointments', JSON.stringify(activeAppts))
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchAppointments()
  }, [router, supabase])

  const handleToggleAtendido = async (apptId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('agendamentos')
        .update({ atendido: !currentStatus })
        .eq('id', apptId)

      if (error) throw error
      // Local updates
      setAppointments((prev) =>
        prev.map((a) => (a.id === apptId ? { ...a, atendido: !currentStatus } : a))
      )
    } catch (err) {
      console.error(err)
    }
  }

  const handleConfirmReschedule = async (newDateTimeStr: string) => {
    if (!rescheduleApptId) return
    try {
      const { error } = await supabase
        .from('agendamentos')
        .update({
          data_agendamento: new Date(newDateTimeStr).toISOString(),
          remarcado: true,
        })
        .eq('id', rescheduleApptId)

      if (error) throw error

      // Reload everything
      await fetchAppointments()
    } catch (err) {
      console.error(err)
    }
  }

  // ── Display Queues Logic ────────────────────────────────────────────────────
  const now = new Date()

  const getApptDiffHours = (appt: Appointment) => {
    const apptDate = new Date(appt.data_agendamento)
    const diffMs = apptDate.getTime() - now.getTime()
    return diffMs / (1000 * 60 * 60)
  }

  // Fila de Hoje: Faltando 24h ou menos
  const hoje = appointments.filter((a) => {
    const diff = getApptDiffHours(a)
    return diff >= -12 && diff <= 24 // Include completed or recently passed cuts up to 12h ago today
  })

  // Fila de Amanhã: Faltando mais de 24h e menos ou igual a 48h
  const amanha = appointments.filter((a) => {
    const diff = getApptDiffHours(a)
    return diff > 24 && diff <= 48
  })

  // Fila da Semana: Mais de 48h e menor que 7 dias
  const semana = appointments.filter((a) => {
    const diff = getApptDiffHours(a)
    return diff > 48 && diff <= 24 * 7
  })

  // Fila do Mês: Qualquer agendamento no mesmo mês calendário
  const mes = appointments.filter((a) => {
    const apptDate = new Date(a.data_agendamento)
    return isSameMonth(apptDate, now)
  })

  const toggleSection = (section: 'hoje' | 'amanha' | 'semana' | 'mes') => {
    setOpenSection((prev) => (prev === section ? null : section))
  }

  return (
    <div className="app-container">
      <div className="content-wrapper">
        <header className="header-row" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title" style={{ marginBottom: 4 }}>
              Agenda
            </h1>
            <p className="client-info">Controle seus horários</p>
          </div>

          <button
            onClick={fetchAppointments}
            disabled={loading}
            style={{
              background: 'var(--brand-gold)',
              border: '1.5px solid #F6CB69',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-main)',
              boxShadow: 'var(--shadow-tight)',
            }}
            title="Atualizar agenda"
          >
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
        </header>

        {loading && appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-8 h-8 border-4 border-[var(--accent-gold)] border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-[var(--secondary)] text-sm font-medium">Carregando horários...</p>
          </div>
        ) : (
          <main className="agenda-sections" style={{ marginTop: '32px' }}>
            {/* Hoje Accordion */}
            <AccordionSection
              title="Hoje"
              subtitle={`${hoje.length} cortes marcados`}
              isOpen={openSection === 'hoje'}
              onToggle={() => toggleSection('hoje')}
              appointments={hoje}
              onRescheduleClick={setRescheduleApptId}
              onToggleAtendido={handleToggleAtendido}
            />

            {/* Amanhã Accordion */}
            <AccordionSection
              title="Amanhã"
              subtitle={`${amanha.length} cortes marcados`}
              isOpen={openSection === 'amanha'}
              onToggle={() => toggleSection('amanha')}
              appointments={amanha}
              onRescheduleClick={setRescheduleApptId}
              onToggleAtendido={handleToggleAtendido}
            />

            {/* Essa Semana Accordion */}
            <AccordionSection
              title="Essa Semana"
              subtitle={`${semana.length} cortes marcados`}
              isOpen={openSection === 'semana'}
              onToggle={() => toggleSection('semana')}
              appointments={semana}
              onRescheduleClick={setRescheduleApptId}
              onToggleAtendido={handleToggleAtendido}
            />

            {/* Esse Mês Accordion */}
            <AccordionSection
              title="Esse Mês"
              subtitle={`${mes.length} cortes marcados`}
              isOpen={openSection === 'mes'}
              onToggle={() => toggleSection('mes')}
              appointments={mes}
              onRescheduleClick={setRescheduleApptId}
              onToggleAtendido={handleToggleAtendido}
            />
          </main>
        )}
      </div>

      <RescheduleModal
        apptId={rescheduleApptId}
        onClose={() => setRescheduleApptId(null)}
        onConfirm={handleConfirmReschedule}
      />
    </div>
  )
}
