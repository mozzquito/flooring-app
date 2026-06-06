import type { CollectionConfig } from 'payload'

export const FAQs: CollectionConfig = {
  slug: 'faqs',
  labels: {
    singular: 'คำถามที่พบบ่อย',
    plural: 'คำถามที่พบบ่อย',
  },
  admin: {
    group: 'เนื้อหาเว็บไซต์',
    useAsTitle: 'question',
    defaultColumns: ['question', 'category', 'order'],
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      label: 'คำถาม',
      required: true,
    },
    {
      name: 'answer',
      type: 'richText',
      label: 'คำตอบ',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      label: 'หมวดหมู่',
      options: [
        { label: 'สินค้า', value: 'product' },
        { label: 'การติดตั้ง', value: 'installation' },
        { label: 'การดูแลรักษา', value: 'maintenance' },
        { label: 'ราคา / การชำระเงิน', value: 'pricing' },
        { label: 'การรับประกัน', value: 'warranty' },
        { label: 'ทั่วไป', value: 'general' },
      ],
      defaultValue: 'general',
    },
    {
      name: 'order',
      type: 'number',
      label: 'ลำดับ',
      defaultValue: 99,
    },
    {
      name: 'showOnChatbot',
      type: 'checkbox',
      label: 'ใช้ใน AI Chatbot (RAG)',
      defaultValue: true,
      admin: {
        description: 'เปิดใช้งานเพื่อให้ AI chatbot ตอบคำถามนี้ได้',
      },
    },
  ],
}
