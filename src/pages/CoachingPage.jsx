import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { parseReport } from "../lib/parseReport";
import Orb from "../components/Orb";
import ProtocolCard from "../components/ProtocolCard";
import ReportCard from "../components/ReportCard";
import TypingIndicator from "../components/TypingIndicator";

const QUICK_CHIPS = [
  { label: "exhausted", message: "I'm feeling exhausted." },
  { label: "stressed", message: "I'm feeling really stressed right now." },
  { label: "can't focus", message: "I can't focus at all right now." },
  { label: "anxious", message: "I'm feeling anxious." },
  { label: "morning brief", message: "Give me my morning brief." },
  { label: "post-meeting crash", message: "I just got out of a draining meeting and feel a cortisol crash." },
  { label: "coffee crash", message: "I'm crashing from too much coffee." },
  { label: "sleep help", message: "I need help winding down for sleep tonight." },
  { label: "no motivation", message: "I have no motivation to do anything right now." },
  { label: "my week", message: "__REPORT__" },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "good morning";
  if (hour < 18) return "good afternoon";
  return "good evening";
}

function todayDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function CoachingPage() {
  const { user, profile } = useAuth();
  const location = useLocation();

  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [toast, setToast] = useState("");
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);
  const autoSentRef = useRef(false);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const { data: checkins } = await supabase
        .from("checkins")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      const { data: reports } = await supabase
        .from("reports")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      const items = [];

      for (const c of checkins || []) {
        if (c.user_message) {
          items.push({
            type: "user",
            content: c.user_message,
            created_at: c.created_at,
          });
        }
        if (c.step1) {
          items.push({
            type: "protocol",
            context: c.context,
            step1: c.step1,
            step2: c.step2,
            step3: c.step3,
            avoid: c.avoid,
            predict: c.predict,
            created_at: c.created_at,
          });
        }
      }

      for (const r of reports || []) {
        items.push({
          type: "report",
          report: parseReport(r.report_text),
          created_at: r.created_at,
        });
      }

      items.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

      setMessages(items);
      setLoadingHistory(false);
    };

    load();
  }, [user]);

  useEffect(() => {
    if (loadingHistory || autoSentRef.current) return;
    const q = location.state?.questionnaire;
    if (q) {
      autoSentRef.current = true;
      sendMessage(q.message, {
        energy: q.energy,
        sleep_quality: q.sleep_quality,
        stress_level: q.stress_level,
        contextual_answer: q.contextual_answer,
        context: q.context,
      });
      // Clear the state so a refresh doesn't re-trigger
      window.history.replaceState({}, document.title);
    }
  }, [loadingHistory]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = async (text, extra = {}) => {
    if (!text.trim() || !user) return;

    if (text === "__REPORT__") {
      await generateReport();
      return;
    }

    setMessages((prev) => [...prev, { type: "user", content: text, created_at: new Date().toISOString() }]);
    setInput("");
    setTyping(true);

    try {
      const { data, error } = await supabase.functions.invoke("Coach", {
        body: { user_id: user.id, message: text, ...extra },
      });

      if (error || data?.error) {
        throw new Error(data?.error || error.message);
      }

      setMessages((prev) => [
        ...prev,
        { type: "protocol", ...data, created_at: new Date().toISOString() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { type: "error", content: "signal had trouble connecting. please try again.", created_at: new Date().toISOString() },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const generateReport = async () => {
    if (!user) return;
    setTyping(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-report-", {
        body: { user_id: user.id },
      });

      if (error || data?.error) {
        if (data?.error === "need at least 3 check-ins first") {
          showToast("need at least 3 check-ins first");
        } else {
          showToast("signal had trouble connecting. please try again.");
        }
        return;
      }

      setMessages((prev) => [
        ...prev,
        { type: "report", report: parseReport(data.report_text), created_at: new Date().toISOString() },
      ]);
    } catch {
      showToast("check your connection and try again.");
    } finally {
      setTyping(false);
    }
  };

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(""), 3000);
  };

  const handleSend = () => {
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  };

  const firstName = profile?.name?.split(" ")[0] || "";

  return (
    <div className="min-h-screen bg-bg flex flex-col relative overflow-x-hidden min-w-0 w-full">
      {/* Atmospheric orb */}
      <div className="absolute top-0 left-0 w-full flex justify-center overflow-hidden pointer-events-none">
        <Orb size={500} opacity={0.25} />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 pt-8 pb-4">
        <h1 className="font-serif text-3xl lowercase text-text">
          {greeting()}{firstName ? ` ${firstName}` : ""}
        </h1>
        <p className="text-[11px] font-light mt-1" style={{ color: "rgba(240,236,228,0.4)" }}>
          {todayDate()}
        </p>

        <div className="flex gap-2 mt-4 flex-wrap">
          {[profile?.challenge, profile?.stress, profile?.sleep, new Date().toLocaleDateString("en-US", { weekday: "long" })]
            .filter(Boolean)
            .map((tag, i) => (
              <span
                key={i}
                className="text-[10px] font-light lowercase px-3 py-1 rounded-full"
                style={{
                  background: "rgba(240,236,228,0.04)",
                  border: "1px solid rgba(240,236,228,0.1)",
                  color: "rgba(240,236,228,0.5)",
                }}
              >
                {tag.toLowerCase()}
              </span>
            ))}
        </div>
      </header>

      {/* Chat area */}
      <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto px-6 flex flex-col gap-3 pb-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex animate-fade-up ${m.type === "user" ? "justify-end" : "justify-start"}`}>
            {m.type === "user" && (
              <div
                className="max-w-[75%] rounded-xl rounded-tr-[3px] px-4 py-3 font-serif italic text-sm"
                style={{
                  background: "rgba(201,185,154,0.1)",
                  border: "0.5px solid rgba(201,185,154,0.2)",
                  color: "#F0ECE4",
                }}
              >
                {m.content}
              </div>
            )}
            {m.type === "protocol" && (
              <ProtocolCard
                context={m.context}
                step1={m.step1}
                step2={m.step2}
                step3={m.step3}
                avoid={m.avoid}
                predict={m.predict}
              />
            )}
            {m.type === "report" && <ReportCard report={m.report} />}
            {m.type === "error" && (
              <div
                className="max-w-[80%] rounded-xl rounded-tl-[3px] px-4 py-3 text-sm font-light"
                style={{
                  background: "#0d1117",
                  border: "0.5px solid rgba(240,236,228,0.08)",
                  color: "#F0ECE4",
                }}
              >
                {m.content}
              </div>
            )}
          </div>
        ))}

        {typing && (
          <div className="flex justify-start">
            <TypingIndicator />
          </div>
        )}
      </div>

      {/* Quick chips */}
      <div className="relative z-10 flex gap-2 overflow-x-auto no-scrollbar px-6 py-3">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => sendMessage(chip.message)}
            className="shrink-0 px-4 py-2 rounded-full text-xs font-light lowercase whitespace-nowrap transition-colors"
            style={{
              background: "rgba(240,236,228,0.04)",
              border: "1px solid rgba(240,236,228,0.1)",
              color: "rgba(240,236,228,0.6)",
            }}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div className="relative z-10 px-6 pb-6 md:pb-6 pb-[calc(1.5rem+64px)]">
        <div className="flex items-end gap-3 border-b border-border focus-within:border-sand transition-colors pb-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="how are you feeling right now"
            rows={1}
            className="flex-1 bg-transparent outline-none resize-none text-sm font-light text-text placeholder:text-[rgba(240,236,228,0.2)] max-h-[120px]"
          />
          <button
            type="button"
            onClick={handleSend}
            className="shrink-0 w-[34px] h-[34px] rounded-full bg-black flex items-center justify-center"
            style={{ border: "0.5px solid rgba(240,236,228,0.1)" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {toast && (
        <div
          className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-light lowercase z-50"
          style={{ background: "#0d1117", border: "0.5px solid rgba(240,236,228,0.1)", color: "#F0ECE4" }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
