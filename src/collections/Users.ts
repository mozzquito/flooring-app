import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
    group: 'การจัดการระบบ',
  },
  labels: {
    singular: 'ผู้ดูแลระบบ',
    plural: 'ผู้ดูแลระบบ',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'ชื่อ',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      label: 'บทบาท',
      defaultValue: 'admin',
      options: [
        { label: 'Super Admin', value: 'superadmin' },
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
    },
  ],
}
