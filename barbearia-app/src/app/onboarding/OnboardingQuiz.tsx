'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowRight, CheckCircle2, User, Phone, MapPin } from 'lucide-react'

type QuizData = {
  nome: string
  telefone: string
  localizacao: string
}

export default function OnboardingQuiz({ userId }: { userId: string }) {
  const router = useRouter()
  const supabase = createClient()

  const [step, setStep] = useState(0)
  const [data, setData] = useState<QuizData>({
    nome: '',
    telefone: '',
    localizacao: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleNext = () => {
    if (step === 1 && !data.nome.trim()) return
    if (step === 2 && !data.telefone.trim()) return
    if (step === 3 && !data.localizacao.trim()) return

    if (step < 4) {
      setStep((prev) => prev + 1)
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    try {
      const { error: dbError } = await supabase.from('barbeiros').insert({
        id: userId,
        nome: data.nome,
        telefone: data.telefone,
        localizacao: data.localizacao,
      })

      if (dbError) throw dbError

      // Navigate to app main page
      router.push('/agenda')
      router.refresh()
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Erro ao criar perfil. Tente novamente.')
      setLoading(false)
    }
  }

  // Animation variants
  const variants = {
    initial: { opacity: 0, x: 20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -20, scale: 0.95 },
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-page)] p-6 font-sans text-[var(--primary)]">
      {/* Progress Bar */}
      {step > 0 && step < 4 && (
        <div className="absolute top-12 left-6 right-6 max-w-md mx-auto z-20">
          <div className="app-progress-track">
            <motion.div
              className="app-progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${(step / 3) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            />
          </div>
        </div>
      )}

      <div className="w-full max-w-md relative z-10">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center text-center"
            >
              <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-4 tracking-tight text-[var(--primary)]">
                Bem-vindo ao
                <br />
                <span className="text-[var(--brand-green-dark)]">Meu Barbeiro</span>
              </h1>
              <p className="text-[var(--secondary)] mb-10 leading-relaxed font-medium">
                Sua agenda e gestão de clientes, agora com a elegância e praticidade que sua
                barbearia merece.
              </p>
              <button onClick={handleNext} className="app-button-primary w-full text-lg py-4 px-6">
                Configurar Perfil
                <ArrowRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.4 }}
              className="app-card w-full p-8"
            >
              <div className="mb-8">
                <User className="text-[var(--brand-green-dark)] w-8 h-8 mb-4" />
                <h2 className="font-display text-3xl font-extrabold mb-2">Qual o seu nome?</h2>
                <p className="text-[var(--secondary)] text-sm font-medium">
                  Como seus clientes te chamam.
                </p>
              </div>
              <input
                autoFocus
                type="text"
                value={data.nome}
                onChange={(e) => setData({ ...data, nome: e.target.value })}
                placeholder="Ex: João Silva"
                className="app-input mb-8 text-lg"
                onKeyDown={(e) => e.key === 'Enter' && data.nome.trim() && handleNext()}
              />
              <button
                onClick={handleNext}
                disabled={!data.nome.trim()}
                className="app-button-primary w-full text-lg py-4 px-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.4 }}
              className="app-card w-full p-8"
            >
              <div className="mb-8">
                <Phone className="text-[var(--brand-green-dark)] w-8 h-8 mb-4" />
                <h2 className="font-display text-3xl font-extrabold mb-2">Seu WhatsApp</h2>
                <p className="text-[var(--secondary)] text-sm font-medium">
                  Para os clientes entrarem em contato.
                </p>
              </div>
              <input
                autoFocus
                type="tel"
                value={data.telefone}
                onChange={(e) => setData({ ...data, telefone: e.target.value })}
                placeholder="(00) 00000-0000"
                className="app-input mb-8 text-lg"
                onKeyDown={(e) => e.key === 'Enter' && data.telefone.trim() && handleNext()}
              />
              <button
                onClick={handleNext}
                disabled={!data.telefone.trim()}
                className="app-button-primary w-full text-lg py-4 px-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.4 }}
              className="app-card w-full p-8"
            >
              <div className="mb-8">
                <MapPin className="text-[var(--brand-green-dark)] w-8 h-8 mb-4" />
                <h2 className="font-display text-3xl font-extrabold mb-2">Localização</h2>
                <p className="text-[var(--secondary)] text-sm font-medium">
                  Onde fica a sua barbearia?
                </p>
              </div>
              <input
                autoFocus
                type="text"
                value={data.localizacao}
                onChange={(e) => setData({ ...data, localizacao: e.target.value })}
                placeholder="Cidade - Estado ou Bairro"
                className="app-input mb-8 text-lg"
                onKeyDown={(e) => e.key === 'Enter' && data.localizacao.trim() && handleNext()}
              />
              <button
                onClick={handleNext}
                disabled={!data.localizacao.trim()}
                className="app-button-primary w-full text-lg py-4 px-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.4 }}
              className="app-card flex flex-col items-center text-center w-full p-8"
            >
              <div className="w-16 h-16 bg-[#EAFFF2] rounded-full flex items-center justify-center mb-6 border border-[#BDEBCC]">
                <CheckCircle2 className="text-[var(--brand-green-dark)] w-8 h-8" />
              </div>
              <h2 className="font-display text-3xl font-extrabold mb-2">Tudo Pronto</h2>
              <p className="text-[var(--secondary)] mb-8 font-medium">
                Olá, {data.nome}. Seu perfil está pronto para ser criado.
              </p>

              {error && <p className="text-red-500 mb-4 text-sm font-medium">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="app-button-primary w-full text-lg py-4 px-6 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Entrar no Painel'
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
