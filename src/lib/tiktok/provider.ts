/**
 * TikTok integration boundary.
 *
 * Phase 1 ships `SeededTikTokProvider`, which reads mock/seeded rows from the
 * `social_mentions` table. Phase 2 can drop in an authorized TikTok API or a
 * compliant social-listening provider behind the same interface — no UI change.
 *
 * Never scrape TikTok from the browser.
 */
import { supabase } from "@/integrations/supabase/client";
import type { SocialMention } from "@/types/place";

export interface MentionVelocity {
  mentions7d: number;
  mentions30d: number;
  growthPct: number;
  avgViews: number;
  avgEngagementRate: number;
  daysSinceLastMention: number;
}

export interface TikTokProvider {
  readonly id: string;
  searchPlaceMentions(query: string, limit?: number): Promise<SocialMention[]>;
  getRecentMentions(placeId: string, limit?: number): Promise<SocialMention[]>;
  calculateMentionVelocity(placeId: string): Promise<MentionVelocity | null>;
  getTrendingPlaces(limit?: number): Promise<string[]>;
}

class SeededTikTokProvider implements TikTokProvider {
  readonly id = "seeded";

  async searchPlaceMentions(query: string, limit = 20) {
    const { data, error } = await supabase
      .from("social_mentions")
      .select("*")
      .ilike("caption", `%${query}%`)
      .order("published_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as SocialMention[];
  }

  async getRecentMentions(placeId: string, limit = 12) {
    const { data, error } = await supabase
      .from("social_mentions")
      .select("*")
      .eq("place_id", placeId)
      .order("published_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as SocialMention[];
  }

  async calculateMentionVelocity(placeId: string) {
    const mentions = await this.getRecentMentions(placeId, 100);
    if (!mentions.length) return null;
    const now = Date.now();
    const days = (m: SocialMention) =>
      (now - new Date(m.published_at).getTime()) / 86_400_000;
    const last7 = mentions.filter((m) => days(m) <= 7);
    const prev7 = mentions.filter((m) => days(m) > 7 && days(m) <= 14);
    const last30 = mentions.filter((m) => days(m) <= 30);
    const avgViews =
      mentions.reduce((s, m) => s + (m.view_count ?? 0), 0) / mentions.length;
    const avgEngagementRate =
      mentions.reduce(
        (s, m) => s + (m.like_count ?? 0) / Math.max(m.view_count ?? 1, 1),
        0,
      ) / mentions.length;
    return {
      mentions7d: last7.length,
      mentions30d: last30.length,
      growthPct: prev7.length
        ? Math.round(((last7.length - prev7.length) / prev7.length) * 100)
        : last7.length * 100,
      avgViews,
      avgEngagementRate,
      daysSinceLastMention: Math.min(...mentions.map(days)),
    };
  }

  async getTrendingPlaces(limit = 10) {
    const { data, error } = await supabase
      .from("places")
      .select("id")
      .order("tiktok_growth_7d", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((r: { id: string }) => r.id);
  }
}

export const tiktokProvider: TikTokProvider = new SeededTikTokProvider();

/** Whether the current provider is production-grade social data. */
export const isLiveSocialData = false;
