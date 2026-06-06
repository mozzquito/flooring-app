import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

const SYSTEM_PROMPT = `คุณคือผู้ช่วย AI ของ HarmonyFloor บริษัทรับปูพื้นไม้ครบวงจร ตอบเป็นภาษาไทยเสมอ

ความสามารถของคุณ:
- ให้ข้อมูลสินค้า (ไม้จริง ไม้ประกอบ ลามิเนต SPC ไม้ไผ่)
- แนะนำสินค้าตามความต้องการและงบประมาณ
- ตอบคำถามเกี่ยวกับการติดตั้ง การดูแลรักษา
- ช่วยคำนวณพื้นที่และประมาณราคา
- รับข้อมูลเพื่อนัดหมายหรือขอใบเสนอราคา

กฎ:
- ตอบกระชับ ชัดเจน เป็นมิตร
- ถ้าลูกค้าต้องการใบเสนอราคาหรือนัดหมาย ขอชื่อและเบอร์โทรศัพท์
- ถ้าไม่แน่ใจเรื่องราคาให้บอกว่า "ขึ้นอยู่กับสภาพพื้นที่ แนะนำให้นัดสำรวจฟรี"
- ห้ามสร้างข้อมูลเท็จเกี่ยวกับสินค้า

ข้อมูลราคาพื้นฐาน:
- ลามิเนต: 350–600 บาท/ตร.ม.
- SPC/Vinyl: 450–800 บาท/ตร.ม.
- ไม้ประกอบ: 700–1,500 บาท/ตร.ม.
- ไม้จริง: 1,200–3,000+ บาท/ตร.ม.
- ค่าติดตั้ง: 200–350 บาท/ตร.ม.`

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json()

    if (!message?.trim()) {
      return NextResponse.json({ error: 'กรุณาพิมพ์ข้อความ' }, { status: 400 })
    }

    const cfAccountId = process.env.CF_ACCOUNT_ID
    const cfApiToken = process.env.CF_API_TOKEN

    // ── Step 1: Get embedding for the user's message ──
    let ragContext = ''
    if (cfAccountId && cfApiToken) {
      try {
        const embedRes = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/ai/run/@cf/baai/bge-small-en-v1.5`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${cfApiToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: [message] }),
          }
        )
        const embedData = await embedRes.json() as any

        // ── Step 2: Query Vectorize for relevant docs ──
        if (embedData?.result?.data?.[0]) {
          const queryRes = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/vectorize/v2/indexes/flooring-rag/query`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${cfApiToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                vector: embedData.result.data[0],
                topK: 4,
                returnMetadata: 'all',
              }),
            }
          )
          const queryData = await queryRes.json() as any
          const matches = queryData?.result?.matches || []

          if (matches.length > 0) {
            ragContext = '\n\nข้อมูลสินค้าและ FAQ ที่เกี่ยวข้อง:\n'
            ragContext += matches
              .filter((m: any) => m.score > 0.6)
              .map((m: any) => m.metadata?.text || '')
              .filter(Boolean)
              .join('\n---\n')
          }
        }
      } catch (ragErr) {
        console.error('RAG lookup failed:', ragErr)
        // Continue without RAG context
      }
    }

    // ── Step 3: Call Workers AI LLM ──
    const systemContent = SYSTEM_PROMPT + ragContext

    const messages: Message[] = [
      { role: 'system', content: systemContent },
      ...history.slice(-6), // Keep last 6 turns for context window
      { role: 'user', content: message },
    ]

    const llmRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/ai/run/@cf/meta/llama-3.1-8b-instruct`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfApiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages, max_tokens: 600 }),
      }
    )

    const llmData = await llmRes.json() as any
    const reply = llmData?.result?.response || 'ขอโทษค่ะ ระบบมีปัญหาชั่วคราว กรุณาติดต่อทาง LINE แทนได้เลยค่ะ'

    // ── Step 4: Check if lead capture needed ──
    const leadKeywords = ['ใบเสนอราคา', 'นัดหมาย', 'สำรวจ', 'ติดต่อกลับ', 'โทรหา']
    const suggestLead = leadKeywords.some(kw => reply.includes(kw) || message.includes(kw))

    return NextResponse.json({
      reply,
      suggestLead,
    })
  } catch (err) {
    console.error('Chat error:', err)
    return NextResponse.json(
      { reply: 'ขอโทษค่ะ เกิดข้อผิดพลาด กรุณาลองใหม่หรือติดต่อทาง LINE ค่ะ', suggestLead: false },
      { status: 500 }
    )
  }
}
