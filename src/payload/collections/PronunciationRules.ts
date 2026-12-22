import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access/roles'
import { normalizeTextNFC } from '../hooks/common'

export const PronunciationRules: CollectionConfig = {
  slug: 'pronunciation-rules',
  labels: {
    singular: 'உச்சரிப்பு விதி',
    plural: 'உச்சரிப்பு விதிகள்',
  },
  admin: {
    useAsTitle: 'term',
    defaultColumns: ['term', 'replacement', 'providerScope', 'isActive'],
    group: 'ஒலி & TTS',
  },
  access: {
    read: isAdminOrEditor,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    {
      name: 'term',
      type: 'text',
      required: true,
      label: 'மூலச் சொல்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'replacement',
      type: 'text',
      required: true,
      label: 'உச்சரிப்பு மாற்றுச் சொல்',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'providerScope',
      type: 'select',
      defaultValue: 'all',
      label: 'வழங்குநர் வரம்பு',
      options: [
        { label: 'அனைத்து வழங்குநர்கள்', value: 'all' },
        { label: 'Azure AI Speech', value: 'azure' },
        { label: 'Google Cloud TTS', value: 'google' },
        { label: 'Sarvam AI', value: 'sarvam' },
      ],
    },
    {
      name: 'notes',
      type: 'text',
      label: 'குறிப்பு',
      hooks: { beforeValidate: [normalizeTextNFC] },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      label: 'செயல்பாட்டில் உள்ளது',
    },
  ],
}
