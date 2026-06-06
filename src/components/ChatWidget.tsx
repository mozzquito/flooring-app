'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
  suggestLead?: boolean
}

const QUICK_QUESTIONS = [
  'ปูพื้นห้องนอน 4×5 เมตร ราคาเท่าไหร่?',
  'ไม้จริงกับลามิเนตต่างกันยังไง?',
  'ขอนัดสำรวจพื้นที่',
  'ดูแลพื้นไม้ยังไงให้อยู่นาน?',
]

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'สวัสดีค่ะ 👋 ดิฉันคือผู้ช่วย AI ของ HarmonyFloor ยินดีช่วยเรื่องพื้นไม้ทุกอย่างค่ะ มีอะไรให้ช่วยไหมคะ?',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showLeadForm, setShowLeadForm] = useState(false)
  const [leadForm, setLeadForm] = useState({ name: '', phone: '' })
  const [leadSent, setLeadSent] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const sendMessage = async (text?: string) => {
    const msg = (text || input).trim()
    if (!msg || loading) return

    const userMsg: Message = { role: 'user', content: msg }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const history = messages
        .filter(m => m.role !== 'assistant' || messages.indexOf(m) > 0)
        .slice(-6)
        .map(m => ({ role: m.role, content: m.content }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history }),
      })
      const data = await res.json()
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.reply, suggestLead: data.suggestLead },
      ])
      if (data.suggestLead && !leadSent) {
        setTimeout(() => setShowLeadForm(true), 800)
      }
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'ขอโทษค่ะ เกิดข้อผิดพลาด กรุณาลองใหม่ค่ะ' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const submitLead = async () => {
    if (!leadForm.name || !leadForm.phone) return
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...leadForm,
          source: 'chatbot',
          message: messages.map(m => `${m.role}: ${m.content}`).join('\n'),
        }),
      })
      setLeadSent(true)
      setShowLeadForm(false)
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: `ขอบคุณค่ะ คุณ${leadForm.name} ทีมงานจะโทรหาที่ ${leadForm.phone} ภายใน 24 ชั่วโมงค่ะ 😊` },
      ])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'ขอโทษค่ะ บันทึกข้อมูลไม่สำเร็จ' }])
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-wood-600 shadow-lg flex items-center justify-center hover:bg-wood-700 transition-all hover:scale-105 active:scale-95"
        aria-label="เปิด chatbot"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
          </svg>
        )}
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[340px] max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl flex flex-col chat-appear overflow-hidden border border-gray-100">
          {/* Header */}
          <div className="bg-wood-700 text-white px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-wood-500 flex items-center justify-center text-sm">🪵</div>
            <div className="flex-1">
              <div className="font-semibold text-sm">HarmonyFloor AI</div>
              <div className="text-xs text-wood-200">ออนไลน์ตลอด 24 ชั่วโมง</div>
            </div>
            <a
              href={process.env.NEXT_PUBLIC_LINE_URL || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#06C755] text-white text-xs px-2 py-1 rounded-full font-medium hover:bg-[#05a548] transition-colors"
            >
              LINE
            </a>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[340px] min-h-[200px]">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-wood-600 text-white rounded-br-sm'
                      : 'bg-gray-100 text-charcoal-800 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-gray-400 dot-1" />
                  <div className="w-2 h-2 rounded-full bg-gray-400 dot-2" />
                  <div className="w-2 h-2 rounded-full bg-gray-400 dot-3" />
                </div>
              </div>
            )}

            {/* Lead mini form */}
            {showLeadForm && !leadSent && (
              <div className="bg-wood-50 rounded-xl p-3 border border-wood-200">
                <p className="text-xs font-medium text-wood-800 mb-2">📋 ฝากข้อมูลให้ทีมงานติดต่อกลับ</p>
                <input
                  value={leadForm.name}
                  onChange={e => setLeadForm({ ...leadForm, name: e.target.value })}
                  placeholder="ชื่อของคุณ"
                  className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs mb-2 focus:outline-none focus:ring-1 focus:ring-wood-400"
                />
                <input
                  value={leadForm.phone}
                  onChange={e => setLeadForm({ ...leadForm, phone: e.target.value })}
                  placeholder="เบอร์โทรศัพท์"
                  className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs mb-2 focus:outline-none focus:ring-1 focus:ring-wood-400"
                />
                <div className="flex gap-2">
                  <button
                    onClick={submitLead}
                    className="flex-1 bg-wood-600 text-white text-xs py-1.5 rounded-lg font-medium hover:bg-wood-700 transition-colors"
                  >
                    ส่ง
                  </button>
                  <button
                    onClick={() => setShowLeadForm(false)}
                    className="text-gray-400 text-xs px-2 hover:text-gray-600"
                  >
                    ปิด
                  </button>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick questions */}
          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="text-xs bg-wood-50 text-wood-700 border border-wood-200 px-2.5 py-1 rounded-full hover:bg-wood-100 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-3 pb-3 flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="พิมพ์คำถาม..."
              disabled={loading}
              className="flex-1 border border-gray-200 rounded-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400 disabled:opacity-50"
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="w-9 h-9 bg-wood-600 text-white rounded-full flex items-center justify-center hover:bg-wood-700 disabled:opacity-40 transition-colors flex-shrink-0"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
