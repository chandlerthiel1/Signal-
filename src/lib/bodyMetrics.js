// Computes the fill level (0-100) and band for each of the five Your Body
// rings based on the last 7 days of check-ins.

const DIMENSION_CONFIG = {
  energy: {
    positive: {
      answers: { energy: ["good", "great"] },
      keywords: ["energized", "motivated", "productive"],
    },
    negative: {
      answers: { energy: ["very low", "low"] },
      keywords: ["exhausted", "drained", "crash", "tired", "fatigue"],
    },
  },
  sleep: {
    positive: {
      answers: { sleep_quality: ["good", "great"] },
      keywords: ["rested", "good night", "slept well"],
    },
    negative: {
      answers: { sleep_quality: ["terrible", "poor"] },
      keywords: ["poor sleep", "insomnia", "woke up tired", "couldn't sleep", "broken sleep"],
    },
  },
  // Inverted — low stress increases fill
  stress: {
    positive: {
      answers: { stress_level: ["low", "very low"] },
      keywords: ["calm", "relaxed", "regulated"],
    },
    negative: {
      answers: { stress_level: ["very high", "high"] },
      keywords: ["overwhelmed", "anxious", "stressed", "cortisol", "racing"],
    },
  },
  focus: {
    positive: {
      answers: { contextual_answer: ["sharp", "very sharp"] },
      keywords: ["focused", "clear", "sharp", "productive"],
    },
    negative: {
      answers: { contextual_answer: ["very poor", "poor"] },
      keywords: ["brain fog", "can't concentrate", "distracted", "foggy"],
    },
  },
  recovery: {
    positive: {
      answers: {},
      keywords: ["feeling better", "recovered", "protocol helped", "restored"],
    },
    negative: {
      answers: {},
      keywords: ["not helping", "worse than yesterday", "burnout", "no improvement"],
    },
  },
};

function matches(checkin, spec) {
  const message = (checkin.user_message || "").toLowerCase();
  for (const keyword of spec.keywords || []) {
    if (message.includes(keyword)) return true;
  }
  for (const [field, values] of Object.entries(spec.answers || {})) {
    if (values.includes(checkin[field])) return true;
  }
  return false;
}

export function computeRingLevels(checkins) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recent = checkins.filter((c) => new Date(c.created_at) >= sevenDaysAgo);

  const result = {};

  for (const [dimension, config] of Object.entries(DIMENSION_CONFIG)) {
    let pos = 0;
    let neg = 0;
    for (const c of recent) {
      if (matches(c, config.positive)) pos++;
      if (matches(c, config.negative)) neg++;
    }
    const total = pos + neg;

    let fill;
    let band;
    if (total === 0) {
      fill = 30;
      band = "insufficient";
    } else if (total < 2) {
      fill = 30;
      band = "neutral";
    } else {
      fill = Math.max((pos / total) * 100, 20);
      if (fill >= 80) band = "strong";
      else if (fill >= 60) band = "good";
      else if (fill >= 40) band = "neutral";
      else band = "low";
    }

    result[dimension] = { fill, band, pos, neg, total };
  }

  return result;
}

export const BAND_OPACITY = {
  strong: 0.9,
  good: 0.75,
  neutral: 0.55,
  low: 0.35,
  insufficient: 0.3,
};
