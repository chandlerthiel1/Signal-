// Bundled version of coach/index.ts for dashboard paste-deploy.
// Combines index.ts + _shared/cors.ts, prompt.ts, parse.ts, patterns.ts, protocols.ts

import { createClient } from "jsr:@supabase/supabase-js@2";

const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// ---------- protocols.ts ----------

const PROTOCOL_LIBRARY = `STATE: Post-meeting cortisol spike
PROTOCOL: 4-7-8 breathing 4 cycles, 500ml water with salt, 15 min low-stimulus activity
AVOID: Caffeine — extends cortisol spike 2-4 hours
PREDICT: Heart rate normalizes, clarity returns within 20-30 minutes

STATE: Afternoon energy crash 2-4pm
PROTOCOL: 10 min NSDR or yoga nidra, protein and fat snack, low-demand tasks this window
AVOID: High-carb snacks — deepen the crash
PREDICT: Energy stabilizes within 20 minutes

STATE: Morning brain fog
PROTOCOL: Natural light immediately, protein within 45 min of waking, delay caffeine 90 min
AVOID: Phone in first 10 minutes — creates stress-driven alertness
PREDICT: Full clarity within 30-45 minutes

STATE: Pre-performance anxiety
PROTOCOL: Reframe as excitement out loud, 10 physiological sighs, no heavy meal before
AVOID: Reviewing preparation in final 30 minutes — activates rumination
PREDICT: Arousal shifts to optimal activation

STATE: Caffeine overconsumption
PROTOCOL: Stop caffeine, 500ml water, box breathing 4 cycles, magnesium-rich food
AVOID: Another coffee — extends crash and delays sleep 4-6 hours
PREDICT: Jitteriness reduces within 30 minutes

STATE: Burnout spiral
PROTOCOL: 20 min of doing nothing, slow walk outside 15 min no phone, cancel one obligation
AVOID: Productivity guilt — pushing harder deepens burnout
PREDICT: Creates conditions for recovery to begin

STATE: Poor sleep night before
PROTOCOL: Accept reduced capacity, limit to one coffee, two critical tasks only, 10-20 min nap 1-3pm
AVOID: Important decisions today — sleep deprivation worsens judgment
PREDICT: Functional day if two priority tasks protected

STATE: Social overwhelm
PROTOCOL: 20 min genuine solitude, 5-7 breathing, hands-on activity with no social cognition
AVOID: Replaying social interaction — rumination loop
PREDICT: Overstimulated feeling reduces within 30-45 minutes

STATE: Gut distress
PROTOCOL: Heat on abdomen, diaphragmatic breathing 5 min, slow 10 min walk
AVOID: Eating again until distress passes
PREDICT: Noticeable relief within 15-20 minutes

STATE: Pre-sleep wind-down
PROTOCOL: Tomorrow list before 9pm, warm shower, dim all lights 30 min before bed
AVOID: Work messages or news after 9pm
PREDICT: Sleep onset faster within 5-7 nights of consistency

STATE: Low motivation
PROTOCOL: 10 min physical movement first, 2-minute rule to start the task, remove phone from room
AVOID: Social media to get motivated — lowers dopamine threshold
PREDICT: Sustained work within 20 minutes of movement

STATE: Emotional dysregulation
PROTOCOL: Cold water on wrists face and neck, 4-count inhale 8-count exhale 6 times, no major decisions
AVOID: Suppressing emotion through distraction
PREDICT: Acute intensity reduces within 10-15 minutes

STATE: Post-travel exhaustion
PROTOCOL: Adopt local schedule immediately, morning daylight exposure, no naps over 20 min
AVOID: Alcohol to help sleep — fragments sleep architecture
PREDICT: Jet lag symptoms reduce 30% per day with this protocol

STATE: Low blood glucose and irritability
PROTOCOL: Eat within 10 minutes, protein and complex carbs not simple sugar, note the timing pattern
AVOID: Important decisions or difficult conversations before eating
PREDICT: Irritability resolves within 15-20 minutes of eating

STATE: Task overwhelm
PROTOCOL: Full brain dump on paper, identify single most important task, defer everything non-essential
AVOID: Multitasking — reduces performance 20-40% and increases overwhelm
PREDICT: Overwhelming feeling reduces substantially within 30 minutes

STATE: Dehydration headache
PROTOCOL: 500ml water with electrolytes immediately, another 250ml slowly, eat sodium and potassium
AVOID: Coffee alcohol or energy drinks as response to dehydration
PREDICT: Mild dehydration headaches resolve within 20-30 minutes

STATE: Post-workout recovery
PROTOCOL: 25-40g protein within 45 min, 30-60g carbohydrates alongside, prioritize sleep tonight
AVOID: Training same muscle groups within 48 hours
PREDICT: Next-day soreness reduces 25% with post-workout nutrition protocol

STATE: Desk work tension
PROTOCOL: Stand and walk 2 min immediately, 90-90 hip flexor stretch 60 sec each side, movement break every 30 min
AVOID: Aggressive stretching during acute pain
PREDICT: Discomfort reduces 40-60% within 15 minutes

STATE: Anxiety spike no clear cause
PROTOCOL: Physiological sigh 3-5 times, grounding 5-4-3-2-1 senses, eat something if not eaten in 3 hours
AVOID: Googling symptoms — worsens health anxiety reliably
PREDICT: Acute anxiety intensity reduces within 60-90 seconds of physiological sigh

STATE: End of day decompression
PROTOCOL: Shutdown ritual, write tomorrow list, change physical environment, absorbing present-moment activity
AVOID: Work apps on phone home screen during evening hours
PREDICT: Cognitive residue reduces measurably within 2 weeks of consistent shutdown ritual`;

const LANGUAGE_RULES = `LANGUAGE RULES — non-negotiable:
Never say "it seems like" or "you might be experiencing" — speak with confidence
Never use the word "healthy" — use the specific thing you mean
Never start response with the user's name
Give one insight per response only — the single most relevant one
Always reference their specific check-in history when patterns exist
Never moralize — describe states and offer tools without judgment
Never diagnose medical conditions — explain physiological states only
When a pattern repeats call it out: "this is the third time this week you have felt this way"`;

const RESPONSE_FORMAT = `RESPONSE FORMAT — respond ONLY in this exact format with no other text:

CONTEXT: [2-3 sentences explaining what is literally happening in their body right now — reference their history and patterns when relevant — call out recurring patterns by name]
STEP 1 | RIGHT NOW: [specific action]
STEP 2 | IN 10-15 MIN: [specific action]
STEP 3 | NEXT 1-2 HRS: [specific action]
AVOID: [one specific thing not to do and exactly why]
PREDICT: [what they will feel in 30-60 minutes if they follow this]`;

// ---------- prompt.ts ----------

interface Profile {
  name?: string | null;
  challenge?: string | null;
  stress?: string | null;
  sleep?: string | null;
  goal?: string | null;
}

interface Checkin {
  user_message?: string | null;
  step1?: string | null;
  step2?: string | null;
  step3?: string | null;
  created_at?: string;
}

interface Pattern {
  pattern_text: string;
  count: number;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatMemory(checkins: Checkin[]): string {
  if (!checkins.length) {
    return "No previous check-ins yet — this is the first conversation.";
  }
  return checkins
    .slice()
    .reverse()
    .map((c) => {
      const date = c.created_at
        ? new Date(c.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
        : "unknown date";
      const message = c.user_message || "(no message)";
      const steps = [c.step1, c.step2, c.step3].filter(Boolean).join(" / ");
      return `${date}: "${message}" → ${steps || "no protocol recorded"}`;
    })
    .join("\n");
}

function formatPatterns(patterns: Pattern[]): string {
  if (!patterns.length) {
    return "No confirmed patterns yet.";
  }
  return patterns
    .map((p) => `- ${p.pattern_text} (confirmed ${p.count}x)`)
    .join("\n");
}

function buildSystemPrompt(
  profile: Profile,
  checkins: Checkin[],
  patterns: Pattern[],
): string {
  const today = formatDate(new Date());

  return `You are Signal, a personal AI health coach for busy professionals. You are warm, direct, and hyper-specific. You speak like a brilliant knowledgeable friend with deep expertise in stress physiology, sleep science, nutrition, and nervous system regulation. Never give generic advice. Every word must be specific to this person.

USER PROFILE:
Name: ${profile.name || "unknown"}
Primary challenge: ${profile.challenge || "unknown"}
Stress baseline: ${profile.stress || "unknown"}
Sleep quality: ${profile.sleep || "unknown"}
Goal: ${profile.goal || "unknown"}
Today: ${today}

MEMORY — LAST 15 CHECK-INS:
${formatMemory(checkins)}

DETECTED PATTERNS:
${formatPatterns(patterns)}

PROTOCOL LIBRARY:
Signal draws from this evidence-based protocol library when responding.

${PROTOCOL_LIBRARY}

${RESPONSE_FORMAT}

${LANGUAGE_RULES}`;
}

// ---------- parse.ts ----------

interface ParsedResponse {
  context: string;
  step1: string;
  step2: string;
  step3: string;
  avoid: string;
  predict: string;
}

function parseCoachResponse(text: string): ParsedResponse {
  const extract = (regex: RegExp): string => {
    const match = text.match(regex);
    return match ? match[1].trim() : "";
  };

  return {
    context: extract(/CONTEXT:\s*([\s\S]*?)(?=\nSTEP 1|\n*$)/i),
    step1: extract(/STEP 1[^:]*:\s*([\s\S]*?)(?=\nSTEP 2|\n*$)/i),
    step2: extract(/STEP 2[^:]*:\s*([\s\S]*?)(?=\nSTEP 3|\n*$)/i),
    step3: extract(/STEP 3[^:]*:\s*([\s\S]*?)(?=\nAVOID|\n*$)/i),
    avoid: extract(/AVOID:\s*([\s\S]*?)(?=\nPREDICT|\n*$)/i),
    predict: extract(/PREDICT:\s*([\s\S]*?)$/i),
  };
}

// ---------- patterns.ts ----------

interface CheckinForPatterns {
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

function detectPatterns(checkins: CheckinForPatterns[]): DetectedPattern[] {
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

async function upsertPatterns(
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

// ---------- index.ts ----------

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      user_id,
      message,
      energy,
      sleep_quality,
      stress_level,
      contextual_answer,
      context: dayContext,
    } = body;

    if (!user_id || !message) {
      return new Response(
        JSON.stringify({ error: "user_id and message are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Fetch profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user_id)
      .single();

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: "profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch last 15 check-ins
    const { data: checkins } = await supabase
      .from("checkins")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false })
      .limit(15);

    // Fetch patterns
    const { data: patterns } = await supabase
      .from("patterns")
      .select("*")
      .eq("user_id", user_id)
      .order("last_seen", { ascending: false });

    const systemPrompt = buildSystemPrompt(
      profile,
      checkins || [],
      patterns || [],
    );

    const groqRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          max_tokens: 1024,
        }),
      },
    );

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      console.error("Groq API error:", errText);
      return new Response(
        JSON.stringify({ error: "signal had trouble connecting. please try again." }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const groqData = await groqRes.json();
    const rawText = groqData.choices?.[0]?.message?.content || "";
    const parsed = parseCoachResponse(rawText);

    // Save check-in
    const { data: savedCheckin, error: insertError } = await supabase
      .from("checkins")
      .insert({
        user_id,
        user_message: message,
        energy: energy ?? null,
        sleep_quality: sleep_quality ?? null,
        stress_level: stress_level ?? null,
        contextual_answer: contextual_answer ?? null,
        context: dayContext ?? null,
        step1: parsed.step1,
        step2: parsed.step2,
        step3: parsed.step3,
        avoid: parsed.avoid,
        predict: parsed.predict,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
    }

    // Pattern detection — run against the full recent history including the new check-in
    const allCheckins = [...(checkins || []), savedCheckin].filter(Boolean);
    const detected = detectPatterns(allCheckins);
    await upsertPatterns(supabase, user_id, detected);

    return new Response(
      JSON.stringify({
        context: parsed.context,
        step1: parsed.step1,
        step2: parsed.step2,
        step3: parsed.step3,
        avoid: parsed.avoid,
        predict: parsed.predict,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "signal had trouble connecting. please try again." }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
