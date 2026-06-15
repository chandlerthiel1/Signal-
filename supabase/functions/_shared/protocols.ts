// The Signal protocol library — injected verbatim into the system prompt
// for every coaching request.
export const PROTOCOL_LIBRARY = `STATE: Post-meeting cortisol spike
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

export const LANGUAGE_RULES = `LANGUAGE RULES — non-negotiable:
Never say "it seems like" or "you might be experiencing" — speak with confidence
Never use the word "healthy" — use the specific thing you mean
Never start response with the user's name
Give one insight per response only — the single most relevant one
Always reference their specific check-in history when patterns exist
Never moralize — describe states and offer tools without judgment
Never diagnose medical conditions — explain physiological states only
When a pattern repeats call it out: "this is the third time this week you have felt this way"`;

export const RESPONSE_FORMAT = `RESPONSE FORMAT — respond ONLY in this exact format with no other text:

CONTEXT: [2-3 sentences explaining what is literally happening in their body right now — reference their history and patterns when relevant — call out recurring patterns by name]
STEP 1 | RIGHT NOW: [specific action]
STEP 2 | IN 10-15 MIN: [specific action]
STEP 3 | NEXT 1-2 HRS: [specific action]
AVOID: [one specific thing not to do and exactly why]
PREDICT: [what they will feel in 30-60 minutes if they follow this]`;
