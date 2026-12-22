import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/roles'
import { createLatinSlugHook, normalizeTextNFC, validateLatinSlug } from '../hooks/common'

export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: {
    singular: 'குறிச்சொல்',
    plural: 'குறிச்சொற்கள்',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'வகைப்பாடு',
  },
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      label: 'குறிச்சொல்',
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
  ],
}
