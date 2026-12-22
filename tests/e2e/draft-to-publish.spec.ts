import { expect, test } from '@playwright/test'

/**
 * Reader & Editorial E2E verification.
 * Full draft → submit → editor publish flow requires a running Postgres + seeded users.
 * Set E2E_RUN_CMS_FLOW=true with seeded env credentials to execute the full authenticated flow.
 */

test('home page renders Tamil-first magazine layout and toggles cleanly to English', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta')
  await expect(page.getByRole('link', { name: 'மதுரம் மீடியா' }).first()).toBeVisible()

  // Ensure no horizontal overflow on mobile 360px or desktop
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(overflow).toBe(false)

  // Switch to English and verify UI updates
  await page.getByRole('button', { name: 'EN' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('link', { name: 'Madhuram Media' }).first()).toBeVisible()
})

test('article, category, search, and static pages render cleanly', async ({ page }) => {
  await page.goto('/tamil')
  await expect(page.locator('h1')).toBeVisible()

  await page.goto('/article/sangam-ilakkiyam-vasippu-puthiya-parvai')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toBeVisible()

  await page.goto('/search?q=சங்க')
  await expect(page.locator('h1')).toBeVisible()

  await page.goto('/grievance')
  await expect(page.locator('h1')).toBeVisible()
})

test.describe('Authenticated draft -> submit -> publish workflow', () => {
  test.skip(
    process.env.E2E_RUN_CMS_FLOW !== 'true',
    'Requires live Postgres database with seeded users (npm run seed).',
  )

  test('author creates draft, submits for review, editor publishes, reader sees it', async ({
    request,
    page,
  }) => {
    const slug = `e2e-article-${Date.now()}`
    const authorEmail = process.env.SEED_AUTHOR1_EMAIL || 'author1@madhuram.media'
    const authorPassword = process.env.SEED_AUTHOR1_PASSWORD || 'ChangeMeAuthor1!2026'
    const editorEmail = process.env.SEED_EDITOR1_EMAIL || 'editor1@madhuram.media'
    const editorPassword = process.env.SEED_EDITOR1_PASSWORD || 'ChangeMeEditor1!2026'

    // 1. Author logs in
    const authorLogin = await request.post('/api/users/login', {
      data: { email: authorEmail, password: authorPassword },
    })
    expect(authorLogin.ok()).toBeTruthy()
    const { token: authorToken } = (await authorLogin.json()) as { token: string }

    // Fetch first category & author IDs
    const cats = await (await request.get('/api/categories?limit=1')).json()
    const authors = await (await request.get('/api/authors?limit=1')).json()
    const categoryId = cats.docs[0].id
    const authorId = authors.docs[0].id

    // 2. Author creates draft and submits for review
    const created = await request.post('/api/articles', {
      headers: { Authorization: `JWT ${authorToken}` },
      data: {
        headline: 'சோதனைக் கட்டுரை — E2E',
        subheadline: 'தானியங்கி சோதனைக்கான மாதிரி.',
        slug,
        category: categoryId,
        author: authorId,
        type: 'news',
        workflowStatus: 'in_review',
        isSample: true,
      },
    })
    expect(created.ok()).toBeTruthy()
    const createdDoc = (await created.json()) as { doc: { id: string | number } }

    // 3. Author must NOT be able to publish directly
    const forbiddenPublish = await request.patch(`/api/articles/${createdDoc.doc.id}`, {
      headers: { Authorization: `JWT ${authorToken}` },
      data: { workflowStatus: 'published' },
    })
    expect(forbiddenPublish.ok()).toBeFalsy()

    // 4. Editor logs in and publishes
    const editorLogin = await request.post('/api/users/login', {
      data: { email: editorEmail, password: editorPassword },
    })
    expect(editorLogin.ok()).toBeTruthy()
    const { token: editorToken } = (await editorLogin.json()) as { token: string }

    const published = await request.patch(`/api/articles/${createdDoc.doc.id}`, {
      headers: { Authorization: `JWT ${editorToken}` },
      data: { workflowStatus: 'published', _status: 'published' },
    })
    expect(published.ok()).toBeTruthy()

    // 5. Reader sees published article
    await page.goto(`/article/${slug}`)
    await expect(page.locator('h1')).toContainText('சோதனைக் கட்டுரை — E2E')
  })
})
