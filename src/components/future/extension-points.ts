/**
 * Future Extension Points — Intentionally NOT implemented yet.
 * Keep clean contracts here so new editorial products plug in without rewriting core articles.
 */

export interface VideoExtension {
  videoId: string
  provider: 'youtube' | 'vimeo' | 'mux' | 'cloudflare-stream'
  durationSeconds: number
  transcriptTa?: string
  transcriptEn?: string
}

export interface PodcastEpisodeExtension {
  showSlug: string
  episodeNumber: number
  audioUrl: string
  rssGuid: string
  durationSeconds: number
}

export interface NewsletterIssueExtension {
  subject: string
  scheduledAt: string
  articleIds: Array<string | number>
  provider: 'resend' | 'postmark' | 'brevo'
}

export interface AdSlotExtension {
  slotId: 'home-mid' | 'article-inline' | 'category-rail'
  enabled: boolean
  provider: 'gam' | 'direct'
}

export interface SubscriptionTierExtension {
  tierId: 'free' | 'supporter' | 'patron'
  accessLevel: 'public' | 'member'
  gateway: 'razorpay' | 'stripe'
}
