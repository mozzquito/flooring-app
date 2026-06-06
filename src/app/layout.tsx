import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    template: '%s | HarmonyFloor',
    default: 'HarmonyFloor — รับปูพื้นไม้ครบวงจร',
  },
  description: 'บริการรับปูพื้นไม้ ออกแบบ ติดตั้ง ดูแลรักษา โดยช่างผู้เชี่ยวชาญ ราคายุติธรรม รับประกันผลงาน',
  keywords: ['ปูพื้นไม้', 'พื้นไม้', 'ไม้ปูพื้น', 'รับเหมาปูพื้น', 'พื้นลามิเนต'],
  openGraph: {
    siteName: 'HarmonyFloor',
    locale: 'th_TH',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  )
}
