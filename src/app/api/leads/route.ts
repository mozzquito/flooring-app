import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, email, address, areaSqm, budget, message, source } = body

    if (!name || !phone) {
      return NextResponse.json({ error: 'กรุณากรอกชื่อและเบอร์โทร' }, { status: 400 })
    }

    const payload = await getPayload({ config })
    const lead = await payload.create({
      collection: 'leads',
      data: {
        name,
        phone,
        email: email || undefined,
        address: address || undefined,
        areaSqm: areaSqm ? Number(areaSqm) : undefined,
        budget: budget ? Number(budget) : undefined,
        message: message || undefined,
        source: source || 'contact-form',
        status: 'new',
      },
    })

    // LINE Notify
    if (process.env.LINE_NOTIFY_TOKEN) {
      const msg = `🆕 Lead ใหม่!\n👤 ${name}\n📞 ${phone}\n📐 ${areaSqm ? areaSqm + ' ตร.ม.' : '-'}\n💰 ${budget ? Number(budget).toLocaleString('th-TH') + ' บาท' : '-'}\n💬 ${message || '-'}`
      await fetch('https://notify-api.line.me/api/notify', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.LINE_NOTIFY_TOKEN}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `message=${encodeURIComponent(msg)}`,
      }).catch(e => console.error('LINE notify error:', e))
    }

    return NextResponse.json({ success: true, id: lead.id })
  } catch (err) {
    console.error('Lead creation error:', err)
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 })
  }
}
