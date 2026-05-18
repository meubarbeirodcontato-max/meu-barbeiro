'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, X, Bot, Calendar, Check, Mic } from 'lucide-react'

interface Message {
  id: string
  sender: 'bot' | 'user'
  text: string
  timestamp: string
  isAudio?: boolean
  duration?: string
  isCard?: boolean
  cardData?: {
    servico: string
    data: string
    hora: string
    barbeiro: string
    status: 'confirmado' | 'pendente'
  }
}

interface ClientChatProps {
  isOpen: boolean
  onClose: () => void
  clienteId: string
  clienteNome: string
  estiloPreferido?: string
}

export function ClientChat({
  isOpen,
  onClose,
  clienteId,
  clienteNome,
  estiloPreferido,
}: ClientChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Initial greeting sequence
  useEffect(() => {
    if (isOpen) {
      setMessages([
        {
          id: '1',
          sender: 'bot',
          text: `Saudações, Sr. ${clienteNome.split(' ')[0]}. Sou o Mordomo Virtual do Meu Barbeiro.`,
          timestamp: '14:30',
        },
        {
          id: '2',
          sender: 'bot',
          text: 'Identifiquei que o seu último corte personalizado foi realizado há 18 dias. Gostaria de reservar o seu horário de assinatura para esta semana?',
          timestamp: '14:30',
        },
      ])
    }
  }, [isOpen, clienteNome])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const simulateBotResponse = (userText: string) => {
    setIsTyping(true)
    setTimeout(() => {
      let botResponse: Partial<Message> = {
        id: Math.random().toString(),
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      }

      const lowerText = userText.toLowerCase()
      if (
        lowerText.includes('sim') ||
        lowerText.includes('quero') ||
        lowerText.includes('horario') ||
        lowerText.includes('agendar')
      ) {
        botResponse.text =
          'Perfeito! Para sua conveniência, reservei as melhores opções disponíveis no sábado:'

        // Add quick reply with card
        setMessages((prev) => [...prev, botResponse as Message])

        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: Math.random().toString(),
              sender: 'bot',
              text: '',
              timestamp: new Date().toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              isCard: true,
              cardData: {
                servico: 'Corte Assinatura (Social)',
                data: 'Próximo Sábado',
                hora: '14:00',
                barbeiro: 'Você',
                status: 'pendente',
              },
            },
          ])
          setIsTyping(false)
        }, 1200)
        return
      } else if (lowerText.includes('confirmar') || lowerText.includes('pode reservar')) {
        botResponse.text =
          'Excelente escolha! Agendamento efetuado e registrado em sua conta de elite. Um lembrete elegante foi enviado para o seu WhatsApp.'

        // Update any pending cards
        setMessages((prev) =>
          prev.map((msg) =>
            msg.isCard && msg.cardData?.status === 'pendente'
              ? { ...msg, cardData: { ...msg.cardData, status: 'confirmado' } }
              : msg
          )
        )
      } else {
        botResponse.text = `Entendido, Sr. ${clienteNome.split(' ')[0]}. Fico à sua total disposição para agendar ou personalizar o seu perfil a qualquer momento.`
      }

      setMessages((prev) => [...prev, botResponse as Message])
      setIsTyping(false)
    }, 1500)
  }

  const handleSend = (textToSend = inputText) => {
    if (!textToSend.trim()) return

    const newMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, newMsg])
    setInputText('')
    simulateBotResponse(textToSend)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 bg-[rgba(23,33,27,0.45)]">
          {/* Backdrop Click */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Chat Window */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="w-full max-w-[480px] h-[85vh] bg-[var(--surface)] rounded-t-[28px] border-t border-x border-[var(--border-light)] shadow-2xl flex flex-col overflow-hidden relative z-10"
          >
            {/* Header */}
            <header className="px-6 py-4 bg-[var(--brand-green)] border-b border-[#0B8C47] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border border-[rgba(255,255,255,0.55)] overflow-hidden bg-[rgba(255,255,255,0.16)] flex items-center justify-center">
                  {estiloPreferido ? (
                    <img
                      src={estiloPreferido}
                      alt={clienteNome}
                      className="w-full h-full object-cover scale-105"
                    />
                  ) : (
                    <Bot className="text-[var(--accent-gold)] w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-white text-base leading-tight flex items-center gap-1.5">
                    <span>Cavalheiro {clienteNome.split(' ')[0]}</span>
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-[#FFE9B8] font-semibold uppercase tracking-wider">
                    Robô IA Executivo
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-[#DDF8E6] hover:text-white transition-colors p-1"
              >
                <X size={22} />
              </button>
            </header>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-4 scrollbar-none">
              {messages.map((msg) => {
                const isBot = msg.sender === 'bot'
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isBot ? 'items-start' : 'items-end'} w-full`}
                  >
                    {/* Render Booking Card */}
                    {msg.isCard && msg.cardData ? (
                      <div className="w-[85%] bg-[var(--surface)] border border-[var(--border-light)] rounded-[20px] overflow-hidden shadow-md my-1.5 transform hover:scale-[1.01] transition-transform">
                        <div className="bg-[var(--surface-soft)] px-4 py-3 flex justify-between items-center border-b border-[var(--border-light)]">
                          <span className="text-[10px] text-[var(--brand-green-dark)] font-bold uppercase tracking-widest flex items-center gap-1">
                            <Calendar size={12} />
                            Convite de Assinatura
                          </span>
                          <span
                            className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${msg.cardData.status === 'confirmado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}
                          >
                            {msg.cardData.status === 'confirmado' ? 'Confirmado' : 'Disponível'}
                          </span>
                        </div>
                        <div className="p-4 flex flex-col gap-3">
                          <div>
                            <h4 className="font-display font-extrabold text-[var(--text-main)] text-base leading-tight">
                              {msg.cardData.servico}
                            </h4>
                            <p className="text-[11px] text-[var(--text-muted)] font-medium">
                              Barbeiro: {msg.cardData.barbeiro}
                            </p>
                          </div>

                          <div className="flex justify-between items-center py-2 border-y border-[var(--border-light)]">
                            <div>
                              <p className="text-[9px] text-[var(--text-muted)] font-bold uppercase">
                                Data
                              </p>
                              <p className="text-xs text-[var(--text-main)] font-bold">
                                {msg.cardData.data}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[9px] text-[var(--text-muted)] font-bold uppercase">
                                Horário
                              </p>
                              <p className="text-sm text-[var(--accent-gold)] font-bold">
                                {msg.cardData.hora}
                              </p>
                            </div>
                          </div>

                          {msg.cardData.status === 'pendente' && (
                            <button
                              onClick={() => handleSend('Confirmar este horário')}
                              className="app-button-primary w-full text-xs py-2.5"
                            >
                              <Check size={14} />
                              Confirmar Reserva Elegante
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* Render standard bubble */
                      <div
                        className={`max-w-[80%] rounded-[20px] px-4.5 py-3 text-sm font-medium leading-relaxed shadow-sm ${
                          isBot
                            ? 'bg-[var(--surface)] text-[var(--text-main)] border border-[var(--border-light)] rounded-tl-sm font-sans'
                            : 'bg-[var(--brand-green-dark)] text-white rounded-tr-sm font-sans'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <span
                          className={`text-[9px] block text-right mt-1.5 font-sans ${
                            isBot ? 'text-[var(--text-muted)]' : 'text-[#DDF8E6]'
                          }`}
                        >
                          {msg.timestamp}
                        </span>
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex flex-col items-start w-full">
                  <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-[20px] rounded-tl-sm px-4.5 py-3 shadow-sm flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full bg-[var(--accent-gold)] animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-[var(--accent-gold)] animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-[var(--accent-gold)] animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Smart Suggestions (2026 Innovation) */}
            <div className="px-5 py-2.5 bg-[var(--surface-soft)] border-t border-[var(--border-light)] flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
              <button
                onClick={() => handleSend('Quero agendar um horário')}
                className="bg-[var(--surface)] border border-[var(--border-light)] text-[var(--text-muted)] hover:text-[var(--brand-green-dark)] hover:border-[var(--brand-green)] font-semibold text-[11px] px-3.5 py-1.5 rounded-full transition-all shrink-0 shadow-sm"
              >
                📅 Solicitar Horário
              </button>
              <button
                onClick={() => handleSend('Ver cortes recomendados')}
                className="bg-[var(--surface)] border border-[var(--border-light)] text-[var(--text-muted)] hover:text-[var(--brand-green-dark)] hover:border-[var(--brand-green)] font-semibold text-[11px] px-3.5 py-1.5 rounded-full transition-all shrink-0 shadow-sm"
              >
                ✂️ Mudar Meu Estilo
              </button>
              <button
                onClick={() => handleSend('Obrigado!')}
                className="bg-[var(--surface)] border border-[var(--border-light)] text-[var(--text-muted)] hover:text-[var(--brand-green-dark)] hover:border-[var(--brand-green)] font-semibold text-[11px] px-3.5 py-1.5 rounded-full transition-all shrink-0 shadow-sm"
              >
                🤝 Agradecer
              </button>
            </div>

            {/* Chat Input */}
            <div className="p-4 bg-[var(--surface)] border-t border-[var(--border-light)] flex items-center gap-3">
              <div className="flex-1 bg-[var(--surface-soft)] border border-[var(--border-light)] rounded-full px-4.5 py-2.5 flex items-center gap-2 focus-within:border-[var(--brand-green)] focus-within:ring-2 focus-within:ring-[var(--brand-green)]/10 transition-all">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Responda ao mordomo..."
                  className="bg-transparent border-none outline-none flex-1 text-sm font-medium text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <button className="text-[var(--text-muted)] hover:text-[var(--brand-green-dark)] transition-colors">
                  <Mic size={16} />
                </button>
              </div>
              <button
                onClick={() => handleSend()}
                disabled={!inputText.trim()}
                className="w-10 h-10 rounded-full bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green-dark)] flex items-center justify-center transition-all duration-300 transform active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_8px_18px_rgba(19,168,90,0.26)]"
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
