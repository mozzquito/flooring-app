import Link from 'next/link'
import FloorCalculator from '@/components/FloorCalculator'
import { getPayload } from 'payload'
import config from '@payload-config'

async function getFeaturedProducts() {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'products',
      where: { featured: { equals: true }, inStock: { equals: true } },
      limit: 6,
    })
    return docs
  } catch {
    return []
  }
}

async function getServices() {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'services',
      sort: 'order',
      limit: 6,
    })
    return docs
  } catch {
    return []
  }
}

const SERVICE_ICONS: Record<string, string> = {
  wood: '🪵', measure: '📐', design: '🎨',
  install: '🔨', warranty: '🛡️', maintenance: '🧹',
}

const CATEGORY_LABELS: Record<string, string> = {
  solid: 'ไม้จริง', engineered: 'ไม้ประกอบ',
  laminate: 'ลามิเนต', spc: 'SPC/Vinyl', bamboo: 'ไม้ไผ่',
}

export default async function HomePage() {
  const [products, services] = await Promise.all([getFeaturedProducts(), getServices()])

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-charcoal-900 via-wood-900 to-charcoal-900 text-white min-h-[90vh] flex items-center overflow-hidden">
        {/* Decorative grain */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.05) 3px, rgba(255,255,255,0.05) 4px)' }}
        />
        <div className="relative max-w-6xl mx-auto px-4 py-20 text-center">
          <span className="inline-block bg-wood-600/30 text-wood-200 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            🪵 รับปูพื้นไม้ครบวงจร
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            พื้นไม้สวย<br />
            <span className="text-wood-300">เริ่มต้นที่นี่</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            บริการรับปูพื้นไม้ ออกแบบ ติดตั้ง ดูแลรักษาโดยช่างผู้เชี่ยวชาญ
            ราคายุติธรรม รับประกันผลงาน ฟรีสำรวจพื้นที่
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={process.env.NEXT_PUBLIC_LINE_URL || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#06C755] text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-[#05a548] transition-colors shadow-lg"
            >
              <span>💬</span> ขอใบเสนอราคาฟรี
            </a>
            <Link
              href="#calculator"
              className="flex items-center gap-2 bg-white/10 text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-white/20 transition-colors border border-white/20"
            >
              <span>🧮</span> คำนวณราคา
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-md mx-auto">
            {[
              { n: '500+', label: 'โครงการสำเร็จ' },
              { n: '10+', label: 'ปีประสบการณ์' },
              { n: '100%', label: 'รับประกันผลงาน' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-bold text-wood-300">{s.n}</div>
                <div className="text-xs text-gray-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services ── */}
      <section id="services" className="py-20 bg-wood-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-charcoal-800">บริการของเรา</h2>
            <p className="text-gray-500 mt-2">ครบทุกขั้นตอน ตั้งแต่ออกแบบจนถึงติดตั้ง</p>
          </div>
          {services.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((svc: any) => (
                <div key={svc.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-3xl mb-3">{SERVICE_ICONS[svc.icon] || '⚙️'}</div>
                  <h3 className="font-bold text-lg text-charcoal-800 mb-2">{svc.name}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{svc.shortDescription}</p>
                  {svc.priceRange && (
                    <p className="text-wood-600 font-semibold text-sm mt-3">{svc.priceRange}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            /* Default static services if CMS empty */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: '📐', name: 'สำรวจพื้นที่ฟรี', desc: 'ทีมช่างเข้าสำรวจพื้นที่ วัดขนาด แนะนำวัสดุที่เหมาะสมฟรีไม่มีค่าใช้จ่าย' },
                { icon: '🎨', name: 'ออกแบบและเลือกวัสดุ', desc: 'ช่วยเลือกพื้นไม้ที่เข้ากับสไตล์บ้าน ทั้งสี ลาย และวัสดุ' },
                { icon: '🔨', name: 'ติดตั้งโดยช่างมืออาชีพ', desc: 'ช่างผู้เชี่ยวชาญ ทำงานสะอาด ตรงเวลา ไม่รบกวนชีวิตประจำวัน' },
                { icon: '🪵', name: 'จัดหาวัสดุคุณภาพ', desc: 'ไม้จริง ไม้ประกอบ ลามิเนต SPC จากแบรนด์ที่ไว้วางใจได้' },
                { icon: '🛡️', name: 'รับประกันผลงาน', desc: 'รับประกันการติดตั้ง 1 ปี วัสดุตามเงื่อนไขผู้ผลิต' },
                { icon: '🧹', name: 'บริการหลังการขาย', desc: 'แนะนำการดูแลรักษา บริการทำความสะอาดและซ่อมแซม' },
              ].map(s => (
                <div key={s.name} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <h3 className="font-bold text-lg text-charcoal-800 mb-2">{s.name}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Featured Products ── */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-charcoal-800">สินค้าแนะนำ</h2>
              <p className="text-gray-500 mt-2">พื้นไม้คุณภาพสูง เลือกได้ตามสไตล์</p>
            </div>
            <Link href="/products" className="text-wood-600 font-semibold text-sm hover:underline">
              ดูทั้งหมด →
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p: any) => (
                <div key={p.id} className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-[4/3] bg-wood-100 overflow-hidden">
                    {p.images?.[0]?.image?.url ? (
                      <img
                        src={p.images[0].image.url}
                        alt={p.images[0].image.alt || p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl">🪵</div>
                    )}
                  </div>
                  <div className="p-4">
                    <span className="text-xs bg-wood-100 text-wood-700 px-2 py-0.5 rounded-full font-medium">
                      {CATEGORY_LABELS[p.category] || p.category}
                    </span>
                    <h3 className="font-bold text-charcoal-800 mt-2">{p.name}</h3>
                    {p.material && <p className="text-sm text-gray-400">{p.material}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-wood-700 font-bold">
                        ฿{p.pricePerSqm?.toLocaleString('th-TH')}/ตร.ม.
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${p.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {p.inStock ? 'มีสินค้า' : 'สินค้าหมด'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">
              <div className="text-5xl mb-3">🪵</div>
              <p>ยังไม่มีสินค้า — เพิ่มผ่าน CMS Admin</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Calculator ── */}
      <section className="py-20 bg-wood-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-charcoal-800">คำนวณราคาเบื้องต้น</h2>
            <p className="text-gray-500 mt-2">ใส่ขนาดห้องเพื่อประมาณค่าใช้จ่าย</p>
          </div>
          <FloorCalculator />
        </div>
      </section>

      {/* ── Why Us ── */}
      <section className="py-20 bg-charcoal-900 text-white">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-12">ทำไมต้องเลือก HarmonyFloor?</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: '⚡', title: 'รวดเร็ว', desc: 'เข้าสำรวจพื้นที่ภายใน 24 ชั่วโมง' },
              { icon: '💎', title: 'คุณภาพสูง', desc: 'วัสดุนำเข้า มาตรฐานสากล' },
              { icon: '💰', title: 'ราคาโปร่งใส', desc: 'ใบเสนอราคาชัดเจน ไม่มีค่าใช้จ่ายซ่อนเร้น' },
              { icon: '🛡️', title: 'รับประกัน', desc: 'รับประกันผลงาน 1 ปีเต็ม' },
            ].map(w => (
              <div key={w.title}>
                <div className="text-4xl mb-3">{w.icon}</div>
                <div className="font-bold text-lg mb-2 text-wood-300">{w.title}</div>
                <p className="text-gray-400 text-sm">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-16 bg-wood-600">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            พร้อมเริ่มต้นโครงการของคุณ?
          </h2>
          <p className="text-wood-100 mb-8">
            ติดต่อเราวันนี้ รับฟรีสำรวจพื้นที่และใบเสนอราคา ไม่มีค่าใช้จ่าย
          </p>
          <a
            href={process.env.NEXT_PUBLIC_LINE_URL || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-wood-700 px-8 py-3.5 rounded-full font-bold text-base hover:bg-wood-50 transition-colors shadow-md"
          >
            💬 คุยกับเราบน LINE
          </a>
        </div>
      </section>
    </div>
  )
}
