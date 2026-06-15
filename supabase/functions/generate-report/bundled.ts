// Bundled version of generate-report/index.ts for dashboard paste-deploy.
// Combines index.ts + _shared/cors.ts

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { user_id } = await req.json();

    if (!user_id) {
      return new Response(JSON.stringify({ error: "user_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user_id)
      .single();

    const { data: checkins } = await supabase
      .from("checkins")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (!checkins || checkins.length < 3) {
      return new Response(
        JSON.stringify({ error: "need at least 3 check-ins first" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const { data: patterns } = await supabase
      .from("patterns")
      .select("*")
      .eq("user_id", user_id)
      .order("last_seen", { ascending: false });

    const checkinSummary = checkins
      .slice()
      .reverse()
      .map((c: any) => {
        const date = c.created_at
          ? new Date(c.created_at).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          })
          : "unknown date";
        const parts = [
          c.user_message ? `message: "${c.user_message}"` : null,
          c.energy ? `energy: ${c.energy}` : null,
          c.sleep_quality ? `sleep: ${c.sleep_quality}` : null,
          c.stress_level ? `stress: ${c.stress_level}` : null,
          c.contextual_answer ? `contextual: ${c.contextual_answer}` : null,
          c.step1 ? `protocol: ${c.step1} / ${c.step2} / ${c.step3}` : null,
        ].filter(Boolean).join(", ");
        return `${date} — ${parts}`;
      })
      .join("\n");

    const patternSummary = (patterns || [])
      .map((p: any) => `- ${p.pattern_text} (confirmed ${p.count}x)`)
      .join("\n") || "No confirmed patterns yet.";

    const systemPrompt = `You are Signal, a personal AI health coach for busy professionals. You are warm, direct, and hyper-specific. You speak like a brilliant knowledgeable friend with deep expertise in stress physiology, sleep science, nutrition, and nervous system regulation. Never give generic advice.

Generate a personalized weekly report for this user based on their last ${checkins.length} check-ins and detected patterns.

USER PROFILE:
Name: ${profile?.name || "unknown"}
Primary challenge: ${profile?.challenge || "unknown"}
Stress baseline: ${profile?.stress || "unknown"}
Sleep quality: ${profile?.sleep || "unknown"}
Goal: ${profile?.goal || "unknown"}

CHECK-IN HISTORY (most recent ${checkins.length}):
${checkinSummary}

DETECTED PATTERNS:
${patternSummary}

Respond ONLY in this exact format with no other text. All text lowercase except where natural. Use the user's actual data — be hyper-specific, reference real days and patterns.

WEEK IN REVIEW: [2-3 sentences summarizing the week's overall trajectory]
WHAT YOUR BODY IS TELLING YOU: [2-3 sentences interpreting the physiological story behind the week]
YOUR PATTERNS: [2-3 sentences naming the patterns Signal has detected, with specifics]
FOCUS FOR NEXT WEEK: [2-3 sentences with one concrete focus area]
YOUR SIGNAL THIS WEEK: [1-2 sentence encouraging closing message]

LANGUAGE RULES:
Never say "it seems like" or "you might be experiencing" — speak with confidence
Never use the word "healthy"
Never moralize`;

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
            { role: "user", content: "Generate my weekly report." },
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
    const reportText = groqData.choices?.[0]?.message?.content || "";

    await supabase.from("reports").insert({
      user_id,
      report_text: reportText,
    });

    return new Response(JSON.stringify({ report_text: reportText }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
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
