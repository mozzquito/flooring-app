import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: {
    singular: 'สินค้า',
    plural: 'สินค้า',
  },
  admin: {
    group: 'เนื้อหาเว็บไซต์',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'pricePerSqm', 'inStock', 'featured'],
    listSearchableFields: ['name', 'category', 'material'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'ชื่อสินค้า',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug (URL)',
      required: true,
      unique: true,
      admin: {
        description: 'ใช้สำหรับ URL เช่น oak-natural-120mm',
      },
    },
    {
      name: 'category',
      type: 'select',
      label: 'หมวดหมู่',
      required: true,
      options: [
        { label: 'ไม้จริง (Solid Wood)', value: 'solid' },
        { label: 'ไม้ประกอบ (Engineered Wood)', value: 'engineered' },
        { label: 'ลามิเนต (Laminate)', value: 'laminate' },
        { label: 'SPC / Vinyl', value: 'spc' },
        { label: 'ไม้ไผ่ (Bamboo)', value: 'bamboo' },
      ],
    },
    {
      name: 'material',
      type: 'text',
      label: 'วัสดุหลัก',
      admin: { description: 'เช่น ไม้โอ๊ค, ไม้สัก, ไม้แอช' },
    },
    {
      name: 'images',
      type: 'array',
      label: 'รูปภาพสินค้า',
      minRows: 1,
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'description',
      type: 'richText',
      label: 'รายละเอียด',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'thickness',
          type: 'number',
          label: 'ความหนา (mm)',
          admin: { width: '25%' },
        },
        {
          name: 'width',
          type: 'number',
          label: 'ความกว้าง (mm)',
          admin: { width: '25%' },
        },
        {
          name: 'length',
          type: 'number',
          label: 'ความยาว (mm)',
          admin: { width: '25%' },
        },
        {
          name: 'pricePerSqm',
          type: 'number',
          label: 'ราคา (บาท/ตร.ม.)',
          required: true,
          admin: { width: '25%' },
        },
      ],
    },
    {
      name: 'installationCostPerSqm',
      type: 'number',
      label: 'ค่าติดตั้ง (บาท/ตร.ม.)',
      admin: { description: 'ค่าแรงปูพื้น ไม่รวมวัสดุ' },
    },
    {
      name: 'specs',
      type: 'array',
      label: 'สเปคเพิ่มเติม',
      fields: [
        { name: 'label', type: 'text', label: 'หัวข้อ' },
        { name: 'value', type: 'text', label: 'ค่า' },
      ],
    },
    {
      name: 'colors',
      type: 'array',
      label: 'สีที่มี',
      fields: [
        { name: 'colorName', type: 'text', label: 'ชื่อสี' },
        { name: 'hexCode', type: 'text', label: 'Hex Code' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'inStock',
          type: 'checkbox',
          label: 'มีสินค้า',
          defaultValue: true,
          admin: { width: '33%' },
        },
        {
          name: 'featured',
          type: 'checkbox',
          label: 'แนะนำ (หน้าแรก)',
          defaultValue: false,
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'seoDescription',
      type: 'textarea',
      label: 'SEO Description',
      admin: {
        description: 'สรุปสั้นๆ สำหรับ Google (max 160 ตัวอักษร)',
      },
    },
  ],
}
