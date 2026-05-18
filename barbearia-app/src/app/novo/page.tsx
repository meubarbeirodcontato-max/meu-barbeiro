'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Award,
  CheckCircle2,
  Sparkles,
  Plus,
  Home,
} from 'lucide-react'

// ── Image Mapping Function ──────────────────────────────────────────────────
function getAvatarImagePath(
  corte: 'social' | 'jaca' | 'americano',
  pele: 'pardo' | 'branco',
  barba: 'com_barba' | 'sem_barba'
): string {
  if (corte === 'jaca') {
    if (pele === 'pardo') {
      return '/img/cortes de cabelo/Corte Jaca/Cabelo-Jaca-Pardo-Sem-Barba.webp'
    } else {
      return '/img/cortes de cabelo/Corte Jaca/Cabelo-Jaca-Branco-Sem-Barba.webp'
    }
  }

  if (corte === 'social') {
    if (pele === 'pardo') {
      return barba === 'com_barba'
        ? '/img/cortes de cabelo/Cabelo Social/Cabelo Social - Pardo.png'
        : '/img/cortes de cabelo/Cabelo Social/Cabelo Social - Pardo - Sem Barba.png'
    } else {
      return barba === 'com_barba'
        ? '/img/cortes de cabelo/Cabelo Social/Cabelo Social - Personagem Branco.png'
        : '/img/cortes de cabelo/Cabelo Social/Cabelo Social - Personagem Branco - Sem Barba.png'
    }
  }

  // americano
  if (pele === 'pardo') {
    return barba === 'com_barba'
      ? '/img/cortes de cabelo/Corte de Cabelo Americano/Cabelo-Americano-Pardo-com-bigode.webp'
      : '/img/cortes de cabelo/Corte de Cabelo Americano/Cabelo-Americano-Pardo-sem-barba_1.webp'
  } else {
    return barba === 'com_barba'
      ? '/img/cortes de cabelo/Corte de Cabelo Americano/Cabelo-Americano-Branco-com-bigode.webp'
      : '/img/cortes de cabelo/Corte de Cabelo Americano/Cabelo-Americano-branco-sem-barba.webp'
  }
}

export default function NovoClientePage() {
  const router = useRouter()
  const supabase = createClient()

  // Wizard steps: 0: Nome, 1: Telefone, 2: Região, 3: Customizer, 4: Success Screen
  const [step, setStep] = useState(0)

  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [regiao, setRegiao] = useState('')

  // Game Character Creator states
  const [corte, setCorte] = useState<'social' | 'jaca' | 'americano'>('social')
  const [pele, setPele] = useState<'pardo' | 'branco'>('pardo')
  const [barba, setBarba] = useState<'com_barba' | 'sem_barba'>('com_barba')

  const [barbeiroId, setBarbeiroId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Force beard to 'sem_barba' when 'jaca' is selected
  useEffect(() => {
    if (corte === 'jaca') {
      setBarba('sem_barba')
    }
  }, [corte])

  const estiloPreferido = getAvatarImagePath(corte, pele, barba)

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
      } else {
        setBarbeiroId(user.id)
      }
    }
    fetchUser()
  }, [router, supabase.auth])

  const handleNext = () => {
    if (step === 0 && !nome.trim()) return
    if (step === 1 && !telefone.trim()) return
    if (step === 2 && !regiao.trim()) return

    if (step < 3) {
      setStep((prev) => prev + 1)
    }
  }

  const handleBack = () => {
    if (step > 0 && step < 4) {
      setStep((prev) => prev - 1)
    } else if (step === 0) {
      router.push('/')
    }
  }

  const handleReset = () => {
    setNome('')
    setTelefone('')
    setRegiao('')
    setCorte('social')
    setPele('pardo')
    setBarba('com_barba')
    setStep(0)
    setError('')
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!barbeiroId) return

    setLoading(true)
    setError('')

    try {
      const { error: dbError } = await supabase.from('clientes').insert({
        barbeiro_id: barbeiroId,
        nome,
        telefone,
        regiao,
        estilo_preferido: estiloPreferido,
      })

      if (dbError) throw dbError

      // Transition to success screen!
      setStep(4)
      setLoading(false)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Erro ao cadastrar cliente. Tente novamente.')
      setLoading(false)
    }
  }

  // Animation variants
  const variants = {
    initial: { opacity: 0, x: 40, scale: 0.96 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -40, scale: 0.96 },
  }

  // A small helper array for particle animations on success step
  const particles = Array.from({ length: 20 })

  return (
    <div className="app-container relative">
      {/* Dynamic Progress Bar */}
      {step < 4 && (
        <div className="w-full max-w-[480px] px-5 pt-6 pb-2 mx-auto z-20">
          <div className="flex justify-between items-center mb-2">
            <button
              onClick={handleBack}
              className="text-[var(--text-muted)] hover:text-[var(--brand-green-dark)] flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
            >
              <ArrowLeft size={16} />
              <span>Voltar</span>
            </button>
            <span className="text-[10px] bg-[var(--surface)] border border-[var(--border-light)] text-[var(--brand-green-dark)] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest font-sans">
              Passo {step + 1} de 4
            </span>
          </div>
          <div className="app-progress-track">
            <motion.div
              className="app-progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${((step + 1) / 4) * 100}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}

      <div className="content-wrapper px-1.5 mt-2">
        <AnimatePresence mode="wait">
          {/* STEP 0: NOME DO CLIENTE */}
          {step === 0 && (
            <motion.div
              key="step-0"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="form-container p-8 flex flex-col gap-6"
            >
              <div className="mb-2">
                <div className="w-12 h-12 rounded-[16px] bg-[var(--accent-gold)]/10 flex items-center justify-center mb-4 text-[var(--accent-gold)]">
                  <User size={24} />
                </div>
                <h2 className="font-display text-3xl font-extrabold mb-2 text-[var(--primary)] tracking-tight">
                  Quem é o cavalheiro?
                </h2>
                <p className="text-[var(--secondary)] text-sm font-medium">
                  Insira o nome completo do novo cliente.
                </p>
              </div>

              <div className="form-group">
                <input
                  autoFocus
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className="search-input text-lg py-4 border-[var(--border-input)]"
                  style={{ paddingLeft: '20px' }}
                  onKeyDown={(e) => e.key === 'Enter' && nome.trim() && handleNext()}
                />
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={!nome.trim()}
                className="btn-submit py-4 rounded-full font-bold text-base disabled:opacity-50 mt-4"
              >
                Continuar
              </button>
            </motion.div>
          )}

          {/* STEP 1: WHATSAPP DO CLIENTE */}
          {step === 1 && (
            <motion.div
              key="step-1"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="form-container p-8 flex flex-col gap-6"
            >
              <div className="mb-2">
                <div className="w-12 h-12 rounded-[16px] bg-[var(--accent-gold)]/10 flex items-center justify-center mb-4 text-[var(--accent-gold)]">
                  <Phone size={24} />
                </div>
                <h2 className="font-display text-3xl font-extrabold mb-2 text-[var(--primary)] tracking-tight">
                  WhatsApp do Cliente
                </h2>
                <p className="text-[var(--secondary)] text-sm font-medium">
                  Para facilitar agendamentos e contatos diretos.
                </p>
              </div>

              <div className="form-group">
                <input
                  autoFocus
                  type="tel"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="Ex: (11) 98888-7777"
                  className="search-input text-lg py-4 border-[var(--border-input)]"
                  style={{ paddingLeft: '20px' }}
                  onKeyDown={(e) => e.key === 'Enter' && telefone.trim() && handleNext()}
                />
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={!telefone.trim()}
                className="btn-submit py-4 rounded-full font-bold text-base disabled:opacity-50 mt-4"
              >
                Continuar
              </button>
            </motion.div>
          )}

          {/* STEP 2: REGIÃO / BAIRRO */}
          {step === 2 && (
            <motion.div
              key="step-2"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="form-container p-8 flex flex-col gap-6"
            >
              <div className="mb-2">
                <div className="w-12 h-12 rounded-[16px] bg-[var(--accent-gold)]/10 flex items-center justify-center mb-4 text-[var(--accent-gold)]">
                  <MapPin size={24} />
                </div>
                <h2 className="font-display text-3xl font-extrabold mb-2 text-[var(--primary)] tracking-tight">
                  De qual região ele é?
                </h2>
                <p className="text-[var(--secondary)] text-sm font-medium">
                  Bairro ou cidade de residência do cliente.
                </p>
              </div>

              <div className="form-group">
                <input
                  autoFocus
                  type="text"
                  value={regiao}
                  onChange={(e) => setRegiao(e.target.value)}
                  placeholder="Ex: Jardins ou Pinheiros"
                  className="search-input text-lg py-4 border-[var(--border-input)]"
                  style={{ paddingLeft: '20px' }}
                  onKeyDown={(e) => e.key === 'Enter' && regiao.trim() && handleNext()}
                />
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={!regiao.trim()}
                className="btn-submit py-4 rounded-full font-bold text-base disabled:opacity-50 mt-4"
              >
                Continuar
              </button>
            </motion.div>
          )}

          {/* STEP 3: VISUAL / RPG CUSTOMIZER */}
          {step === 3 && (
            <motion.div
              key="step-3"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="form-container p-6 flex flex-col gap-5"
            >
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-[12px] text-xs font-semibold mb-2">
                  {error}
                </div>
              )}

              {/* ── Preview Pane (Character Creator Style) ── */}
              <div className="flex flex-col items-center justify-center p-3 bg-[var(--surface-soft)] rounded-[20px] border border-[var(--border-light)] relative">
                <div className="w-[110px] h-[110px] rounded-full border-3 border-[var(--accent-gold)] shadow-[0_0_20px_rgba(176,141,87,0.25)] overflow-hidden bg-white flex items-center justify-center transition-all duration-300">
                  <img
                    src={estiloPreferido}
                    alt="Visual do Cliente"
                    className="w-full h-full object-cover scale-105"
                  />
                </div>
                <span className="text-[10px] text-[var(--brand-green-dark)] font-extrabold uppercase tracking-wider mt-2.5">
                  Estilo de {nome.split(' ')[0]}
                </span>
              </div>

              {/* Character Customizer Controls */}
              <div className="flex flex-col gap-4">
                {/* 1. Tom de Pele */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-[var(--secondary)] font-bold uppercase tracking-wider">
                    Tom de Pele
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPele('pardo')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full border text-xs font-semibold transition-all ${pele === 'pardo' ? 'border-[var(--brand-green)] bg-[#EAFFF2] text-[var(--brand-green-dark)] shadow-sm' : 'border-[var(--border-light)] bg-[var(--surface)] text-[var(--secondary)] hover:bg-[var(--surface-soft)]'}`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[rgba(23,33,27,0.12)]"
                        style={{ backgroundColor: '#C68642' }}
                      />
                      <span>Pardo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPele('branco')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full border text-xs font-semibold transition-all ${pele === 'branco' ? 'border-[var(--brand-green)] bg-[#EAFFF2] text-[var(--brand-green-dark)] shadow-sm' : 'border-[var(--border-light)] bg-[var(--surface)] text-[var(--secondary)] hover:bg-[var(--surface-soft)]'}`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[rgba(23,33,27,0.12)]"
                        style={{ backgroundColor: '#F4C89A' }}
                      />
                      <span>Branco</span>
                    </button>
                  </div>
                </div>

                {/* 2. Corte de Cabelo */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-[var(--secondary)] font-bold uppercase tracking-wider">
                    Estilo do Corte
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['social', 'jaca', 'americano'] as const).map((styleName) => (
                      <button
                        key={styleName}
                        type="button"
                        onClick={() => setCorte(styleName)}
                        className={`py-2.5 rounded-[12px] border text-[10px] font-bold uppercase tracking-wider transition-all flex flex-col items-center justify-center ${corte === styleName ? 'border-[var(--brand-green)] bg-[#EAFFF2] text-[var(--brand-green-dark)] shadow-sm' : 'border-[var(--border-light)] bg-[var(--surface)] text-[var(--secondary)] hover:bg-[var(--surface-soft)]'}`}
                      >
                        <span>{styleName}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Barba / Bigode */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[var(--secondary)] font-bold uppercase tracking-wider">
                      Pelos Faciais
                    </span>
                    {corte === 'jaca' && (
                      <span className="text-[9px] text-amber-600 font-semibold italic">
                        Apenas sem barba no Jaca
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={corte === 'jaca'}
                      onClick={() => setBarba('com_barba')}
                      className={`flex-1 py-2 rounded-full border text-xs font-semibold transition-all ${corte === 'jaca' ? 'opacity-45 border-[var(--border-light)] bg-[var(--surface-soft)] text-[var(--text-muted)] cursor-not-allowed' : barba === 'com_barba' ? 'border-[var(--brand-green)] bg-[#EAFFF2] text-[var(--brand-green-dark)]' : 'border-[var(--border-light)] bg-[var(--surface)] text-[var(--secondary)] hover:bg-[var(--surface-soft)]'}`}
                    >
                      Com Barba
                    </button>
                    <button
                      type="button"
                      disabled={corte === 'jaca'}
                      onClick={() => setBarba('sem_barba')}
                      className={`flex-1 py-2 rounded-full border text-xs font-semibold transition-all ${corte === 'jaca' ? 'border-[var(--brand-green)] bg-[#EAFFF2] text-[var(--brand-green-dark)] opacity-100 shadow-sm' : barba === 'sem_barba' ? 'border-[var(--brand-green)] bg-[#EAFFF2] text-[var(--brand-green-dark)]' : 'border-[var(--border-light)] bg-[var(--surface)] text-[var(--secondary)] hover:bg-[var(--surface-soft)]'}`}
                    >
                      Sem Barba
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleSubmit()}
                disabled={loading || !barbeiroId}
                className="btn-submit w-full mt-4 font-bold py-4 rounded-full flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Award size={20} />
                    <span>Concluir Cadastro</span>
                  </>
                )}
              </button>
            </motion.div>
          )}

          {/* STEP 4: SUCCESS / CONGRATULATIONS SCREEN (DOPAMINE BOOSTER!) */}
          {step === 4 && (
            <motion.div
              key="step-4"
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.5 }}
              className="app-card flex flex-col items-center text-center w-full p-8 relative overflow-hidden"
            >
              {/* Golden Floating Sparks */}
              {particles.map((_, i) => {
                const size = Math.random() * 8 + 4
                const delay = Math.random() * 2
                const left = Math.random() * 100
                return (
                  <motion.div
                    key={i}
                    className="absolute bg-[var(--accent-gold)] rounded-full opacity-40 pointer-events-none"
                    style={{
                      width: size,
                      height: size,
                      left: `${left}%`,
                      bottom: '0%',
                    }}
                    animate={{
                      y: -320,
                      opacity: [0, 0.7, 0],
                      scale: [0.8, 1.4, 0.6],
                    }}
                    transition={{
                      duration: Math.random() * 2 + 2,
                      delay: delay,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                )
              })}

              {/* Pulsing Trophy Circle */}
              <motion.div
                className="w-20 h-20 bg-[var(--accent-gold)]/10 rounded-full flex items-center justify-center mb-6 border border-[var(--accent-gold)]/20"
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Sparkles className="text-[var(--accent-gold)] w-10 h-10" />
              </motion.div>

              <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-3 text-[var(--primary)] tracking-tight">
                Parabéns! 👑
              </h2>
              <p className="text-[var(--brand-green-dark)] font-extrabold text-sm uppercase tracking-widest mb-6 px-4 leading-relaxed">
                Mais um cliente registrado na sua carteira de elite!
              </p>

              {/* Client Visual Summary Card */}
              <div className="w-full bg-[var(--surface-soft)] border border-[var(--border-light)] rounded-[24px] p-5 mb-8 flex items-center gap-4 text-left shadow-sm">
                <div className="w-16 h-16 rounded-full border-2 border-[var(--accent-gold)] overflow-hidden bg-white flex-shrink-0 flex items-center justify-center">
                  <img
                    src={estiloPreferido}
                    alt={nome}
                    className="w-full h-full object-cover scale-105"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-[var(--text-main)] text-lg leading-tight mb-1">
                    {nome}
                  </h4>
                  <p className="text-xs text-[var(--secondary)] font-semibold flex items-center gap-1">
                    <MapPin size={12} className="text-[var(--accent-gold)]" />
                    <span>{regiao}</span>
                  </p>
                  <p className="text-xs text-[var(--secondary)] font-semibold mt-0.5">{telefone}</p>
                </div>
              </div>

              {/* Dopaminergic Quick Actions */}
              <div className="w-full flex flex-col gap-3.5 z-10 relative">
                <button
                  onClick={() => {
                    router.push('/')
                    router.refresh()
                  }}
                  className="app-button-primary w-full text-base py-4"
                >
                  <Home size={18} />
                  <span>Voltar ao Dashboard</span>
                </button>

                <button
                  onClick={handleReset}
                  className="app-button-secondary w-full text-base py-4"
                >
                  <Plus size={18} />
                  <span>Cadastrar Outro Cliente</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
