import { PROTOCOL_LIBRARY, LANGUAGE_RULES, RESPONSE_FORMAT } from "./protocols.ts";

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

export function buildSystemPrompt(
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
