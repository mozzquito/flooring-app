import { getPayload } from 'payload'
import config from '@payload-config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'สินค้าทั้งหมด',
  description: 'พื้นไม้คุณภาพหลากหลายประเภท ไม้จริง ไม้ประกอบ ลามิเนต SPC เลือกได้ตามงบประมาณ',
}

const CATEGORIES = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'solid', label: 'ไม้จริง' },
  { value: 'engineered', label: 'ไม้ประกอบ' },
  { value: 'laminate', label: 'ลามิเนต' },
  { value: 'spc', label: 'SPC/Vinyl' },
  { value: 'bamboo', label: 'ไม้ไผ่' },
]

async function getProducts(category?: string) {
  try {
    const payload = await getPayload({ config })
    const where: any = {}
    if (category && category !== 'all') {
      where.category = { equals: category }
    }
    const { docs } = await payload.find({
      collection: 'products',
      where,
      sort: '-createdAt',
      limit: 50,
    })
    return docs
  } catch {
    return []
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { category?: string }
}) {
  const category = searchParams?.category || 'all'
  const products = await getProducts(category)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-charcoal-900 text-white py-16 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">สินค้าทั้งหมด</h1>
        <p className="text-gray-400">พื้นไม้คุณภาพสูง เลือกได้ตามสไตล์และงบประมาณ</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <a
              key={cat.value}
              href={`/products?category=${cat.value}`}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                category === cat.value
                  ? 'bg-wood-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-wood-50 border border-gray-200'
              }`}
            >
              {cat.label}
            </a>
          ))}
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((p: any) => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow group">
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
                  <h3 className="font-bold text-charcoal-800 mb-1">{p.name}</h3>
                  {p.material && <p className="text-xs text-gray-400 mb-2">{p.material}</p>}
                  {/* Specs row */}
                  <div className="flex gap-2 text-xs text-gray-500 mb-3">
                    {p.thickness && <span className="bg-gray-100 px-2 py-0.5 rounded">{p.thickness}mm</span>}
                    {p.width && <span className="bg-gray-100 px-2 py-0.5 rounded">W{p.width}</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-wood-700 font-bold text-sm">
                      ฿{p.pricePerSqm?.toLocaleString('th-TH')}/ตร.ม.
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${p.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {p.inStock ? 'มีสินค้า' : 'หมด'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-20">
            <div className="text-6xl mb-4">🪵</div>
            <p className="text-lg">ยังไม่มีสินค้าในหมวดนี้</p>
            <p className="text-sm mt-2">เพิ่มสินค้าผ่าน Admin CMS</p>
          </div>
        )}
      </div>
    </div>
  )
}
