import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'รูปภาพ / ไฟล์',
    plural: 'รูปภาพ / ไฟล์',
  },
  admin: {
    group: 'สื่อ',
  },
  upload: {
    staticDir: '../public/media',
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, crop: 'center' },
      { name: 'card', width: 800, height: 600, crop: 'center' },
      { name: 'hero', width: 1920, height: 1080, crop: 'center' },
    ],
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'คำอธิบายรูป (Alt Text)',
      required: true,
    },
    {
      name: 'caption',
      type: 'text',
      label: 'คำบรรยาย',
    },
  ],
}
