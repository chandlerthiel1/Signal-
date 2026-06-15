const SUGGESTIONS = {
  energy: "do a 10 minute outdoor walk before your next big task — it is the fastest lever you have on energy today.",
  sleep: "start your wind-down ritual 30 minutes earlier tonight — dim the lights and put the phone away before 9pm.",
  stress: "run one round of physiological sighs right now — three deep inhales, long exhale on the last one.",
  focus: "protect the next hour as a single-task block — phone in another room, one task only.",
  recovery: "give yourself 20 minutes of doing absolutely nothing today, no guilt attached.",
};

export function generateInsight(dimension, checkins, metrics) {
  const { fill, band, pos, neg, total } = metrics;

  if (band === "insufficient") {
    return {
      text: `signal needs more check-ins to read your ${dimension} accurately. keep checking in.`,
      suggestion: null,
    };
  }

  const recentNegative = checkins
    .filter((c) => new Date(c.created_at) >= sevenDaysAgo())
    .slice()
    .reverse()
    .find((c) => (c.user_message || "").length > 0);

  const dayLabel = recentNegative
    ? new Date(recentNegative.created_at).toLocaleDateString("en-US", { weekday: "long" })
    : null;

  let text;
  switch (dimension) {
    case "energy":
      text = band === "strong" || band === "good"
        ? `your energy has held steady this week — ${pos} of your last ${total} signals point toward sustained energy rather than crashes.`
        : `your energy has dipped this week — ${neg} of your last ${total} signals point to exhaustion or crashes${dayLabel ? `, most recently around ${dayLabel}` : ""}.`;
      break;
    case "sleep":
      text = band === "strong" || band === "good"
        ? `your sleep signals have trended positive this week — ${pos} of ${total} check-ins point to feeling rested.`
        : `your sleep has been inconsistent this week — ${neg} of ${total} signals point to poor or broken sleep${dayLabel ? `, including ${dayLabel}` : ""}.`;
      break;
    case "stress":
      text = band === "strong" || band === "good"
        ? `your nervous system has been running calmer this week — ${pos} of ${total} signals point to regulation rather than overwhelm.`
        : `your stress has been elevated this week — ${neg} of ${total} signals point to feeling overwhelmed or wired${dayLabel ? `, especially around ${dayLabel}` : ""}.`;
      break;
    case "focus":
      text = band === "strong" || band === "good"
        ? `your focus has been sharper this week — ${pos} of ${total} signals point to clarity and productive blocks.`
        : `your focus has been foggier this week — ${neg} of ${total} signals point to distraction or brain fog${dayLabel ? `, notably ${dayLabel}` : ""}.`;
      break;
    case "recovery":
      text = band === "strong" || band === "good"
        ? `your recovery signals are strong this week — ${pos} of ${total} check-ins show your protocols are landing.`
        : `recovery has been slower this week — ${neg} of ${total} signals suggest the usual protocols haven't fully caught up yet.`;
      break;
    default:
      text = "";
  }

  return {
    text,
    suggestion: SUGGESTIONS[dimension],
  };
}

function sevenDaysAgo() {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return d;
}
