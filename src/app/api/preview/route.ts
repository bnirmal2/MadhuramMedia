import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const exit = searchParams.get('exit')

  if (exit === 'true') {
    const dm = await draftMode()
    dm.disable()
    redirect('/')
  }

  const secret = searchParams.get('secret')
  const slug = searchParams.get('slug') || ''
  const expected = process.env.PREVIEW_SECRET

  if (!expected || secret !== expected) {
    return NextResponse.json({ error: 'Invalid preview secret' }, { status: 401 })
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid article slug' }, { status: 400 })
  }

  const dm = await draftMode()
  dm.enable()
  redirect(`/article/${slug}`)
}
