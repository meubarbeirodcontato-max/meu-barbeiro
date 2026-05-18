import type { Metadata, Viewport } from 'next'
import './main.css'
import { BottomNav } from '@/components/BottomNav'
import { DevBrowserCleanup } from '@/components/DevBrowserCleanup'
import { SwipeNavigation } from '@/components/SwipeNavigation'

// ─── Viewport (tema do navegador e PWA) ─────────────────────────────────────
export const viewport: Viewport = {
  themeColor: '#13A85A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

// ─── Metadata (SEO + PWA) ────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default: 'Meu Barbeiro',
    template: '%s | Meu Barbeiro',
  },
  description:
    'Gerencie seus clientes com total controle. Saiba quando cada um precisa de um corte.',
  applicationName: 'Meu Barbeiro',
  keywords: ['barbearia', 'agendamento', 'corte de cabelo', 'barbeiro', 'gestão'],
  authors: [{ name: 'Meu Barbeiro' }],
  manifest: '/manifest.json',

  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Meu Barbeiro',
  },

  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Meu Barbeiro',
    title: 'Meu Barbeiro — Controle Total da sua Clientela',
    description: 'Gerencie seus clientes com total controle.',
  },

  icons: {
    icon: [
      { url: '/icons/icon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/icon-152x152.png', sizes: '152x152', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
}

// ─── Root Layout ─────────────────────────────────────────────────────────────
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="h-full">
      <head>
        {/* iOS PWA */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Meu Barbeiro" />
        <meta name="msapplication-TileColor" content="#13A85A" />
        <meta name="msapplication-tap-highlight" content="no" />
        {/* Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,300&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <DevBrowserCleanup />
        <SwipeNavigation>{children}</SwipeNavigation>
        <BottomNav />
      </body>
    </html>
  )
}
