import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/roles'
import {
  createLatinSlugHook,
  normalizeTextNFC,
  safeRevalidatePaths,
  validateLatinSlug,
} from '../hooks/common'

export const Series: CollectionConfig = {
  slug: 'series',
  labels: {
    singular: 'தொடர்',
    plural: 'சிறப்புத் தொடர்கள்',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'isFeatured', 'sortOrder'],
    group: 'உள்ளடக்கம்',
  },
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc }) => {
        await safeRevalidatePaths(['/', `/series/${doc.slug}`, '/sitemap.xml'])
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: 'தொடர் தலைப்பு',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'URL Slug',
      hooks: { beforeValidate: [createLatinSlugHook('title')] },
      validate: validateLatinSlug,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: 'தொடர் விளக்கம்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: 'முகப்புப் படம்',
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
      label: 'முகப்பில் காட்டுக',
      admin: { position: 'sidebar' },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 1,
      label: 'வரிசை எண்',
      admin: { position: 'sidebar' },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO',
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
          localized: true,
          label: 'SEO தலைப்பு',
          hooks: { beforeValidate: [normalizeTextNFC] },
        },
        {
          name: 'metaDescription',
          type: 'textarea',
          localized: true,
          label: 'SEO விளக்கம்',
          hooks: { beforeValidate: [normalizeTextNFC] },
        },
      ],
    },
  ],
}
