'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

function CalendarIcon() {
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function UsersIcon() {
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function UserPlusIcon() {
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  )
}

interface BottomNavProps {
  activeTab?: number // Mantido para compatibilidade, mas o pathname é prioritário
}

export function BottomNav({ activeTab }: BottomNavProps) {
  const pathname = usePathname()

  const isAgenda = pathname === '/agenda' || activeTab === 0
  const isHome = pathname === '/' || activeTab === 1
  const isNovo = pathname === '/novo' || activeTab === 2

  return (
    <nav className="bottom-nav">
      {/* 1. Esquerda: Agenda */}
      <Link href="/agenda" className={`nav-link ${isAgenda ? 'active' : ''}`}>
        <CalendarIcon />
        <span>Agenda</span>
      </Link>

      {/* 2. Centro: Clientes (Home) */}
      <Link href="/" className={`nav-link ${isHome ? 'active' : ''}`}>
        <UsersIcon />
        <span>Clientes</span>
      </Link>

      {/* 3. Direita: Novo */}
      <Link href="/novo" className={`nav-link ${isNovo ? 'active' : ''}`}>
        <UserPlusIcon />
        <span>Novo</span>
      </Link>
    </nav>
  )
}
