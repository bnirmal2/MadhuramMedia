import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/roles'
import {
  createLatinSlugHook,
  normalizeTextNFC,
  safeRevalidatePaths,
  validateLatinSlug,
} from '../hooks/common'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: 'பிரிவு',
    plural: 'பிரிவுகள்',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'sortOrder'],
    group: 'வகைப்பாடு',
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
        await safeRevalidatePaths(['/', `/${doc.slug}`, '/sitemap.xml'])
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      label: 'பிரிவு பெயர்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'URL Slug (ஆங்கில எழுத்துகளில்)',
      hooks: { beforeValidate: [createLatinSlugHook('name')] },
      validate: validateLatinSlug,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: 'விளக்கம்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'sortOrder',
      type: 'number',
      required: true,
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
