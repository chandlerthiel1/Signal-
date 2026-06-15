export default function TypingIndicator() {
  return (
    <div
      className="max-w-[80%] rounded-[10px] rounded-tl-[3px] bg-card px-4 py-3 flex gap-1.5 items-center animate-fade-up"
      style={{ border: "0.5px solid rgba(240,236,228,0.08)" }}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-text-secondary"
          style={{
            animation: "bounce-dot 1s ease-in-out infinite",
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}
