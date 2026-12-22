import type { CollectionConfig } from 'payload'
import { canReadSelfOrAdmin, isAdmin, isAdminField } from '../access/roles'
import { normalizeTextNFC } from '../hooks/common'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'பயனர்',
    plural: 'பயனர்கள்',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 15 minutes
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: 'நிர்வாகம்',
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    read: canReadSelfOrAdmin,
    create: isAdmin,
    update: ({ req, id }) => {
      if (!req.user) return false
      const role = (req.user as { role?: string }).role
      if (role === 'admin') return true
      return String(req.user.id) === String(id)
    },
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'பெயர்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'author',
      label: 'பொறுப்பு (Role)',
      saveToJWT: true,
      access: {
        create: isAdminField,
        update: isAdminField,
      },
      options: [
        { label: 'நிர்வாகி (Admin)', value: 'admin' },
        { label: 'ஆசிரியர் (Editor)', value: 'editor' },
        { label: 'எழுத்தாளர் (Author)', value: 'author' },
      ],
    },
    {
      name: 'authorProfile',
      type: 'relationship',
      relationTo: 'authors',
      label: 'எழுத்தாளர் சுயவிவரம்',
    },
  ],
}
