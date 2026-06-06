import type { CollectionConfig } from 'payload'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: {
    singular: 'บริการ',
    plural: 'บริการ',
  },
  admin: {
    group: 'เนื้อหาเว็บไซต์',
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'ชื่อบริการ',
      required: true,
    },
    {
      name: 'icon',
      type: 'select',
      label: 'ไอคอน',
      options: [
        { label: '🪵 ปูพื้นไม้', value: 'wood' },
        { label: '📐 วัดพื้นที่', value: 'measure' },
        { label: '🎨 ออกแบบ', value: 'design' },
        { label: '🔨 ติดตั้ง', value: 'install' },
        { label: '🛡️ รับประกัน', value: 'warranty' },
        { label: '🧹 ดูแลรักษา', value: 'maintenance' },
      ],
    },
    {
      name: 'shortDescription',
      type: 'textarea',
      label: 'รายละเอียดสั้น',
      required: true,
    },
    {
      name: 'description',
      type: 'richText',
      label: 'รายละเอียดเต็ม',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'รูปภาพ',
    },
    {
      name: 'priceRange',
      type: 'text',
      label: 'ช่วงราคา',
      admin: { description: 'เช่น เริ่มต้น 450 บาท/ตร.ม.' },
    },
    {
      name: 'features',
      type: 'array',
      label: 'จุดเด่น',
      fields: [
        { name: 'feature', type: 'text', label: 'จุดเด่น' },
      ],
    },
    {
      name: 'order',
      type: 'number',
      label: 'ลำดับการแสดง',
      defaultValue: 99,
    },
  ],
}
