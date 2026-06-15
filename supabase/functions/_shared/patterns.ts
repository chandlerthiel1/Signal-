// Pattern detection — run after every check-in.
// Each detected pattern is upserted: if a pattern with the same text already
// exists for the user, its count is incremented and last_seen refreshed.
// Otherwise a new row is inserted.

interface Checkin {
  id?: string;
  user_message?: string | null;
  energy?: string | null;
  sleep_quality?: string | null;
  stress_level?: string | null;
  contextual_answer?: string | null;
  created_at?: string;
}

interface DetectedPattern {
  pattern_text: string;
  dimension: string;
}

const NEGATIVE_KEYWORDS: Record<string, string> = {
  exhausted: "energy",
  tired: "energy",
  crash: "energy",
  burnout: "energy",
  anxious: "stress",
  stressed: "stress",
  overwhelmed: "stress",
  foggy: "focus",
  focus: "focus",
};

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function withinLastDays(dateStr: string | undefined, days: number): boolean {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return date >= cutoff;
}

export function detectPatterns(checkins: Checkin[]): DetectedPattern[] {
  const detected: DetectedPattern[] = [];

  // 1. Day of week — if any day has 2+ check-ins
  const dayCounts: Record<number, number> = {};
  for (const c of checkins) {
    if (!c.created_at) continue;
    const day = new Date(c.created_at).getDay();
    dayCounts[day] = (dayCounts[day] || 0) + 1;
  }
  let busiestDay = -1;
  let busiestCount = 0;
  for (const [day, count] of Object.entries(dayCounts)) {
    if (count > busiestCount) {
      busiestCount = count;
      busiestDay = Number(day);
    }
  }
  if (busiestCount >= 2 && busiestDay >= 0) {
    detected.push({
      pattern_text: `You check in most on ${DAY_NAMES[busiestDay]}s — likely your highest-stress day`,
      dimension: "stress",
    });
  }

  // 2. Keywords across all messages
  const keywordCounts: Record<string, number> = {};
  for (const c of checkins) {
    const message = (c.user_message || "").toLowerCase();
    if (!message) continue;
    for (const keyword of Object.keys(NEGATIVE_KEYWORDS)) {
      if (message.includes(keyword)) {
        keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
      }
    }
  }
  for (const [keyword, count] of Object.entries(keywordCounts)) {
    if (count >= 2) {
      detected.push({
        pattern_text: `You have reported "${keyword}" ${count} times — your most consistent challenge right now`,
        dimension: NEGATIVE_KEYWORDS[keyword],
      });
    }
  }

  // 3. Time of day
  let morningCount = 0;
  let afternoonCount = 0;
  for (const c of checkins) {
    if (!c.created_at) continue;
    const hour = new Date(c.created_at).getHours();
    if (hour < 12) morningCount++;
    else if (hour >= 12 && hour < 18) afternoonCount++;
  }
  if (morningCount >= 3 && morningCount >= afternoonCount * 2) {
    detected.push({
      pattern_text: "You tend to struggle most in the mornings",
      dimension: "energy",
    });
  } else if (afternoonCount >= 3 && afternoonCount >= morningCount * 2) {
    detected.push({
      pattern_text: "You tend to struggle most in the afternoons",
      dimension: "energy",
    });
  }

  // 4. Questionnaire patterns — last 7 days
  const last7 = checkins.filter((c) => withinLastDays(c.created_at, 7));

  const energyLowCount = last7.filter((c) =>
    c.energy === "very low" || c.energy === "low"
  ).length;
  if (energyLowCount >= 3) {
    detected.push({
      pattern_text:
        "Your energy has been consistently low this week — Signal is tracking this",
      dimension: "energy",
    });
  }

  const sleepPoorCount = last7.filter((c) =>
    c.sleep_quality === "terrible" || c.sleep_quality === "poor"
  ).length;
  if (sleepPoorCount >= 3) {
    detected.push({
      pattern_text:
        "Your sleep has been consistently poor this week — Signal is tracking this",
      dimension: "sleep",
    });
  }

  const stressHighCount = last7.filter((c) =>
    c.stress_level === "very high" || c.stress_level === "high"
  ).length;
  if (stressHighCount >= 3) {
    detected.push({
      pattern_text:
        "Your stress has been consistently high this week — Signal is tracking this",
      dimension: "stress",
    });
  }

  const focusPoorCount = last7.filter((c) =>
    c.contextual_answer === "very poor" || c.contextual_answer === "poor"
  ).length;
  if (focusPoorCount >= 3) {
    detected.push({
      pattern_text:
        "Your focus has been consistently low this week — Signal is tracking this",
      dimension: "focus",
    });
  }

  return detected;
}

export async function upsertPatterns(
  supabase: any,
  userId: string,
  detected: DetectedPattern[],
) {
  for (const pattern of detected) {
    const { data: existing } = await supabase
      .from("patterns")
      .select("id, count")
      .eq("user_id", userId)
      .eq("pattern_text", pattern.pattern_text)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("patterns")
        .update({
          count: (existing.count || 1) + 1,
          last_seen: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("patterns").insert({
        user_id: userId,
        pattern_text: pattern.pattern_text,
        dimension: pattern.dimension,
        count: 1,
      });
    }
  }
}
