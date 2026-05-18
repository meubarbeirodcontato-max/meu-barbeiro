'use client'

import { useState } from 'react'
import { HairStageAvatar } from './HairStageAvatar'

export interface Client {
  id: string
  name: string
  lastCutDaysAgo: number
  skinTone?: 'light' | 'medium'
  phone?: string
  estilo_preferido?: string | null
}

function getHairStage(days: number): 0 | 1 | 2 | 3 {
  if (days <= 7) return 0
  if (days <= 18) return 1
  if (days <= 30) return 2
  return 3
}

interface ClientCardProps {
  client: Client
  onClick?: (client: Client) => void
  onOferecerServico?: (client: Client) => Promise<void>
}

export function ClientCard({ client, onClick, onOferecerServico }: ClientCardProps) {
  const stage = getHairStage(client.lastCutDaysAgo)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const hasCustomAvatar =
    client.estilo_preferido &&
    (client.estilo_preferido.startsWith('/') || client.estilo_preferido.startsWith('http'))

  return (
    <article className="client-row" onClick={() => onClick?.(client)}>
      {/* Avatar Square with Gold Border */}
      <div className="client-avatar-wrap relative overflow-hidden flex items-center justify-center shadow-sm">
        {hasCustomAvatar ? (
          <img
            src={client.estilo_preferido!}
            alt={client.name}
            className="w-full h-full object-cover rounded-[16px] transition-all hover:scale-105"
            onError={(e) => {
              // fallback if image not found
              ;(e.target as HTMLElement).style.display = 'none'
            }}
          />
        ) : (
          <HairStageAvatar stage={stage} skinTone={client.skinTone ?? 'light'} />
        )}
      </div>

      {/* Content Area */}
      <div className="client-content">
        <h3 className="client-name">{client.name}</h3>
        <p className="client-info">
          Corte realizado há <span className="highlight-gold">{client.lastCutDaysAgo} dias</span>
        </p>

        {/* Dark Green Pill Button */}
        <button
          className={`btn-oferecer transition-all duration-300 ${sent ? 'bg-emerald-600 border-emerald-500 text-white animate-none' : ''}`}
          disabled={loading || sent}
          onClick={async (e) => {
            e.stopPropagation()
            if (!onOferecerServico) return
            setLoading(true)
            try {
              await onOferecerServico(client)
              setSent(true)
              setTimeout(() => setSent(false), 3000)
            } catch (err) {
              console.error(err)
            } finally {
              setLoading(false)
            }
          }}
        >
          {loading ? 'Enviando...' : sent ? '✅ Enviado!' : 'Oferecer Serviço'}
        </button>
      </div>
    </article>
  )
}
