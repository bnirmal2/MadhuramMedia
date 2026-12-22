import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access/roles'
import { normalizeTextNFC, safeRevalidatePaths } from '../hooks/common'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'தள அமைப்புகள்',
  admin: {
    group: 'நிர்வாகம்',
  },
  access: {
    read: () => true,
    update: isAdmin,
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
      type: 'tabs',
      tabs: [
        {
          label: 'பிராண்ட் & வண்ணங்கள்',
          fields: [
            {
              name: 'siteName',
              type: 'text',
              localized: true,
              defaultValue: 'மதுரம் மீடியா',
              label: 'இதழ் பெயர்',
              hooks: { beforeValidate: [normalizeTextNFC] },
            },
            {
              name: 'tagline',
              type: 'text',
              localized: true,
              defaultValue: 'அமைதியான, நம்பகமான தமிழ் டிஜிட்டல் இதழ்',
              label: 'குறிக்கோள் வாசகம்',
              hooks: { beforeValidate: [normalizeTextNFC] },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'colorBackground',
                  type: 'text',
                  defaultValue: '#FAF7F2',
                  label: 'பின்னணி நிறம் (Ivory)',
                },
                {
                  name: 'colorInk',
                  type: 'text',
                  defaultValue: '#1F1A17',
                  label: 'எழுத்து நிறம் (Ink)',
                },
                {
                  name: 'colorPrimary',
                  type: 'text',
                  defaultValue: '#7A1E2B',
                  label: 'முதன்மை நிறம் (Maroon)',
                },
                {
                  name: 'colorAccent',
                  type: 'text',
                  defaultValue: '#B08A3E',
                  label: 'துணை நிறம் (Muted Gold)',
                },
              ],
            },
          ],
        },
        {
          label: 'TTS & ஒலி',
          fields: [
            {
              name: 'ttsEnabled',
              type: 'checkbox',
              defaultValue: true,
              label: 'TTS ஒலி உருவாக்கத்தை இயக்கு',
            },
            {
              name: 'ttsProvider',
              type: 'select',
              defaultValue: 'mock',
              label: 'TTS வழங்குநர்',
              options: [
                { label: 'Mock (சோதனை / உள்ளூர்)', value: 'mock' },
                { label: 'Azure AI Speech', value: 'azure' },
                { label: 'Google Cloud TTS', value: 'google' },
                { label: 'Sarvam AI (Bulbul)', value: 'sarvam' },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'azureVoice',
                  type: 'text',
                  defaultValue: 'ta-IN-PallaviNeural',
                  label: 'Azure தமிழ் குரல்',
                },
                {
                  name: 'googleVoice',
                  type: 'text',
                  defaultValue: 'ta-IN-Standard-A',
                  label: 'Google தமிழ் குரல்',
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'sarvamVoice',
                  type: 'text',
                  defaultValue: 'anushka',
                  label: 'Sarvam தமிழ் குரல்',
                },
                {
                  name: 'sarvamModel',
                  type: 'text',
                  defaultValue: 'bulbul:v3',
                  label: 'Sarvam Model',
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'ttsMonthlyCharCap',
                  type: 'number',
                  defaultValue: 250000,
                  min: 0,
                  label: 'மாதாந்திர எழுத்து வரம்பு (Cap)',
                },
                {
                  name: 'ttsCooldownSeconds',
                  type: 'number',
                  defaultValue: 15,
                  min: 0,
                  label: 'மீண்டும் உருவாக்க இடைவெளி (விநாடிகள்)',
                },
              ],
            },
          ],
        },
        {
          label: 'SEO & பகுப்பாய்வு',
          fields: [
            {
              name: 'ga4MeasurementId',
              type: 'text',
              label: 'Google Analytics 4 ID (G-XXXXXXXXXX)',
            },
            {
              name: 'searchConsoleVerification',
              type: 'text',
              label: 'Google Search Console Verification Token',
            },
            {
              name: 'contactEmail',
              type: 'email',
              defaultValue: 'editor@madhuram.media',
              label: 'தொடர்பு மின்னஞ்சல்',
            },
            {
              name: 'grievanceOfficerName',
              type: 'text',
              localized: true,
              defaultValue: 'குறைதீர்ப்பு அதிகாரி (மாதிரி)',
              label: 'குறைதீர்ப்பு அதிகாரி பெயர்',
            },
            {
              name: 'grievanceOfficerEmail',
              type: 'email',
              defaultValue: 'grievance@madhuram.media',
              label: 'குறைதீர்ப்பு மின்னஞ்சல்',
            },
            {
              type: 'row',
              fields: [
                { name: 'socialX', type: 'text', label: 'X URL' },
                { name: 'socialInstagram', type: 'text', label: 'Instagram URL' },
                { name: 'socialYouTube', type: 'text', label: 'YouTube URL' },
                { name: 'socialTelegram', type: 'text', label: 'Telegram URL' },
              ],
            },
          ],
        },
        {
          label: 'எதிர்காலப் பிரிவுகள்',
          fields: [
            {
              name: 'futureModules',
              type: 'group',
              label: 'விரிவாக்க இணைப்புப் புள்ளிகள் (இப்போது செயல்பாட்டில் இல்லை)',
              fields: [
                { name: 'videoEnabled', type: 'checkbox', defaultValue: false, label: 'காணொளி (Video)' },
                { name: 'podcastsEnabled', type: 'checkbox', defaultValue: false, label: 'வலையொலி (Podcasts)' },
                { name: 'newslettersEnabled', type: 'checkbox', defaultValue: false, label: 'செய்திமடல் (Newsletters)' },
                { name: 'adsEnabled', type: 'checkbox', defaultValue: false, label: 'விளம்பரங்கள் (Ads)' },
                { name: 'subscriptionsEnabled', type: 'checkbox', defaultValue: false, label: 'சந்தா (Subscriptions)' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
