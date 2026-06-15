import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const CHALLENGES = [
  "Burnout",
  "Low energy",
  "Chronic stress",
  "Brain fog",
  "Anxiety",
  "Gut issues",
  "Poor sleep",
  "No motivation",
];

const STRESS_LEVELS = [
  "Generally calm",
  "Moderate",
  "Frequently high",
  "Constantly overwhelmed",
];

const SLEEP_LEVELS = [
  "Great 7-9hrs",
  "Okay 6-7hrs",
  "Under 6hrs",
  "Broken sleep",
];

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

export default function OnboardingPage() {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [challenge, setChallenge] = useState("");
  const [stress, setStress] = useState("");
  const [sleep, setSleep] = useState("");
  const [saving, setSaving] = useState(false);

  const steps = [
    {
      prompt: "what's your name?",
      valid: name.trim().length > 0,
    },
    {
      prompt: "biggest challenge right now?",
      valid: challenge.length > 0,
    },
    {
      prompt: "typical stress level?",
      valid: stress.length > 0,
    },
    {
      prompt: "how have you been sleeping?",
      valid: sleep.length > 0,
    },
  ];

  const isLast = step === steps.length - 1;

  const handleContinue = async () => {
    if (!steps[step].valid) return;

    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }

    setSaving(true);
    await supabase.from("profiles").insert({
      id: user.id,
      name: name.trim(),
      challenge,
      stress,
      sleep,
    });
    await refreshProfile();
    setSaving(false);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-bg px-6">
      {/* progress dots */}
      <div className="flex gap-2 mb-12">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              i === step ? "bg-sand" : "bg-border"
            }`}
          />
        ))}
      </div>

      <div
        key={step}
        className="w-full max-w-sm flex flex-col items-center animate-fade-up"
      >
        <h2 className="font-serif text-3xl lowercase text-text text-center mb-10">
          {steps[step].prompt}
        </h2>

        {step === 0 && (
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="your name"
            className="w-full bg-transparent border-0 border-b border-border focus:border-sand outline-none py-2 text-center font-serif text-2xl text-text placeholder:text-text-muted transition-colors"
          />
        )}

        {step === 1 && (
          <div className="flex flex-wrap gap-3 justify-center">
            {CHALLENGES.map((c) => (
              <Chip key={c} selected={challenge === c} onClick={() => setChallenge(c)}>
                {c.toLowerCase()}
              </Chip>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-wrap gap-3 justify-center">
            {STRESS_LEVELS.map((s) => (
              <Chip key={s} selected={stress === s} onClick={() => setStress(s)}>
                {s.toLowerCase()}
              </Chip>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-wrap gap-3 justify-center">
            {SLEEP_LEVELS.map((s) => (
              <Chip key={s} selected={sleep === s} onClick={() => setSleep(s)}>
                {s.toLowerCase()}
              </Chip>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleContinue}
          disabled={!steps[step].valid || saving}
          className="w-full rounded-full bg-[#F0ECE4] text-black font-light lowercase text-sm py-3 mt-12 disabled:opacity-30 transition-opacity"
        >
          {isLast ? (saving ? "saving..." : "finish") : "continue"}
        </button>
      </div>
    </div>
  );
}
