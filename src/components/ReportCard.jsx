export default function ReportCard({ report }) {
  const sections = [
    { label: "week in review", text: report.weekInReview },
    { label: "what your body is telling you", text: report.bodyTelling },
    { label: "your patterns", text: report.patterns },
    { label: "focus for next week", text: report.focusNextWeek },
    { label: "your signal this week", text: report.signalThisWeek },
  ];

  return (
    <div
      className="max-w-[90%] rounded-[10px] rounded-tl-[3px] bg-card p-5 animate-fade-up"
      style={{
        border: "0.5px solid rgba(201,185,154,0.15)",
        boxShadow: "0 0 20px rgba(201,185,154,0.06)",
      }}
    >
      {sections.map((section, i) => (
        <div
          key={section.label}
          className={i > 0 ? "pt-4 mt-4" : ""}
          style={i > 0 ? { borderTop: "1px solid rgba(201,185,154,0.15)" } : {}}
        >
          <p className="text-[9px] uppercase font-medium text-sand tracking-[0.12em] mb-2">
            {section.label}
          </p>
          <p className="text-[13px] font-light leading-[1.65] text-text-secondary">
            {section.text}
          </p>
        </div>
      ))}
    </div>
  );
}
