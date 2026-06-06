import type { CollectionConfig } from 'payload'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: {
    singular: 'ลูกค้าสนใจ (Lead)',
    plural: 'ลูกค้าสนใจ (Leads)',
  },
  admin: {
    group: 'การขาย',
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'areaSqm', 'status', 'createdAt'],
    listSearchableFields: ['name', 'phone', 'email'],
  },
  hooks: {
    afterChange: [
      async ({ doc, operation }) => {
        if (operation === 'create') {
          // Trigger LINE OA notification via Cloudflare Queue
          try {
            const notifyUrl = process.env.NEXT_PUBLIC_SERVER_URL
              ? `${process.env.NEXT_PUBLIC_SERVER_URL}/api/notify-lead`
              : null
            if (notifyUrl) {
              await fetch(notifyUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lead: doc }),
              })
            }
          } catch (e) {
            console.error('Lead notify failed:', e)
          }
        }
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'ชื่อ-นามสกุล',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'phone',
          type: 'text',
          label: 'เบอร์โทร',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'email',
          type: 'email',
          label: 'อีเมล',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'address',
      type: 'textarea',
      label: 'ที่อยู่ / พื้นที่ที่ต้องการปู',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'areaSqm',
          type: 'number',
          label: 'พื้นที่ (ตร.ม.)',
          admin: { width: '33%' },
        },
        {
          name: 'preferredDate',
          type: 'date',
          label: 'วันที่สะดวก',
          admin: {
            date: { pickerAppearance: 'dayOnly' },
            width: '33%',
          },
        },
        {
          name: 'budget',
          type: 'number',
          label: 'งบประมาณ (บาท)',
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'interestedProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: 'สินค้าที่สนใจ',
    },
    {
      name: 'message',
      type: 'textarea',
      label: 'ข้อความ / ความต้องการเพิ่มเติม',
    },
    {
      name: 'source',
      type: 'select',
      label: 'ช่องทางที่มา',
      options: [
        { label: 'Chatbot', value: 'chatbot' },
        { label: 'แบบฟอร์มติดต่อ', value: 'contact-form' },
        { label: 'LINE', value: 'line' },
        { label: 'อื่นๆ', value: 'other' },
      ],
      defaultValue: 'contact-form',
    },
    {
      name: 'status',
      type: 'select',
      label: 'สถานะ',
      options: [
        { label: '🆕 ใหม่', value: 'new' },
        { label: '📞 ติดต่อแล้ว', value: 'contacted' },
        { label: '📋 ประเมินแล้ว', value: 'quoted' },
        { label: '✅ ปิดงาน', value: 'closed' },
        { label: '❌ ยกเลิก', value: 'cancelled' },
      ],
      defaultValue: 'new',
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'บันทึกภายใน (Admin only)',
      admin: { condition: () => true },
    },
  ],
  timestamps: true,
}
