'use client'

import { Headphones, Pause, Play, RotateCcw, RotateCw } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import type { UIText } from '@/i18n'
import type { ArticleAudioView } from '@/lib/queries/types'

interface AudioPlayerProps {
  audio: ArticleAudioView
  dict: UIText
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2]

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const total = Math.floor(sec)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function AudioPlayer({ audio, dict }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(audio.durationSeconds ?? 0)
  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    el.playbackRate = speed
  }, [speed])

  if (!audio.url) return null

  function togglePlay() {
    const el = audioRef.current
    if (!el) return
    if (el.paused) {
      el.play().catch(() => setPlaying(false))
    } else {
      el.pause()
    }
  }

  function skip(delta: number) {
    const el = audioRef.current
    if (!el) return
    const next = Math.min(Math.max(0, el.currentTime + delta), duration || el.duration || 0)
    el.currentTime = next
    setCurrentTime(next)
  }

  function handleSeek(event: React.ChangeEvent<HTMLInputElement>) {
    const el = audioRef.current
    const value = Number(event.target.value)
    if (!el || !Number.isFinite(value)) return
    el.currentTime = value
    setCurrentTime(value)
  }

  function cycleSpeed() {
    const idx = SPEEDS.indexOf(speed)
    setSpeed(SPEEDS[(idx + 1) % SPEEDS.length])
  }

  return (
    <section
      aria-label={dict.audio.playerLabel}
      className="my-7 rounded-md border border-[var(--mm-rule)] bg-[var(--mm-surface)] p-4 sm:p-5"
    >
      <audio
        ref={audioRef}
        src={audio.url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration)
          }
        }}
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--mm-primary)]">
          <Headphones className="h-4 w-4" aria-hidden="true" />
          <span>{dict.audio.listen}</span>
        </div>
        <span className="rounded-full border border-[var(--mm-accent)]/60 bg-[var(--mm-surface-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--mm-ink)]">
          {audio.source === 'ai' ? dict.audio.aiBadge : dict.audio.manualBadge}
        </span>
      </div>

      {audio.status === 'outdated' && (
        <p className="mb-3 text-xs text-[var(--mm-primary)]">{dict.audio.outdatedNotice}</p>
      )}

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? dict.audio.pause : dict.audio.play}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--mm-primary)] text-[var(--mm-on-primary)] transition-colors hover:bg-[var(--mm-primary-hover)]"
        >
          {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5 ml-0.5" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={() => skip(-15)}
          aria-label={dict.audio.rewind15}
          title={dict.audio.rewind15}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--mm-rule)] text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => skip(15)}
          aria-label={dict.audio.forward15}
          title={dict.audio.forward15}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--mm-rule)] text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="min-w-[140px] flex-1">
          <input
            type="range"
            min={0}
            max={Math.max(duration, 1)}
            step={1}
            value={Math.min(currentTime, Math.max(duration, 1))}
            onChange={handleSeek}
            aria-label={dict.audio.seek}
            className="h-2 w-full cursor-pointer accent-[var(--mm-primary)]"
          />
          <div className="mt-1 flex justify-between text-xs tabular-nums text-[var(--mm-ink-muted)]">
            <span aria-label={dict.audio.currentTime}>{formatSeconds(currentTime)}</span>
            <span aria-label={dict.audio.duration}>{formatSeconds(duration)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={cycleSpeed}
          aria-label={`${dict.audio.speed}: ${speed}x`}
          className="shrink-0 rounded-full border border-[var(--mm-rule)] px-3 py-1.5 text-xs font-semibold tabular-nums text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
        >
          {speed}×
        </button>
      </div>
    </section>
  )
}
