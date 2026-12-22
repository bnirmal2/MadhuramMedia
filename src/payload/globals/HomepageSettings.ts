import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '../access/roles'
import { safeRevalidatePaths } from '../hooks/common'

export const HomepageSettings: GlobalConfig = {
  slug: 'homepage-settings',
  label: 'முகப்பு அமைப்புகள்',
  admin: {
    group: 'நிர்வாகம்',
  },
  versions: {
    max: 15,
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  hooks: {
    afterChange: [
      async () => {
        await safeRevalidatePaths(['/'])
      },
    ],
  },
  fields: [
    {
      name: 'topStory',
      type: 'relationship',
      relationTo: 'articles',
      label: 'முதன்மைக் கட்டுரை (காலியாக இருந்தால் தானாக நிரப்பப்படும்)',
    },
    {
      name: 'featuredStories',
      type: 'array',
      maxRows: 6,
      label: 'சிறப்புக் கட்டுரைகள் (வரிசை மாற்றலாம்)',
      fields: [
        {
          name: 'article',
          type: 'relationship',
          relationTo: 'articles',
          required: true,
          label: 'கட்டுரை',
        },
      ],
    },
    {
      name: 'sectionOrder',
      type: 'array',
      label: 'முகப்புப் பிரிவுகளின் வரிசை',
      defaultValue: [
        { sectionKey: 'latest_news', enabled: true },
        { sectionKey: 'categories', enabled: true },
        { sectionKey: 'special_series', enabled: true },
        { sectionKey: 'interviews_reviews', enabled: true },
        { sectionKey: 'most_read', enabled: true },
      ],
      fields: [
        {
          name: 'sectionKey',
          type: 'select',
          required: true,
          label: 'பிரிவு',
          options: [
            { label: 'அண்மைச் செய்திகள்', value: 'latest_news' },
            { label: 'பிரிவுகள் தொகுப்பு', value: 'categories' },
            { label: 'சிறப்புத் தொடர்கள்', value: 'special_series' },
            { label: 'நேர்காணல்கள் & விமர்சனங்கள்', value: 'interviews_reviews' },
            { label: 'அதிகம் படிக்கப்பட்டவை (7 நாட்கள்)', value: 'most_read' },
          ],
        },
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
          label: 'காட்டுக',
        },
      ],
    },
    {
      name: 'categorySlots',
      type: 'array',
      label: 'பிரிவு வாரியான முதன்மைக் கட்டுரைகள்',
      fields: [
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'categories',
          required: true,
          label: 'பிரிவு',
        },
        {
          name: 'pinnedArticles',
          type: 'relationship',
          relationTo: 'articles',
          hasMany: true,
          label: 'தேர்ந்தெடுத்த கட்டுரைகள்',
        },
        {
          name: 'maxItems',
          type: 'number',
          defaultValue: 4,
          min: 1,
          max: 8,
          label: 'அதிகபட்ச கட்டுரைகள்',
        },
      ],
    },
    {
      name: 'featuredSeries',
      type: 'relationship',
      relationTo: 'series',
      hasMany: true,
      label: 'முகப்புச் சிறப்புத் தொடர்கள்',
    },
    {
      name: 'interviewReviewPins',
      type: 'relationship',
      relationTo: 'articles',
      hasMany: true,
      label: 'நேர்காணல்கள் & விமர்சனங்கள் (தேர்ந்தெடுத்தவை)',
    },
  ],
}
