/**
 * POST /api/sync
 * Syncs products and FAQs from Payload CMS → Cloudflare Vectorize
 * Run once after data entry, or trigger via webhook on content update
 *
 * Protect with: Authorization: Bearer <SYNC_SECRET>
 */

import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export const runtime = 'nodejs'
const MAX_BATCH_SIZE = 100

async function embedTexts(texts: string[], cfAccountId: string, cfApiToken: string): Promise<number[][]> {
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/ai/run/@cf/baai/bge-small-en-v1.5`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfApiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: texts }),
    }
  )
  const data = await res.json() as any
  return data?.result?.data || []
}

async function upsertToVectorize(
  vectors: { id: string; values: number[]; metadata: Record<string, string> }[],
  cfAccountId: string,
  cfApiToken: string
) {
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/vectorize/v2/indexes/flooring-rag/upsert`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfApiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ vectors }),
    }
  )
  return res.json()
}

export async function POST(req: NextRequest) {
  // Auth check
  const authHeader = req.headers.get('Authorization')
  const syncSecret = process.env.SYNC_SECRET || process.env.PAYLOAD_SECRET
  if (authHeader !== `Bearer ${syncSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const cfAccountId = process.env.CF_ACCOUNT_ID
  const cfApiToken = process.env.CF_API_TOKEN

  if (!cfAccountId || !cfApiToken) {
    return NextResponse.json({ error: 'CF_ACCOUNT_ID and CF_API_TOKEN required' }, { status: 500 })
  }

  const payload = await getPayload({ config })
  const stats = { products: 0, faqs: 0 }

  // ── Sync Products ──
  const { docs: products } = await payload.find({
    collection: 'products',
    limit: 200,
  })

  const productTexts = products.map((p: any) => {
    const specs = p.specs?.map((s: any) => `${s.label}: ${s.value}`).join(', ') || ''
    return [
      `สินค้า: ${p.name}`,
      `หมวดหมู่: ${p.category}`,
      `วัสดุ: ${p.material || '-'}`,
      `ราคา: ${p.pricePerSqm} บาท/ตร.ม.`,
      `ค่าติดตั้ง: ${p.installationCostPerSqm || '-'} บาท/ตร.ม.`,
      `ความหนา: ${p.thickness || '-'}mm`,
      specs,
    ].filter(Boolean).join('\n')
  })

  // Batch embed
  for (let i = 0; i < productTexts.length; i += MAX_BATCH_SIZE) {
    const batch = productTexts.slice(i, i + MAX_BATCH_SIZE)
    const batchProducts = products.slice(i, i + MAX_BATCH_SIZE)
    const embeddings = await embedTexts(batch, cfAccountId, cfApiToken)

    const vectors = embeddings.map((values, idx) => ({
      id: `product-${batchProducts[idx].id}`,
      values,
      metadata: {
        type: 'product',
        text: batch[idx],
        name: batchProducts[idx].name,
        category: batchProducts[idx].category,
      },
    }))

    await upsertToVectorize(vectors, cfAccountId, cfApiToken)
    stats.products += vectors.length
  }

  // ── Sync FAQs ──
  const { docs: faqs } = await payload.find({
    collection: 'faqs',
    where: { showOnChatbot: { equals: true } },
    limit: 200,
  })

  // Simple text extraction from Lexical rich text
  const extractText = (richText: any): string => {
    if (!richText?.root?.children) return ''
    return richText.root.children
      .map((node: any) => {
        if (node.type === 'paragraph') {
          return node.children?.map((c: any) => c.text || '').join('') || ''
        }
        return ''
      })
      .filter(Boolean)
      .join(' ')
  }

  const faqTexts = faqs.map((f: any) => {
    const answerText = extractText(f.answer)
    return `คำถาม: ${f.question}\nคำตอบ: ${answerText}`
  })

  for (let i = 0; i < faqTexts.length; i += MAX_BATCH_SIZE) {
    const batch = faqTexts.slice(i, i + MAX_BATCH_SIZE)
    const batchFaqs = faqs.slice(i, i + MAX_BATCH_SIZE)
    const embeddings = await embedTexts(batch, cfAccountId, cfApiToken)

    const vectors = embeddings.map((values, idx) => ({
      id: `faq-${batchFaqs[idx].id}`,
      values,
      metadata: {
        type: 'faq',
        text: batch[idx],
        question: batchFaqs[idx].question,
        category: batchFaqs[idx].category || 'general',
      },
    }))

    await upsertToVectorize(vectors, cfAccountId, cfApiToken)
    stats.faqs += vectors.length
  }

  return NextResponse.json({
    success: true,
    synced: stats,
    message: `Synced ${stats.products} products and ${stats.faqs} FAQs to Vectorize`,
  })
}
