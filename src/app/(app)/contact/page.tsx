'use client'

import { useState } from 'react'
import type { Metadata } from 'next'

// Note: metadata export won't work in 'use client' — separate into a layout or server component wrapper
// For simplicity we keep this as client component

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', address: '',
    areaSqm: '', budget: '', message: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'contact-form' }),
      })
      if (!res.ok) throw new Error('ส่งข้อมูลไม่สำเร็จ')
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-wood-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-charcoal-800 mb-2">รับข้อมูลแล้ว!</h2>
          <p className="text-gray-500">ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง</p>
          <p className="text-sm text-gray-400 mt-4">หรือติดต่อเราทาง LINE ได้เลย</p>
          <a
            href={process.env.NEXT_PUBLIC_LINE_URL || '#'}
            className="mt-4 inline-flex items-center gap-2 bg-[#06C755] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[#05a548] transition-colors"
          >
            💬 LINE ทีมงาน
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-charcoal-900 text-white py-16 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">ติดต่อเรา</h1>
        <p className="text-gray-400">ฟรีสำรวจพื้นที่ + ใบเสนอราคา ไม่มีค่าใช้จ่าย</p>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Info */}
        <div>
          <h2 className="text-xl font-bold text-charcoal-800 mb-6">ช่องทางติดต่อ</h2>
          <div className="space-y-4">
            {[
              { icon: '📞', label: 'โทรศัพท์', value: '080-000-0000', href: 'tel:0800000000' },
              { icon: '📧', label: 'อีเมล', value: 'info@harmonyfloor.co.th', href: 'mailto:info@harmonyfloor.co.th' },
              { icon: '💬', label: 'LINE OA', value: '@harmonyfloor', href: '#' },
              { icon: '🕐', label: 'เวลาทำการ', value: 'จ-ส 8:00–18:00', href: undefined },
            ].map(item => (
              <div key={item.label} className="flex items-start gap-3">
                <span className="text-xl mt-0.5">{item.icon}</span>
                <div>
                  <div className="text-xs text-gray-400">{item.label}</div>
                  {item.href ? (
                    <a href={item.href} className="text-charcoal-800 font-medium hover:text-wood-600">{item.value}</a>
                  ) : (
                    <div className="text-charcoal-800 font-medium">{item.value}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-wood-50 rounded-xl p-4">
            <h3 className="font-bold text-wood-800 mb-2">💡 ขั้นตอนการบริการ</h3>
            <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
              <li>ลูกค้าส่งข้อมูลหรือติดต่อ LINE</li>
              <li>ทีมช่างนัดสำรวจพื้นที่ฟรี</li>
              <li>จัดทำใบเสนอราคาภายใน 24 ชั่วโมง</li>
              <li>ยืนยันงานและดำเนินการติดตั้ง</li>
              <li>ส่งมอบงานพร้อมรับประกัน</li>
            </ol>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-xl font-bold text-charcoal-800">ส่งข้อมูลเบื้องต้น</h2>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-600 block mb-1">ชื่อ-นามสกุล *</label>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
                placeholder="ชื่อของคุณ" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">เบอร์โทร *</label>
              <input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
                placeholder="08x-xxx-xxxx" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">อีเมล</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
                placeholder="อีเมล (ไม่บังคับ)" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">พื้นที่โดยประมาณ (ตร.ม.)</label>
              <input type="number" value={form.areaSqm} onChange={e => setForm({...form, areaSqm: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
                placeholder="เช่น 30" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">งบประมาณ (บาท)</label>
              <input type="number" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
                placeholder="เช่น 50000" />
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-600 block mb-1">ที่อยู่/พื้นที่</label>
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
                placeholder="ย่านหรือที่อยู่คร่าวๆ" />
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-600 block mb-1">ข้อความเพิ่มเติม</label>
              <textarea rows={3} value={form.message} onChange={e => setForm({...form, message: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400 resize-none"
                placeholder="บอกเราเพิ่มเติม เช่น ประเภทไม้ที่สนใจ สภาพพื้น ฯลฯ" />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-wood-600 hover:bg-wood-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {loading ? 'กำลังส่ง...' : 'ส่งข้อมูล'}
          </button>
          <p className="text-xs text-gray-400 text-center">
            ข้อมูลของคุณปลอดภัย ไม่มีการแชร์ให้บุคคลภายนอก
          </p>
        </form>
      </div>
    </div>
  )
}
