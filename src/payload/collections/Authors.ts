import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/roles'
import {
  createLatinSlugHook,
  normalizeTextNFC,
  safeRevalidatePaths,
  validateLatinSlug,
} from '../hooks/common'

export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: {
    singular: 'எழுத்தாளர்',
    plural: 'எழுத்தாளர்கள்',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'roleTitle', 'slug', 'isActive'],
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
        await safeRevalidatePaths([`/author/${doc.slug}`, '/sitemap.xml'])
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      label: 'எழுத்தாளர் பெயர்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'URL Slug',
      hooks: { beforeValidate: [createLatinSlugHook('name')] },
      validate: validateLatinSlug,
    },
    {
      name: 'roleTitle',
      type: 'text',
      localized: true,
      label: 'பொறுப்பு / பதவி',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'bio',
      type: 'textarea',
      localized: true,
      label: 'சுயவிவரம்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: 'புகைப்படம்',
    },
    {
      name: 'socialLinks',
      type: 'group',
      label: 'சமூக வலைத்தளங்கள்',
      fields: [
        { name: 'x', type: 'text', label: 'X (Twitter) URL' },
        { name: 'instagram', type: 'text', label: 'Instagram URL' },
        { name: 'website', type: 'text', label: 'Website URL' },
      ],
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      label: 'செயல்பாட்டில் உள்ளார்',
      admin: { position: 'sidebar' },
    },
  ],
}
