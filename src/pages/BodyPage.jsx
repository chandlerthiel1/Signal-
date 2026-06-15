import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { computeRingLevels, BAND_OPACITY } from "../lib/bodyMetrics";
import { generateInsight } from "../lib/bodyInsights";
import Orb from "../components/Orb";

const RINGS = [
  { key: "energy", label: "energy", color: "#C9B99A", offset: { x: -90, y: -70 }, drift: "drift-energy" },
  { key: "sleep", label: "sleep", color: "#9B8BB4", offset: { x: 90, y: -70 }, drift: "drift-sleep" },
  { key: "stress", label: "stress", color: "#C4919A", offset: { x: 110, y: 10 }, drift: "drift-stress" },
  { key: "focus", label: "focus", color: "#7AB4B4", offset: { x: 80, y: 85 }, drift: "drift-focus" },
  { key: "recovery", label: "recovery", color: "rgba(122,180,155,0.9)", offset: { x: -80, y: 85 }, drift: "drift-recovery" },
];

const CENTER = 180;
const CONTAINER_SIZE = 360;
const RING_RADIUS = 24; // for 56px diameter ring (radius - stroke offset)

// TEMP: sample data for preview without real auth — remove with the
// preview bypass in App.jsx
const SAMPLE_CHECKINS = (() => {
  const days = [
    { energy: "great", sleep_quality: "good", stress_level: "low", contextual_answer: "sharp", user_message: "feeling energized and focused today" },
    { energy: "good", sleep_quality: "good", stress_level: "low", contextual_answer: "sharp", user_message: "slept well, feeling rested" },
    { energy: "low", sleep_quality: "poor", stress_level: "high", contextual_answer: "poor", user_message: "exhausted, brain fog all day" },
    { energy: "okay", sleep_quality: "okay", stress_level: "moderate", contextual_answer: "okay", user_message: "an okay day, a bit distracted" },
    { energy: "good", sleep_quality: "great", stress_level: "very low", contextual_answer: "very sharp", user_message: "calm and clear, productive morning" },
    { energy: "low", sleep_quality: "poor", stress_level: "high", contextual_answer: "poor", user_message: "stressed and overwhelmed, couldn't concentrate" },
    { energy: "great", sleep_quality: "good", stress_level: "low", contextual_answer: "sharp", user_message: "feeling better, protocol helped a lot" },
  ];
  const now = Date.now();
  return days.map((d, i) => ({
    ...d,
    created_at: new Date(now - i * 24 * 60 * 60 * 1000).toISOString(),
  }));
})();

function weekRange() {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d) => d.toLocaleDateString("en-US", { month: "long", day: "numeric" }).toLowerCase();
  return `${fmt(start)} - ${fmt(end)}`;
}

export default function BodyPage() {
  const { user } = useAuth();
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [weeklyShift, setWeeklyShift] = useState({});

  useEffect(() => {
    if (!user) {
      setCheckins(SAMPLE_CHECKINS);
      setLoading(false);
      return;
    }
    const load = async () => {
      const { data } = await supabase
        .from("checkins")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);
      setCheckins(data || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const hasData = checkins.length > 0;
  const ringLevels = computeRingLevels(checkins);

  // Sunday weekly shift comparison
  useEffect(() => {
    if (loading) return;
    if (new Date().getDay() !== 0) return;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const prevWeekCheckins = checkins.filter((c) => {
      const d = new Date(c.created_at);
      return d >= fourteenDaysAgo && d < sevenDaysAgo;
    });

    if (prevWeekCheckins.length === 0) return;

    const prevLevels = computeRingLevels(prevWeekCheckins);
    const shifts = {};
    for (const ring of RINGS) {
      const curr = ringLevels[ring.key]?.fill ?? 30;
      const prev = prevLevels[ring.key]?.fill ?? 30;
      if (curr > prev + 1) shifts[ring.key] = "improved";
      else if (curr < prev - 1) shifts[ring.key] = "declined";
    }
    setWeeklyShift(shifts);
  }, [loading]);

  if (loading) {
    return <div className="min-h-screen bg-bg" />;
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Zone 1 — label */}
      <div className="text-center pt-10 pb-2">
        <p className="font-serif text-[13px] lowercase text-text-secondary">your body</p>
        <p className="text-[10px] font-light mt-1" style={{ color: "rgba(240,236,228,0.25)" }}>
          {weekRange()}
        </p>
      </div>

      {/* Zone 2 — constellation */}
      <div className="flex-1 flex items-center justify-center relative" style={{ minHeight: "55vh" }}>
        <div className="relative" style={{ width: CONTAINER_SIZE, height: CONTAINER_SIZE }}>
          {/* Connecting threads */}
          <svg className="absolute inset-0" width={CONTAINER_SIZE} height={CONTAINER_SIZE}>
            {RINGS.map((ring) => {
              const x = CENTER + ring.offset.x;
              const y = CENTER + ring.offset.y;
              const bright = selected === ring.key;
              return (
                <line
                  key={ring.key}
                  x1={CENTER}
                  y1={CENTER}
                  x2={x}
                  y2={y}
                  stroke={`rgba(240,236,228,${bright ? 0.5 : 0.12})`}
                  strokeWidth="0.5"
                  style={{ transition: "stroke 0.3s ease" }}
                />
              );
            })}
          </svg>

          {/* Orb */}
          <div
            className="absolute"
            style={{
              top: CENTER - 80,
              left: CENTER - 80,
              width: 160,
              height: 160,
            }}
          >
            <Orb size={160} opacity={hasData ? 1 : 0.4} />
          </div>

          {/* Rings */}
          {RINGS.map((ring) => {
            const metrics = ringLevels[ring.key];
            const fill = hasData ? metrics.fill : 30;
            const band = hasData ? metrics.band : "insufficient";
            const opacity = BAND_OPACITY[band];
            const isSelected = selected === ring.key;
            const size = isSelected ? 80 : 56;
            const radius = (size - 4) / 2;
            const circumference = 2 * Math.PI * radius;
            const dashOffset = circumference * (1 - fill / 100);

            const shift = weeklyShift[ring.key];
            let extraTransform = "";
            if (shift === "improved") {
              const dx = ring.offset.x > 0 ? -8 : 8;
              const dy = ring.offset.y > 0 ? -8 : 8;
              extraTransform = `translate(${dx}px, ${dy}px)`;
            } else if (shift === "declined") {
              const dx = ring.offset.x > 0 ? 8 : -8;
              const dy = ring.offset.y > 0 ? 8 : -8;
              extraTransform = `translate(${dx}px, ${dy}px)`;
            }

            return (
              <button
                key={ring.key}
                type="button"
                onClick={() => setSelected(isSelected ? null : ring.key)}
                className={`absolute flex flex-col items-center ${ring.drift} ${band === "insufficient" ? "still-reading" : ""} ${band === "strong" ? "glow-pulse" : ""}`}
                style={{
                  left: CENTER + ring.offset.x - size / 2,
                  top: CENTER + ring.offset.y - size / 2,
                  width: size,
                  transition: "left 0.2s ease, top 0.2s ease, transform 1.5s ease, opacity 1.5s ease",
                  transform: extraTransform,
                  opacity: shift === "declined" ? opacity * 0.8 : opacity,
                }}
              >
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={ring.color}
                    strokeOpacity="0.2"
                    strokeWidth="1"
                  />
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={ring.color}
                    strokeWidth="1.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    style={{ transition: "stroke-dashoffset 0.5s ease" }}
                  />
                </svg>
                <span
                  className="font-serif italic text-[11px] mt-1"
                  style={{ color: ring.color }}
                >
                  {ring.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Zone 3 — insight area */}
      <div className="relative" style={{ minHeight: "25vh" }}>
        {!selected && (
          <div className="flex items-center justify-center h-full px-10 pb-10">
            <p className="font-serif italic text-[13px] text-center" style={{ color: "rgba(240,236,228,0.25)" }}>
              {hasData
                ? "tap any ring to hear what signal has learned"
                : "your body map builds as you check in with signal"}
            </p>
          </div>
        )}
      </div>

      {/* Insight card overlay */}
      {selected && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setSelected(null)}
          />
          <div
            className="fixed bottom-0 left-0 right-0 z-50 bg-card p-6 animate-fade-up"
            style={{
              border: "0.5px solid rgba(240,236,228,0.1)",
              borderRadius: "12px 12px 0 0",
            }}
          >
            {(() => {
              const ring = RINGS.find((r) => r.key === selected);
              const metrics = hasData ? ringLevels[ring.key] : { band: "insufficient" };
              const insight = generateInsight(ring.key, checkins, metrics);
              return (
                <>
                  <h2 className="font-serif text-[22px] lowercase mb-3" style={{ color: ring.color }}>
                    {ring.label}
                  </h2>
                  <p className="text-[13px] font-light leading-[1.65] text-text-secondary mb-3">
                    {insight.text}
                  </p>
                  {insight.suggestion && (
                    <p className="text-[13px] font-light leading-[1.65] text-text">
                      {insight.suggestion}
                    </p>
                  )}
                </>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );
}
