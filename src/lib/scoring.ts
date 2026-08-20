/**
 * Scoring service — the intellectual core of GEM / VIRAL.
 *
 * Never inline this logic inside UI components. Signals arrive from the
 * data layer (Google metadata + a TikTokProvider) and are combined here.
 */

export interface ViralSignals {
  mentions7d: number;
  mentions30d: number;
  growthPct7d: number;
  avgViews: number;
  avgEngagementRate: number; // 0..1
  daysSinceLastMention: number;
  googleReviewVelocity: number; // reviews / week
}

export interface GemSignals {
  googleRating: number; // 0..5
  reviewCount: number;
  localScore: number; // 0..100
  mentions30d: number;
  sentimentScore: number; // 0..100
  uniquenessScore: number; // 0..100
}

export const VIRAL_WEIGHTS = {
  mentionVelocity: 0.4,
  engagement: 0.25,
  recency: 0.2,
  reviewVelocity: 0.15,
} as const;

export const GEM_WEIGHTS = {
  quality: 0.3,
  localAudience: 0.25,
  lowSocialSaturation: 0.2,
  sentiment: 0.15,
  uniqueness: 0.1,
} as const;

const clamp = (n: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, n));

export function calculateViralScore(s: ViralSignals): number {
  const velocity = clamp((s.mentions7d / 40) * 70 + (s.growthPct7d / 200) * 30);
  const engagement = clamp(
    (Math.log10(Math.max(s.avgViews, 1)) / 6) * 60 +
      s.avgEngagementRate * 100 * 4,
  );
  const recency = clamp(100 - s.daysSinceLastMention * 8);
  const reviewVelocity = clamp((s.googleReviewVelocity / 25) * 100);

  return Math.round(
    clamp(
      velocity * VIRAL_WEIGHTS.mentionVelocity +
        engagement * VIRAL_WEIGHTS.engagement +
        recency * VIRAL_WEIGHTS.recency +
        reviewVelocity * VIRAL_WEIGHTS.reviewVelocity,
    ),
  );
}

export function calculateGemScore(s: GemSignals): number {
  const quality = clamp(((s.googleRating - 3.5) / 1.5) * 100);
  const localAudience = clamp(s.localScore);
  const lowSaturation = clamp(100 - (s.mentions30d / 60) * 100);
  const sentiment = clamp(s.sentimentScore);
  const uniqueness = clamp(s.uniquenessScore);

  return Math.round(
    clamp(
      quality * GEM_WEIGHTS.quality +
        localAudience * GEM_WEIGHTS.localAudience +
        lowSaturation * GEM_WEIGHTS.lowSocialSaturation +
        sentiment * GEM_WEIGHTS.sentiment +
        uniqueness * GEM_WEIGHTS.uniqueness,
    ),
  );
}

export type Classification = "VIRAL" | "HIDDEN_GEM" | "MIXED";

export function classify(viralScore: number, gemScore: number): Classification {
  if (viralScore >= 60 && viralScore > gemScore) return "VIRAL";
  if (gemScore >= 65 && viralScore < 55) return "HIDDEN_GEM";
  return "MIXED";
}

export function audienceLabel(localScore: number) {
  if (localScore >= 70) return "Mostly Local";
  if (localScore <= 45) return "Mostly Visitors";
  return "Mixed Crowd";
}

/** Human-readable justification shown on the place profile. */
export function classificationRationale(p: {
  classification: Classification;
  tiktok_mentions_7d: number;
  tiktok_growth_7d: number;
  local_score: number;
  google_rating: number | null;
  gem_score: number;
}) {
  if (p.classification === "VIRAL") {
    return `TikTok activity increased ${p.tiktok_growth_7d}% over the last 7 days. ${p.tiktok_mentions_7d} food-related videos mentioning this place were detected this week.`;
  }
  if (p.classification === "HIDDEN_GEM") {
    return `Strong local ratings (${p.google_rating ?? "—"}) with low recent social-media exposure — only ${p.tiktok_mentions_7d} detected posts this week. An estimated ${p.local_score}% of detected visitors appear to be Jakarta-based.`;
  }
  return `This place sits between the two: steady social chatter (${p.tiktok_mentions_7d} posts this week) alongside a solid gem score of ${p.gem_score}. Popular, but not yet saturated.`;
}
