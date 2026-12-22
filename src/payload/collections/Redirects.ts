import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access/roles'

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: {
    singular: 'வழிமாற்றம் (Redirect)',
    plural: 'வழிமாற்றங்கள்',
  },
  admin: {
    useAsTitle: 'fromPath',
    defaultColumns: ['fromPath', 'toPath', 'statusCode', 'isActive'],
    group: 'நிர்வாகம்',
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'fromPath',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'பழைய பாதை (எ.கா: /old-slug)',
      validate: (val: string | null | undefined) =>
        val && val.startsWith('/') ? true : 'பாதை "/" என்ற குறியுடன் தொடங்க வேண்டும்.',
    },
    {
      name: 'toPath',
      type: 'text',
      required: true,
      label: 'புதிய பாதை அல்லது HTTPS இணைப்பு',
      validate: (val: string | null | undefined) =>
        val && (val.startsWith('/') || val.startsWith('https://'))
          ? true
          : '"/" அல்லது "https://" உடன் தொடங்க வேண்டும்.',
    },
    {
      name: 'statusCode',
      type: 'select',
      required: true,
      defaultValue: '301',
      label: 'நிலை குறியீடு',
      options: [
        { label: '301 (நிரந்தர)', value: '301' },
        { label: '302 (தற்காலிக)', value: '302' },
      ],
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      label: 'செயல்பாட்டில் உள்ளது',
    },
  ],
}
