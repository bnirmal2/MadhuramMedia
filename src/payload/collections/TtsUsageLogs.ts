import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/roles'

export const TtsUsageLogs: CollectionConfig = {
  slug: 'tts-usage-logs',
  labels: {
    singular: 'TTS பயன்பாட்டுப் பதிவு',
    plural: 'TTS பயன்பாட்டுப் பதிவுகள்',
  },
  admin: {
    useAsTitle: 'monthKey',
    defaultColumns: ['monthKey', 'provider', 'charactersUsed', 'status', 'article', 'createdAt'],
    group: 'ஒலி & TTS',
  },
  access: {
    read: isAdminOrEditor,
    create: isAdmin,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'article',
      type: 'relationship',
      relationTo: 'articles',
      label: 'கட்டுரை',
    },
    {
      name: 'provider',
      type: 'select',
      required: true,
      label: 'வழங்குநர்',
      options: [
        { label: 'Azure AI Speech', value: 'azure' },
        { label: 'Google Cloud TTS', value: 'google' },
        { label: 'Sarvam AI', value: 'sarvam' },
        { label: 'Mock', value: 'mock' },
      ],
    },
    {
      name: 'voice',
      type: 'text',
      label: 'குரல்',
    },
    {
      name: 'charactersUsed',
      type: 'number',
      required: true,
      min: 0,
      label: 'எழுத்துகளின் எண்ணிக்கை',
    },
    {
      name: 'monthKey',
      type: 'text',
      required: true,
      index: true,
      label: 'மாதம் (YYYY-MM)',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      label: 'நிலை',
      options: [
        { label: 'வெற்றி', value: 'success' },
        { label: 'தோல்வி', value: 'failed' },
      ],
    },
    {
      name: 'triggeredBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'இயக்கியவர்',
    },
    {
      name: 'durationMs',
      type: 'number',
      label: 'எடுத்த நேரம் (ms)',
    },
    {
      name: 'errorMessage',
      type: 'textarea',
      label: 'பிழைச் செய்தி',
    },
  ],
}
