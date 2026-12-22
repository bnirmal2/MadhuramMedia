import type { CollectionConfig } from 'payload'
import { isAdminOrEditor, isAuthenticated } from '../access/roles'
import { normalizeTextNFC } from '../hooks/common'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'படம்',
    plural: 'ஊடகங்கள் (படங்கள்)',
  },
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'credit', 'updatedAt'],
    group: 'ஊடகம்',
  },
  access: {
    read: () => true,
    create: isAuthenticated,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumb',
    imageSizes: [
      {
        name: 'thumb',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 800,
        height: 450,
        position: 'centre',
      },
      {
        name: 'hero',
        width: 1600,
        height: 900,
        position: 'centre',
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      label: 'மாற்று உரை (Alt text)',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'caption',
      type: 'text',
      localized: true,
      label: 'படக் குறிப்பு',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'பட உரிமை / நன்றி (Credit)',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
  ],
}
