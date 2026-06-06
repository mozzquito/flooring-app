'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🪵</span>
          <span className="font-bold text-xl text-wood-800">HarmonyFloor</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link href="/" className="text-charcoal-800 hover:text-wood-600 transition-colors">หน้าแรก</Link>
          <Link href="/products" className="text-charcoal-800 hover:text-wood-600 transition-colors">สินค้า</Link>
          <Link href="/#services" className="text-charcoal-800 hover:text-wood-600 transition-colors">บริการ</Link>
          <Link href="/#calculator" className="text-charcoal-800 hover:text-wood-600 transition-colors">คำนวณราคา</Link>
          <Link href="/contact" className="text-charcoal-800 hover:text-wood-600 transition-colors">ติดต่อ</Link>
        </nav>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={process.env.NEXT_PUBLIC_LINE_URL || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#06C755] text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-[#05a548] transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
            </svg>
            LINE ขอใบเสนอราคา
          </a>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="เมนู"
        >
          <div className={`w-5 h-0.5 bg-charcoal-800 mb-1 transition-all ${menuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
          <div className={`w-5 h-0.5 bg-charcoal-800 mb-1 transition-all ${menuOpen ? 'opacity-0' : ''}`} />
          <div className={`w-5 h-0.5 bg-charcoal-800 transition-all ${menuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t px-4 py-4 flex flex-col gap-4 text-sm font-medium">
          <Link href="/" onClick={() => setMenuOpen(false)}>หน้าแรก</Link>
          <Link href="/products" onClick={() => setMenuOpen(false)}>สินค้า</Link>
          <Link href="/#services" onClick={() => setMenuOpen(false)}>บริการ</Link>
          <Link href="/#calculator" onClick={() => setMenuOpen(false)}>คำนวณราคา</Link>
          <Link href="/contact" onClick={() => setMenuOpen(false)}>ติดต่อ</Link>
          <a
            href={process.env.NEXT_PUBLIC_LINE_URL || '#'}
            className="flex items-center gap-2 bg-[#06C755] text-white px-4 py-2 rounded-full w-fit text-sm font-semibold"
          >
            LINE ขอใบเสนอราคา
          </a>
        </div>
      )}
    </header>
  )
}
