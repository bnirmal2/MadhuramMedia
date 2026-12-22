import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access/roles'
import { normalizeTextNFC } from '../hooks/common'

export const AudioMedia: CollectionConfig = {
  slug: 'audio-media',
  labels: {
    singular: 'ஒலி கோப்பு (MP3)',
    plural: 'ஒலி கோப்புகள்',
  },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'filename', 'source', 'durationSeconds', 'updatedAt'],
    group: 'ஊடகம்',
  },
  access: {
    read: () => true,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  upload: {
    mimeTypes: ['audio/mpeg', 'audio/mp3'],
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      label: 'ஒலி விவரம்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'manual',
      label: 'மூலம்',
      options: [
        { label: 'செயற்கை நுண்ணறிவுக் குரல் (AI)', value: 'ai' },
        { label: 'கைமுறை பதிவேற்றம் (Manual)', value: 'manual' },
      ],
    },
    {
      name: 'durationSeconds',
      type: 'number',
      label: 'நீளம் (விநாடிகள்)',
      min: 0,
    },
  ],
}
