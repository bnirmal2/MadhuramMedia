import { lexicalEditor, BlocksFeature } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import {
  computeAudioSourceHash,
  computeReadingTimeMinutes,
  extractLexicalPlainText,
} from '../../lib/editorial/lexical-text'
import {
  canDeleteArticle,
  canReadPublishedOrEditorial,
  canTransitionWorkflow,
  canUpdateArticle,
  isAdminOrEditorField,
  isAuthenticated,
  type UserRole,
} from '../access/roles'
import { ArticleRichTextBlocks } from '../blocks'
import {
  createLatinSlugHook,
  normalizeTextNFC,
  safeRevalidatePaths,
  validateLatinSlug,
} from '../hooks/common'

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: {
    singular: 'கட்டுரை',
    plural: 'கட்டுரைகள்',
  },
  admin: {
    useAsTitle: 'headline',
    defaultColumns: ['headline', 'category', 'type', 'workflowStatus', 'publishedAt', 'updatedAt'],
    group: 'உள்ளடக்கம்',
    livePreview: {
      url: ({ data }) => {
        const slug = typeof data?.slug === 'string' ? data.slug : ''
        const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
        const secret = process.env.PREVIEW_SECRET || ''
        return `${base}/api/preview?slug=${encodeURIComponent(slug)}&secret=${encodeURIComponent(secret)}`
      },
    },
  },
  versions: {
    maxPerDoc: 25,
    drafts: {
      autosave: {
        interval: 2500,
      },
      schedulePublish: true,
    },
  },
  access: {
    read: canReadPublishedOrEditorial,
    create: isAuthenticated,
    update: canUpdateArticle,
    delete: canDeleteArticle,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation, req }) => {
        const next = { ...data }
        const userRole = (req.user as { role?: UserRole } | undefined)?.role

        if (operation === 'create' && req.user && !next.createdBy) {
          next.createdBy = req.user.id
        }

        // Enforce workflow transitions server-side
        const previousStatus = originalDoc?.workflowStatus ?? 'draft'
        const requestedStatus = next.workflowStatus ?? previousStatus
        if (req.user && !canTransitionWorkflow(userRole, previousStatus, requestedStatus)) {
          throw new Error(
            'இந்த நிலையை மாற்ற உங்களுக்கு அனுமதி இல்லை. எழுத்தாளர்கள் மதிப்பாய்விற்கு மட்டுமே சமர்ப்பிக்க முடியும்.',
          )
        }

        // Keep Payload _status aligned when publishing/unpublishing
        if (requestedStatus === 'published' && !next.publishedAt && !originalDoc?.publishedAt) {
          next.publishedAt = new Date().toISOString()
        }
        if (requestedStatus === 'published') {
          next._status = 'published'
        } else if (
          requestedStatus === 'unpublished' ||
          requestedStatus === 'draft' ||
          requestedStatus === 'in_review'
        ) {
          next._status = 'draft'
        }

        // Auto-extract searchText & readingTime
        const headline = String(next.headline ?? originalDoc?.headline ?? '')
        const subheadline = String(next.subheadline ?? originalDoc?.subheadline ?? '')
        const content = next.content ?? originalDoc?.content
        const plainBody = extractLexicalPlainText(content)
        const combinedSearchText = [headline, subheadline, plainBody]
          .filter(Boolean)
          .join(' ')
          .normalize('NFC')
          .slice(0, 20000)

        next.searchText = combinedSearchText
        if (!next.readingTimeMinutes || operation === 'create') {
          next.readingTimeMinutes = computeReadingTimeMinutes(`${headline} ${subheadline} ${plainBody}`)
        }

        // Flag existing AI audio as outdated when text content changes
        const prevAudio = (originalDoc?.audio ?? {}) as Record<string, unknown>
        const nextAudio = ((next.audio ?? {}) as Record<string, unknown>) || {}
        const storedHash = (nextAudio.sourceTextHash ?? prevAudio.sourceTextHash) as
          | string
          | undefined
        const currentAudioStatus = (nextAudio.status ?? prevAudio.status ?? 'none') as string
        const audioSource = (nextAudio.source ?? prevAudio.source ?? 'ai') as string

        if (storedHash && audioSource === 'ai' && (currentAudioStatus === 'approved' || currentAudioStatus === 'draft')) {
          const newHash = computeAudioSourceHash({
            headline,
            subheadline,
            bodyText: plainBody,
          })
          if (newHash !== storedHash) {
            next.audio = {
              ...prevAudio,
              ...nextAudio,
              status: 'outdated',
            }
          }
        }

        return next
      },
    ],
    afterChange: [
      async ({ doc }) => {
        const paths = ['/', '/search', '/sitemap.xml', '/news-sitemap.xml', '/rss.xml']
        if (doc.slug) paths.push(`/article/${doc.slug}`)
        await safeRevalidatePaths(paths)
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        const paths = ['/', '/sitemap.xml', '/news-sitemap.xml', '/rss.xml']
        if (doc?.slug) paths.push(`/article/${doc.slug}`)
        await safeRevalidatePaths(paths)
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'கட்டுரை',
          fields: [
            {
              name: 'headline',
              type: 'text',
              required: true,
              localized: true,
              label: 'தலைப்பு',
              hooks: { beforeValidate: [normalizeTextNFC] },
            },
            {
              name: 'subheadline',
              type: 'textarea',
              localized: true,
              label: 'துணைத் தலைப்பு',
              hooks: { beforeValidate: [normalizeTextNFC] },
            },
            {
              name: 'slug',
              type: 'text',
              required: true,
              unique: true,
              index: true,
              label: 'URL Slug (ஆங்கில எழுத்துகளில்)',
              admin: {
                description: 'தமிழ்த் தலைப்பில் இருந்து தானாக உருவாக்கப்படும்; விரும்பினால் மாற்றலாம்.',
              },
              hooks: { beforeValidate: [createLatinSlugHook('headline')] },
              validate: validateLatinSlug,
            },
            {
              name: 'featuredImage',
              type: 'upload',
              relationTo: 'media',
              label: 'முதன்மைப் படம்',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'featuredImageAltOverride',
                  type: 'text',
                  localized: true,
                  label: 'பட மாற்று உரை (விருப்பம்)',
                  hooks: { beforeValidate: [normalizeTextNFC] },
                },
                {
                  name: 'featuredImageCreditOverride',
                  type: 'text',
                  label: 'பட உரிமை / நன்றி (விருப்பம்)',
                  hooks: { beforeValidate: [normalizeTextNFC] },
                },
              ],
            },
            {
              name: 'content',
              type: 'richText',
              localized: true,
              label: 'உள்ளடக்கம்',
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures,
                  BlocksFeature({
                    blocks: ArticleRichTextBlocks,
                  }),
                ],
              }),
            },
          ],
        },
        {
          label: 'வகைப்பாடு',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'category',
                  type: 'relationship',
                  relationTo: 'categories',
                  required: true,
                  index: true,
                  label: 'பிரிவு',
                },
                {
                  name: 'subcategory',
                  type: 'relationship',
                  relationTo: 'subcategories',
                  label: 'துணைப் பிரிவு',
                  filterOptions: ({ data }) => {
                    if (data?.category) {
                      const catId =
                        typeof data.category === 'object' ? data.category.id : data.category
                      return {
                        category: {
                          equals: catId,
                        },
                      }
                    }
                    return true
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'series',
                  type: 'relationship',
                  relationTo: 'series',
                  label: 'சிறப்புத் தொடர் (விருப்பம்)',
                },
                {
                  name: 'type',
                  type: 'select',
                  required: true,
                  defaultValue: 'feature',
                  label: 'கட்டுரை வகை',
                  options: [
                    { label: 'செய்தி (News)', value: 'news' },
                    { label: 'சிறப்புக் கட்டுரை (Feature)', value: 'feature' },
                    { label: 'நேர்காணல் (Interview)', value: 'interview' },
                    { label: 'விமர்சனம் (Review)', value: 'review' },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'author',
                  type: 'relationship',
                  relationTo: 'authors',
                  required: true,
                  label: 'எழுத்தாளர்',
                },
                {
                  name: 'readingTimeMinutes',
                  type: 'number',
                  min: 1,
                  label: 'வாசிப்பு நேரம் (நிமிடங்கள்)',
                },
              ],
            },
            {
              name: 'tags',
              type: 'relationship',
              relationTo: 'tags',
              hasMany: true,
              label: 'குறிச்சொற்கள்',
            },
            {
              name: 'isSample',
              type: 'checkbox',
              defaultValue: false,
              label: 'மாதிரிக் கட்டுரை (Sample)',
              admin: {
                description: 'வடிவமைப்பு மற்றும் சோதனைக்காகச் சேர்க்கப்பட்ட உள்ளடக்கம் எனக் குறிக்கும்.',
              },
            },
          ],
        },
        {
          label: 'ஒலி (Audio)',
          fields: [
            {
              name: 'audio',
              type: 'group',
              label: 'ஒலிப் பதிப்பு',
              fields: [
                {
                  name: 'status',
                  type: 'select',
                  defaultValue: 'none',
                  label: 'ஒலி நிலை',
                  access: {
                    update: isAdminOrEditorField,
                  },
                  options: [
                    { label: 'இல்லை', value: 'none' },
                    { label: 'வரைவு (அனுமதி தேவை)', value: 'draft' },
                    { label: 'அனுமதிக்கப்பட்டது', value: 'approved' },
                    { label: 'பழையது (மீண்டும் உருவாக்கவும்)', value: 'outdated' },
                    { label: 'தோல்வி', value: 'failed' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'source',
                      type: 'select',
                      defaultValue: 'ai',
                      label: 'மூலம்',
                      options: [
                        { label: 'செயற்கை நுண்ணறிவுக் குரல் (AI)', value: 'ai' },
                        { label: 'கைமுறை பதிவேற்றம் (Manual)', value: 'manual' },
                      ],
                    },
                    {
                      name: 'provider',
                      type: 'select',
                      label: 'TTS வழங்குநர்',
                      options: [
                        { label: 'Azure AI Speech', value: 'azure' },
                        { label: 'Google Cloud TTS', value: 'google' },
                        { label: 'Sarvam AI', value: 'sarvam' },
                        { label: 'Mock (சோதனை)', value: 'mock' },
                      ],
                    },
                    {
                      name: 'voice',
                      type: 'text',
                      label: 'குரல் பெயர்',
                    },
                  ],
                },
                {
                  name: 'audioFile',
                  type: 'upload',
                  relationTo: 'audio-media',
                  label: 'உருவாக்கப்பட்ட AI ஒலி (MP3)',
                  access: { update: isAdminOrEditorField },
                },
                {
                  name: 'manualAudioFile',
                  type: 'upload',
                  relationTo: 'audio-media',
                  label: 'கைமுறை MP3 பதிவேற்றம் (AI ஒலியை மேலெழுதும்)',
                  access: { update: isAdminOrEditorField },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'durationSeconds',
                      type: 'number',
                      label: 'நீளம் (விநாடிகள்)',
                      min: 0,
                    },
                    {
                      name: 'charactersUsed',
                      type: 'number',
                      label: 'பயன்படுத்திய எழுத்துகள்',
                      min: 0,
                    },
                    {
                      name: 'generatedAt',
                      type: 'date',
                      label: 'உருவாக்கப்பட்ட நேரம்',
                    },
                  ],
                },
                {
                  name: 'sourceTextHash',
                  type: 'text',
                  admin: { readOnly: true, hidden: true },
                },
                {
                  name: 'approvedBy',
                  type: 'relationship',
                  relationTo: 'users',
                  label: 'அனுமதித்தவர்',
                  admin: { readOnly: true },
                },
                {
                  name: 'approvedAt',
                  type: 'date',
                  label: 'அனுமதித்த நேரம்',
                  admin: { readOnly: true },
                },
                {
                  name: 'lastError',
                  type: 'textarea',
                  label: 'கடைசி பிழை',
                  admin: { readOnly: true },
                },
                {
                  name: 'audioControls',
                  type: 'ui',
                  admin: {
                    components: {
                      Field: '@/payload/components/AudioPanel#AudioPanel',
                    },
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seo',
              type: 'group',
              label: 'தேடுபொறி மற்றும் சமூகப் பகிர்வு',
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
                {
                  name: 'keywords',
                  type: 'text',
                  localized: true,
                  label: 'முக்கியச் சொற்கள் (கமா மூலம் பிரிக்கவும்)',
                  hooks: { beforeValidate: [normalizeTextNFC] },
                },
                {
                  name: 'socialImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'சமூகப் பகிர்வுப் படம் (1200×630)',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'workflowStatus',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      label: 'வெளியீட்டு நிலை',
      admin: { position: 'sidebar' },
      options: [
        { label: 'வரைவு (Draft)', value: 'draft' },
        { label: 'மதிப்பாய்வில் (In Review)', value: 'in_review' },
        { label: 'திட்டமிடப்பட்டது (Scheduled)', value: 'scheduled' },
        { label: 'வெளியிடப்பட்டது (Published)', value: 'published' },
        { label: 'நிறுத்தப்பட்டது (Unpublished)', value: 'unpublished' },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      label: 'வெளியான நாள் (UTC / IST)',
      access: {
        update: isAdminOrEditorField,
      },
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'scheduledForIst',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: '@/payload/components/ISTScheduleNotice#ISTScheduleNotice',
        },
      },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      label: 'உருவாக்கியவர்',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'searchText',
      type: 'textarea',
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
  ],
}
