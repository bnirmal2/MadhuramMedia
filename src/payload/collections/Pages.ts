import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/roles'
import {
  createLatinSlugHook,
  normalizeTextNFC,
  safeRevalidatePaths,
  validateLatinSlug,
} from '../hooks/common'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: 'நிலைப் பக்கம்',
    plural: 'நிலைப் பக்கங்கள்',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    group: 'உள்ளடக்கம்',
  },
  versions: {
    maxPerDoc: 15,
    drafts: true,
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
        if (doc.slug) await safeRevalidatePaths([`/${doc.slug}`, '/sitemap.xml'])
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: 'பக்கத் தலைப்பு',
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
      name: 'content',
      type: 'richText',
      localized: true,
      label: 'உள்ளடக்கம்',
      editor: lexicalEditor(),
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
