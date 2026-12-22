import 'dotenv/config'
import { getPayload } from 'payload'
import { isConfiguredPostgresUri } from '../lib/env'
import config from '../payload.config'
import {
  makeLexicalParagraphs,
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_CATEGORIES,
  SEED_PRONUNCIATION_RULES,
  SEED_SERIES,
  SEED_USERS,
} from './sample-data'

async function seed() {
  if (!isConfiguredPostgresUri(process.env.DATABASE_URI)) {
    console.error(
      'DATABASE_URI is missing or still contains placeholder values like <project-ref>. Update .env.local with your real Supabase Postgres URL (remember to URL-encode special characters in the password), then re-run `npm run seed`.',
    )
    process.exit(1)
  }
  process.env.DISABLE_REVALIDATION = 'true'
  const payload = await getPayload({ config })

  console.log('Seeding Madhuram Media (idempotent)...')

  // 1. Seed 5 individual user logins (1 Admin, 2 Editors, 2 Authors)
  const userIds: Record<string, number> = {}
  for (const u of SEED_USERS) {
    const email = process.env[u.emailEnv] || u.defaultEmail
    const password = process.env[u.passwordEnv] || u.defaultPassword
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
    })
    if (existing.docs[0]) {
      userIds[u.role + ':' + email] = existing.docs[0].id
      console.log(`  User exists: ${email} (${u.role})`)
    } else {
      const created = await payload.create({
        collection: 'users',
        data: {
          name: u.name,
          email,
          password,
          role: u.role,
        },
        overrideAccess: true,
      })
      userIds[u.role + ':' + email] = created.id
      console.log(`  Created user: ${email} (${u.role})`)
    }
  }

  // 2. Seed Categories & 5 Subcategories each
  const categoryIds: Record<string, number> = {}
  const subcategoryIds: Record<string, number> = {}

  for (const cat of SEED_CATEGORIES) {
    const existing = await payload.find({
      collection: 'categories',
      where: { slug: { equals: cat.slug } },
      limit: 1,
    })
    let catId: number
    if (existing.docs[0]) {
      catId = existing.docs[0].id
    } else {
      const created = await payload.create({
        collection: 'categories',
        locale: 'ta',
        data: {
          name: cat.nameTa,
          slug: cat.slug,
          description: cat.descriptionTa,
          sortOrder: cat.sortOrder,
        },
        overrideAccess: true,
      })
      await payload.update({
        collection: 'categories',
        id: created.id,
        locale: 'en',
        data: {
          name: cat.nameEn,
          description: cat.descriptionEn,
        },
        overrideAccess: true,
      })
      catId = created.id
      console.log(`  Created category: ${cat.nameTa} (${cat.slug})`)
    }
    categoryIds[cat.slug] = catId

    for (let idx = 0; idx < cat.subcategories.length; idx += 1) {
      const sub = cat.subcategories[idx]
      const existingSub = await payload.find({
        collection: 'subcategories',
        where: {
          and: [
            { slug: { equals: sub.slug } },
            { category: { equals: catId } },
          ],
        },
        limit: 1,
      })
      if (existingSub.docs[0]) {
        subcategoryIds[`${cat.slug}:${sub.slug}`] = existingSub.docs[0].id
      } else {
        const createdSub = await payload.create({
          collection: 'subcategories',
          locale: 'ta',
          data: {
            name: sub.nameTa,
            slug: sub.slug,
            category: catId,
            sortOrder: idx + 1,
          },
          overrideAccess: true,
        })
        await payload.update({
          collection: 'subcategories',
          id: createdSub.id,
          locale: 'en',
          data: { name: sub.nameEn },
          overrideAccess: true,
        })
        subcategoryIds[`${cat.slug}:${sub.slug}`] = createdSub.id
      }
    }
  }

  // 3. Seed Authors
  const authorIds: Record<string, number> = {}
  for (const author of SEED_AUTHORS) {
    const existing = await payload.find({
      collection: 'authors',
      where: { slug: { equals: author.slug } },
      limit: 1,
    })
    if (existing.docs[0]) {
      authorIds[author.slug] = existing.docs[0].id
    } else {
      const created = await payload.create({
        collection: 'authors',
        locale: 'ta',
        data: {
          name: author.nameTa,
          slug: author.slug,
          roleTitle: author.roleTitleTa,
          bio: author.bioTa,
          isActive: true,
        },
        overrideAccess: true,
      })
      await payload.update({
        collection: 'authors',
        id: created.id,
        locale: 'en',
        data: {
          name: author.nameEn,
          roleTitle: author.roleTitleEn,
          bio: author.bioEn,
        },
        overrideAccess: true,
      })
      authorIds[author.slug] = created.id
    }
  }

  // 4. Seed Series
  const seriesIds: Record<string, number> = {}
  for (const s of SEED_SERIES) {
    const existing = await payload.find({
      collection: 'series',
      where: { slug: { equals: s.slug } },
      limit: 1,
    })
    if (existing.docs[0]) {
      seriesIds[s.slug] = existing.docs[0].id
    } else {
      const created = await payload.create({
        collection: 'series',
        locale: 'ta',
        data: {
          title: s.titleTa,
          slug: s.slug,
          description: s.descriptionTa,
          isFeatured: s.isFeatured,
          sortOrder: s.sortOrder,
        },
        overrideAccess: true,
      })
      await payload.update({
        collection: 'series',
        id: created.id,
        locale: 'en',
        data: {
          title: s.titleEn,
          description: s.descriptionEn,
        },
        overrideAccess: true,
      })
      seriesIds[s.slug] = created.id
    }
  }

  // 5. Seed Pronunciation Rules
  for (const rule of SEED_PRONUNCIATION_RULES) {
    const existing = await payload.find({
      collection: 'pronunciation-rules',
      where: { term: { equals: rule.term } },
      limit: 1,
    })
    if (!existing.docs[0]) {
      await payload.create({
        collection: 'pronunciation-rules',
        data: {
          term: rule.term,
          replacement: rule.replacement,
          notes: rule.notes,
          providerScope: 'all',
          isActive: true,
        },
        overrideAccess: true,
      })
    }
  }

  // 6. Seed Static Pages
  const staticPages = [
    {
      slug: 'about',
      titleTa: 'எங்களைப் பற்றி',
      bodyTa: [
        'மதுரம் மீடியா — தமிழ், சினிமா, ஆன்மீகம், சமூகம் ஆகிய பிரிவுகளில் அமைதியான, நம்பகமான, ஆழமான இதழியல் அனுபவத்தை வழங்கும் தமிழ்-முதன்மை டிஜிட்டல் இதழ்.',
        'மாதிரி உள்ளடக்கம்: வெளியீட்டுக்கு முன் உங்கள் இதழின் ஆசிரியர் குழு மற்றும் நோக்க அறிக்கையை இந்தப் பக்கத்தில் மாற்றவும்.',
      ],
      titleEn: 'About Us',
      bodyEn: [
        'Madhuram Media is a Tamil-first digital magazine committed to calm, credible, and thoughtful journalism across literature, cinema, spirituality, and society.',
      ],
    },
    {
      slug: 'contact',
      titleTa: 'தொடர்புக்கு',
      bodyTa: [
        'ஆசிரியர் குழுவைத் தொடர்பு கொள்ள: editor@madhuram.media (மாதிரி மின்னஞ்சல்).',
        'கட்டுரைப் பரிந்துரைகள், வாசகர் கடிதங்கள் மற்றும் திருத்தங்களுக்கான கோரிக்கைகளை எங்களுக்கு அனுப்பலாம்.',
      ],
      titleEn: 'Contact',
      bodyEn: [
        'Reach the editorial desk at editor@madhuram.media (sample address).',
      ],
    },
    {
      slug: 'privacy',
      titleTa: 'தனியுரிமைக் கொள்கை',
      bodyTa: [
        'மாதிரி உரை: உங்கள் அனுமதியின்றி எவ்வித பகுப்பாய்வுக் குக்கீகளும் (GA4) இயக்கப்படாது.',
        'தளத்தின் வாசிப்பு அனுபவத்தை மேம்படுத்துவதற்காக மட்டுமே மொழி மற்றும் நிறத் தோற்ற விருப்பங்கள் உங்கள் உலாவியில் சேமிக்கப்படுகின்றன.',
      ],
      titleEn: 'Privacy Policy',
      bodyEn: [
        'Sample text: No analytics cookies (GA4) are loaded without your explicit consent.',
      ],
    },
    {
      slug: 'grievance',
      titleTa: 'குறைதீர்ப்பு வழிமுறை',
      bodyTa: [
        'மாதிரி உரை: இதழில் வெளியாகும் உள்ளடக்கம் தொடர்பான புகார்கள் அல்லது திருத்தங்களுக்கு எங்கள் குறைதீர்ப்பு அதிகாரியைத் தொடர்பு கொள்ளவும்: grievance@madhuram.media.',
        'பெறப்பட்ட புகார்கள் 24 மணி நேரத்திற்குள் உறுதிசெய்யப்பட்டு உரிய காலத்திற்குள் பரிசீலிக்கப்படும்.',
      ],
      titleEn: 'Grievance Redressal',
      bodyEn: [
        'Sample text: For complaints or corrections regarding published content, contact grievance@madhuram.media.',
      ],
    },
  ]

  for (const p of staticPages) {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: p.slug } },
      limit: 1,
    })
    if (!existing.docs[0]) {
      const created = await payload.create({
        collection: 'pages',
        locale: 'ta',
        data: {
          title: p.titleTa,
          slug: p.slug,
          content: makeLexicalParagraphs(p.bodyTa),
          _status: 'published',
        },
        overrideAccess: true,
      })
      await payload.update({
        collection: 'pages',
        id: created.id,
        locale: 'en',
        data: {
          title: p.titleEn,
          content: makeLexicalParagraphs(p.bodyEn),
        },
        overrideAccess: true,
      })
    }
  }

  // 7. Seed Sample Articles
  const createdArticleIds: number[] = []
  for (const art of SEED_ARTICLES) {
    const existing = await payload.find({
      collection: 'articles',
      where: { slug: { equals: art.slug } },
      limit: 1,
    })
    if (existing.docs[0]) {
      createdArticleIds.push(existing.docs[0].id)
      continue
    }
    const publishedAt = new Date(Date.now() - art.daysAgo * 24 * 60 * 60 * 1000).toISOString()
    const created = await payload.create({
      collection: 'articles',
      locale: 'ta',
      data: {
        headline: art.headlineTa,
        subheadline: art.subheadlineTa,
        slug: art.slug,
        category: categoryIds[art.categorySlug],
        subcategory: subcategoryIds[`${art.categorySlug}:${art.subcategorySlug}`],
        series: art.seriesSlug ? seriesIds[art.seriesSlug] : undefined,
        author: authorIds[art.authorSlug],
        type: art.type,
        content: makeLexicalParagraphs(art.bodyTa),
        workflowStatus: 'published',
        _status: 'published',
        publishedAt,
        isSample: true,
      },
      overrideAccess: true,
    })

    if (art.headlineEn) {
      await payload.update({
        collection: 'articles',
        id: created.id,
        locale: 'en',
        data: {
          headline: art.headlineEn,
          subheadline: art.subheadlineEn,
          content: art.bodyEn ? makeLexicalParagraphs(art.bodyEn) : undefined,
        },
        overrideAccess: true,
      })
    }
    createdArticleIds.push(created.id)
    console.log(`  Created sample article: ${art.slug}`)
  }

  // 8. Seed Homepage Settings (only if topStory is empty)
  const hp = await payload.findGlobal({ slug: 'homepage-settings', overrideAccess: true })
  if (!hp.topStory && createdArticleIds.length > 0) {
    await payload.updateGlobal({
      slug: 'homepage-settings',
      data: {
        topStory: createdArticleIds[0],
        featuredStories: createdArticleIds.slice(1, 4).map((article) => ({ article })),
        featuredSeries: Object.values(seriesIds),
      },
      overrideAccess: true,
    })
    console.log('  Configured homepage-settings.')
  }

  console.log('Seed completed successfully.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
