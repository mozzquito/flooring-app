'use client'

import { useState } from 'react'

export default function FloorCalculator() {
  const [width, setWidth] = useState('')
  const [length, setLength] = useState('')
  const [pricePerSqm, setPricePerSqm] = useState('800')
  const [installCost, setInstallCost] = useState('250')
  const [wasteFactor, setWasteFactor] = useState('10')
  const [result, setResult] = useState<null | {
    area: number
    areaWithWaste: number
    materialCost: number
    installationCost: number
    total: number
  }>(null)

  const calculate = () => {
    const w = parseFloat(width)
    const l = parseFloat(length)
    const price = parseFloat(pricePerSqm)
    const install = parseFloat(installCost)
    const waste = parseFloat(wasteFactor)

    if (!w || !l || w <= 0 || l <= 0) return

    const area = w * l
    const areaWithWaste = area * (1 + waste / 100)
    const materialCost = areaWithWaste * price
    const installationCost = area * install
    const total = materialCost + installationCost

    setResult({ area, areaWithWaste, materialCost, installationCost, total })
  }

  const fmt = (n: number) =>
    n.toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 0 })

  return (
    <div id="calculator" className="bg-white rounded-2xl shadow-lg p-6 md:p-8 max-w-2xl mx-auto">
      <h3 className="text-xl font-bold text-charcoal-800 mb-6">🧮 คำนวณพื้นที่และราคาเบื้องต้น</h3>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">ความกว้าง (เมตร)</label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={width}
            onChange={e => setWidth(e.target.value)}
            placeholder="เช่น 4.5"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">ความยาว (เมตร)</label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={length}
            onChange={e => setLength(e.target.value)}
            placeholder="เช่น 6"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">ราคาวัสดุ (บาท/ตร.ม.)</label>
          <input
            type="number"
            min="0"
            value={pricePerSqm}
            onChange={e => setPricePerSqm(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">ค่าติดตั้ง (บาท/ตร.ม.)</label>
          <input
            type="number"
            min="0"
            value={installCost}
            onChange={e => setInstallCost(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-600 mb-1">
            % ค่าเผื่อเศษวัสดุ (แนะนำ 10%)
          </label>
          <input
            type="number"
            min="0"
            max="30"
            value={wasteFactor}
            onChange={e => setWasteFactor(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400"
          />
        </div>
      </div>

      <button
        onClick={calculate}
        className="w-full bg-wood-600 hover:bg-wood-700 text-white font-semibold py-3 rounded-xl transition-colors mb-4"
      >
        คำนวณ
      </button>

      {result && (
        <div className="bg-wood-50 rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">พื้นที่ห้อง</span>
            <span className="font-medium">{fmt(result.area)} ตร.ม.</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">พื้นที่สั่งวัสดุ (รวมเผื่อเศษ)</span>
            <span className="font-medium">{fmt(result.areaWithWaste)} ตร.ม.</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">ค่าวัสดุ</span>
            <span className="font-medium">{fmt(result.materialCost)} บาท</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">ค่าติดตั้ง</span>
            <span className="font-medium">{fmt(result.installationCost)} บาท</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-wood-200 font-bold text-base">
            <span className="text-charcoal-800">รวมประมาณการ</span>
            <span className="text-wood-700">{fmt(result.total)} บาท</span>
          </div>
          <p className="text-xs text-gray-400 pt-1">
            * ราคาประมาณการเบื้องต้น ราคาจริงอาจแตกต่างตามสภาพพื้นที่
          </p>
        </div>
      )}
    </div>
  )
}
