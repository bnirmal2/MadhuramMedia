import type { Block } from 'payload'
import { isAllowedEmbedUrl } from '../../lib/security/embed-sanitizer'
import { toNFC } from '../../lib/security/unicode'

export const VideoEmbedBlock: Block = {
  slug: 'videoEmbed',
  labels: {
    singular: 'காணொளி / சமூகப் பதிவு (Embed)',
    plural: 'காணொளிகள் / சமூகப் பதிவுகள்',
  },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      label: 'YouTube, Vimeo அல்லது X இணைப்பு',
      validate: (value: string | null | undefined) => {
        if (!value) return 'இணைப்பு அவசியம்'
        if (!isAllowedEmbedUrl(value)) {
          return 'அனுமதிக்கப்பட்ட HTTPS YouTube, Vimeo அல்லது X பதிவு இணைப்பை மட்டும் உள்ளிடவும்.'
        }
        return true
      },
    },
    {
      name: 'caption',
      type: 'text',
      localized: true,
      label: 'அடிக்குறிப்பு',
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? toNFC(value) : value)],
      },
    },
  ],
}

export const PullQuoteBlock: Block = {
  slug: 'pullQuote',
  labels: {
    singular: 'முக்கிய மேற்கோள்',
    plural: 'முக்கிய மேற்கோள்கள்',
  },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      localized: true,
      label: 'மேற்கோள் உரை',
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? toNFC(value) : value)],
      },
    },
    {
      name: 'attribution',
      type: 'text',
      localized: true,
      label: 'கூறியவர்',
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? toNFC(value) : value)],
      },
    },
  ],
}

export const CalloutBlock: Block = {
  slug: 'callout',
  labels: {
    singular: 'சிறப்புக் குறிப்புப் பெட்டி',
    plural: 'சிறப்புக் குறிப்புப் பெட்டிகள்',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: 'தலைப்பு',
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? toNFC(value) : value)],
      },
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      localized: true,
      label: 'உள்ளடக்கம்',
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? toNFC(value) : value)],
      },
    },
  ],
}

export const ArticleRichTextBlocks: Block[] = [VideoEmbedBlock, PullQuoteBlock, CalloutBlock]
