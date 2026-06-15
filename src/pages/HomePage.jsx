import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { getTodaysQuote } from "../data/quotes";
import Orb from "../components/Orb";

const ENERGY_OPTIONS = ["very low", "low", "okay", "good", "great"];
const SLEEP_OPTIONS = ["terrible", "poor", "okay", "good", "great"];
const STRESS_OPTIONS = ["very high", "high", "moderate", "low", "very low"];

const FOCUS_OPTIONS = ["very poor", "poor", "okay", "sharp", "very sharp"];
const GUT_OPTIONS = ["very poor", "poor", "okay", "good", "great"];
const WEEK_OPTIONS = ["dreading it", "uncertain", "okay", "ready", "energized"];
const BODY_OPTIONS = ["very poor", "poor", "okay", "good", "great"];

function Chip({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-full border text-sm font-light lowercase transition-all duration-150 ${
        selected
          ? "bg-sand-glow border-sand text-sand"
          : "bg-transparent border-border text-text-secondary"
      }`}
    >
      {children}
    </button>
  );
}

export default function HomePage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const quote = getTodaysQuote();

  const [streak, setStreak] = useState(0);
  const [totalCheckins, setTotalCheckins] = useState(0);
  const [patternsCount, setPatternsCount] = useState(0);

  const [energy, setEnergy] = useState("");
  const [sleep, setSleep] = useState("");
  const [stress, setStress] = useState("");
  const [contextualAnswer, setContextualAnswer] = useState("");
  const [contextualQuestion, setContextualQuestion] = useState({
    label: "how is your body feeling overall?",
    key: "body",
    options: BODY_OPTIONS,
  });

  const [microResponse, setMicroResponse] = useState("");

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const { data: checkins } = await supabase
        .from("checkins")
        .select("created_at, user_message, contextual_answer")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      const { count: patternCount } = await supabase
        .from("patterns")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);

      setPatternsCount(patternCount || 0);
      setTotalCheckins(checkins?.length || 0);
      setStreak(computeStreak(checkins || []));

      // Contextual question logic
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recent = (checkins || []).filter(
        (c) => new Date(c.created_at) >= sevenDaysAgo,
      );

      const focusIssues = recent.filter((c) => {
        const msg = (c.user_message || "").toLowerCase();
        return (
          msg.includes("focus") ||
          msg.includes("foggy") ||
          c.contextual_answer === "very poor" ||
          c.contextual_answer === "poor"
        );
      }).length;

      const gutIssues = recent.filter((c) => {
        const msg = (c.user_message || "").toLowerCase();
        return (
          msg.includes("gut") ||
          msg.includes("stomach") ||
          msg.includes("digestion") ||
          msg.includes("bloat")
        );
      }).length;

      const today = new Date();

      if (focusIssues >= 3) {
        setContextualQuestion({
          label: "how is your focus today?",
          key: "focus",
          options: FOCUS_OPTIONS,
        });
      } else if (gutIssues >= 3) {
        setContextualQuestion({
          label: "how is your digestion today?",
          key: "digestion",
          options: GUT_OPTIONS,
        });
      } else if (today.getDay() === 1) {
        setContextualQuestion({
          label: "how are you feeling going into the week?",
          key: "week",
          options: WEEK_OPTIONS,
        });
      } else {
        setContextualQuestion({
          label: "how is your body feeling overall?",
          key: "body",
          options: BODY_OPTIONS,
        });
      }
    };

    load();
  }, [user]);

  const ringFill = Math.min(streak / 30, 1);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ringFill);

  const allAnswered = energy && sleep && stress && contextualAnswer;

  const handleCheckIn = () => {
    if (!allAnswered) return;

    let response;
    const energyLow = energy === "very low" || energy === "low";
    const sleepPoor = sleep === "terrible" || sleep === "poor";
    const stressHigh = stress === "very high" || stress === "high";
    const allGood =
      (energy === "good" || energy === "great") &&
      (sleep === "good" || sleep === "great") &&
      (stress === "low" || stress === "very low");

    if (energyLow && sleepPoor) {
      response =
        "your energy is low and your sleep was poor — signal has a specific protocol for exactly this. head to coaching.";
    } else if (stressHigh) {
      response =
        "your nervous system is running hot right now — signal knows what to do. head to coaching.";
    } else if (allGood) {
      response =
        "your body is in a strong place today — signal will help you make the most of it. head to coaching.";
    } else {
      response =
        "signal has read your check-in and your protocol is ready. head to coaching.";
    }

    setMicroResponse(response);
  };

  const goToCoaching = () => {
    const message = `Energy: ${energy}. Sleep: ${sleep}. Stress: ${stress}. ${contextualQuestion.label.replace("?", "")}: ${contextualAnswer}.`;
    navigate("/coaching", {
      state: {
        questionnaire: {
          message,
          energy,
          sleep_quality: sleep,
          stress_level: stress,
          contextual_answer: contextualAnswer,
          context: contextualQuestion.key,
        },
      },
    });
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Section 1 — quote + orb */}
      <section className="relative h-[40vh] min-h-[280px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <Orb size={420} opacity={0.5} />
        </div>
        <div className="relative z-10 text-center px-8 max-w-md">
          <p className="font-serif italic text-xl text-text/70 leading-snug">
            {quote.text}
          </p>
          <p className="font-light text-[11px] text-sand mt-4">
            {quote.author}
          </p>
        </div>
      </section>

      {/* Section 2 — streak */}
      <section className="flex flex-col items-center py-10 px-6">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" width="144" height="144" viewBox="0 0 144 144">
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="rgba(240,236,228,0.08)"
              strokeWidth="1"
            />
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#C9B99A"
              strokeWidth="1.5"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 4px rgba(201,185,154,0.6))" }}
            />
          </svg>
          <div className="text-center">
            <div className="font-serif text-5xl text-sand leading-none">
              {streak}
            </div>
            <div className="text-[11px] font-light text-text-muted lowercase mt-1">
              days with signal
            </div>
          </div>
        </div>

        <div className="flex gap-10 mt-6">
          <div className="text-center">
            <div className="text-[10px] font-light" style={{ color: "rgba(240,236,228,0.3)" }}>
              {totalCheckins} total check-ins
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] font-light" style={{ color: "rgba(240,236,228,0.3)" }}>
              {patternsCount} patterns discovered
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 — questionnaire */}
      <section className="px-6 pb-24 md:pb-12">
        <div
          className="bg-card rounded-xl p-5"
          style={{ borderLeft: "3px solid #C9B99A" }}
        >
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-sm font-light text-text mb-3 lowercase">
                how is your energy right now?
              </p>
              <div className="flex flex-wrap gap-2">
                {ENERGY_OPTIONS.map((opt) => (
                  <Chip key={opt} selected={energy === opt} onClick={() => setEnergy(opt)}>
                    {opt}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-light text-text mb-3 lowercase">
                how did you sleep last night?
              </p>
              <div className="flex flex-wrap gap-2">
                {SLEEP_OPTIONS.map((opt) => (
                  <Chip key={opt} selected={sleep === opt} onClick={() => setSleep(opt)}>
                    {opt}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-light text-text mb-3 lowercase">
                how is your stress right now?
              </p>
              <div className="flex flex-wrap gap-2">
                {STRESS_OPTIONS.map((opt) => (
                  <Chip key={opt} selected={stress === opt} onClick={() => setStress(opt)}>
                    {opt}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-light text-text mb-3 lowercase">
                {contextualQuestion.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {contextualQuestion.options.map((opt) => (
                  <Chip
                    key={opt}
                    selected={contextualAnswer === opt}
                    onClick={() => setContextualAnswer(opt)}
                  >
                    {opt}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckIn}
            disabled={!allAnswered}
            className="w-full rounded-full bg-[#F0ECE4] text-black font-light lowercase text-sm py-3 mt-8 disabled:opacity-30 transition-opacity"
          >
            check in with signal
          </button>

          {microResponse && (
            <button
              type="button"
              onClick={goToCoaching}
              className="w-full text-left mt-4"
            >
              <p className="font-serif italic text-sm text-text-secondary leading-relaxed">
                {microResponse}
              </p>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function computeStreak(checkins) {
  if (!checkins.length) return 0;

  const dates = new Set(
    checkins.map((c) => new Date(c.created_at).toDateString()),
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Streak counts backwards from today (or yesterday if no check-in today yet)
  let cursor = new Date(today);
  if (!dates.has(cursor.toDateString())) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (dates.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}
