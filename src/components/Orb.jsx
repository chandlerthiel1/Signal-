// The Signal orb — four concentric rotating rings around a pulsing,
// hue-shifting radial gradient core. Reused on Home, Coaching, and Your Body.
export default function Orb({ size = 320, opacity = 1, className = "" }) {
  return (
    <div
      className={`relative animate-orb-hue ${className}`}
      style={{ width: size, height: size, opacity }}
    >
      {/* Ring 1 — 100% */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          border: "0.5px solid rgba(201,185,154,0.08)",
          animation: "spin 20s linear infinite",
        }}
      />
      {/* Ring 2 — 80% */}
      <div
        className="absolute rounded-full"
        style={{
          top: "10%",
          left: "10%",
          right: "10%",
          bottom: "10%",
          border: "0.5px solid rgba(155,139,180,0.1)",
          animation: "spin-reverse 25s linear infinite",
        }}
      />
      {/* Ring 3 — 60% */}
      <div
        className="absolute rounded-full"
        style={{
          top: "20%",
          left: "20%",
          right: "20%",
          bottom: "20%",
          border: "0.5px solid rgba(122,180,180,0.1)",
          animation: "spin 18s linear infinite",
        }}
      />
      {/* Ring 4 — 40% */}
      <div
        className="absolute rounded-full"
        style={{
          top: "30%",
          left: "30%",
          right: "30%",
          bottom: "30%",
          border: "0.5px solid rgba(196,145,154,0.12)",
          animation: "spin-reverse 30s linear infinite",
        }}
      />
      {/* Core — 25% */}
      <div
        className="absolute rounded-full animate-pulse-core"
        style={{
          top: "37.5%",
          left: "37.5%",
          right: "37.5%",
          bottom: "37.5%",
          background:
            "radial-gradient(circle, #9B8BB4 0%, #7AB4B4 35%, #C4919A 65%, #C9B99A 100%)",
          filter: "blur(2px)",
        }}
      />
    </div>
  );
}
