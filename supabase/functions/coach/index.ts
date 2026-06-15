import { createClient } from "jsr:@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { buildSystemPrompt } from "../_shared/prompt.ts";
import { parseCoachResponse } from "../_shared/parse.ts";
import { detectPatterns, upsertPatterns } from "../_shared/patterns.ts";

const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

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
