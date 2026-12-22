'use client'

import React from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { formatISTDate } from '@/lib/time/ist'

export function ISTScheduleNotice() {
  const { id } = useDocumentInfo()
  const publishedAt = useFormFields(([fields]) => fields.publishedAt?.value as string | undefined)
  const workflowStatus = useFormFields(
    ([fields]) => fields.workflowStatus?.value as string | undefined,
  )

  return (
    <div
      style={{
        marginTop: '0.75rem',
        padding: '0.75rem',
        border: '1px solid var(--theme-elevation-200)',
        borderRadius: '4px',
        fontSize: '0.85rem',
        lineHeight: 1.5,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>IST (இந்திய நேரம்)</div>
      {publishedAt ? (
        <div>{formatISTDate(publishedAt, 'ta', true)}</div>
      ) : (
        <div style={{ opacity: 0.75 }}>தேதி தேர்வு செய்யப்படவில்லை</div>
      )}
      {workflowStatus === 'scheduled' && (
        <div style={{ marginTop: '0.35rem', opacity: 0.85 }}>
          குறிப்பு: Payload &ldquo;Schedule Publish&rdquo; மூலம் UTC நேரத்தில் திட்டமிடவும் (IST = UTC + 5:30).
        </div>
      )}
      {!id && (
        <div style={{ marginTop: '0.35rem', opacity: 0.7 }}>
          கட்டுரையைச் சேமித்த பிறகு நேரடி முன்னோட்டம் மற்றும் ஒலி உருவாக்கம் கிடைக்கும்.
        </div>
      )}
    </div>
  )
}
