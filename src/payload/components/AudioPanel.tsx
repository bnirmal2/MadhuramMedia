'use client'

import React, { useState } from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

export function AudioPanel() {
  const { id } = useDocumentInfo()
  const audioStatus = useFormFields(
    ([fields]) => fields['audio.status']?.value as string | undefined,
  )
  const audioSource = useFormFields(
    ([fields]) => fields['audio.source']?.value as string | undefined,
  )
  const charactersUsed = useFormFields(
    ([fields]) => fields['audio.charactersUsed']?.value as number | undefined,
  )

  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  async function handleGenerate() {
    if (!id) return
    setBusy(true)
    setMessage(null)
    setError(null)
    try {
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: id }),
      })
      const data = (await res.json()) as {
        error?: string
        audioUrl?: string
        charactersUsed?: number
        monthlyUsed?: number
        monthlyCap?: number
      }
      if (!res.ok) {
        setError(data.error || 'ஒலி உருவாக்க முடியவில்லை.')
        return
      }
      if (data.audioUrl) setPreviewUrl(data.audioUrl)
      setMessage(
        `ஒலி வரைவு உருவாக்கப்பட்டது (${data.charactersUsed ?? 0} எழுத்துகள்). மாதாந்திரப் பயன்பாடு: ${data.monthlyUsed ?? 0} / ${data.monthlyCap ?? 0}. கேட்டுச் சரிபார்த்தபின் "அனுமதி" செய்யவும்.`,
      )
    } catch {
      setError('நெட்வொர்க் பிழை. மீண்டும் முயற்சிக்கவும்.')
    } finally {
      setBusy(false)
    }
  }

  async function handleApprove() {
    if (!id) return
    setBusy(true)
    setMessage(null)
    setError(null)
    try {
      const res = await fetch('/api/tts/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: id }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setError(data.error || 'அனுமதிக்க முடியவில்லை.')
        return
      }
      setMessage('ஒலி அனுமதிக்கப்பட்டது. வாசகர் பக்கத்தில் "கேட்க" இயக்கி தோன்றும்.')
    } catch {
      setError('நெட்வொர்க் பிழை.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      style={{
        marginTop: '1rem',
        padding: '1rem',
        border: '1px solid var(--theme-elevation-200)',
        borderRadius: '6px',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
        AI ஒலி உருவாக்கக் கட்டுப்பாடுகள் (Generate → Listen → Approve)
      </div>
      <div style={{ fontSize: '0.875rem', marginBottom: '0.75rem', opacity: 0.85 }}>
        தற்போதைய நிலை: <strong>{audioStatus || 'none'}</strong> · மூலம்:{' '}
        <strong>{audioSource === 'manual' ? 'கைமுறை MP3' : 'AI குரல்'}</strong>
        {typeof charactersUsed === 'number' && charactersUsed > 0
          ? ` · கடைசி எழுத்துகள்: ${charactersUsed}`
          : ''}
      </div>

      {!id ? (
        <p style={{ fontSize: '0.875rem', opacity: 0.75 }}>
          முதலில் கட்டுரையைச் சேமிக்கவும்; அதன் பிறகு AI ஒலி உருவாக்கலாம்.
        </p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            disabled={busy}
            onClick={handleGenerate}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              border: '1px solid #7A1E2B',
              background: '#7A1E2B',
              color: '#fff',
              cursor: busy ? 'not-allowed' : 'pointer',
              fontWeight: 600,
            }}
          >
            {busy ? 'உருவாக்கப்படுகிறது...' : 'ஒலி உருவாக்கு (Generate)'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleApprove}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              border: '1px solid var(--theme-elevation-400)',
              background: 'transparent',
              cursor: busy ? 'not-allowed' : 'pointer',
              fontWeight: 600,
            }}
          >
            அனுமதி (Approve)
          </button>
        </div>
      )}

      {previewUrl && (
        <div style={{ marginTop: '0.75rem' }}>
          <audio controls src={previewUrl} style={{ width: '100%' }} preload="metadata" />
        </div>
      )}
      {message && (
        <p style={{ marginTop: '0.75rem', color: '#1b6b3a', fontSize: '0.875rem' }}>{message}</p>
      )}
      {error && (
        <p style={{ marginTop: '0.75rem', color: '#a02020', fontSize: '0.875rem' }}>{error}</p>
      )}
      <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', opacity: 0.7 }}>
        குறிப்பு: கைமுறை MP3 பதிவேற்றினால் அது AI ஒலியை மேலெழுதிவிடும். கட்டுரை உரை மாற்றப்பட்டால்
        AI ஒலி தானாக &ldquo;பழையது (outdated)&rdquo; எனக் குறிக்கப்படும்.
      </p>
    </div>
  )
}
