export default function ProtocolCard({ context, step1, step2, step3, avoid, predict }) {
  return (
    <div
      className="max-w-[82%] rounded-[10px] rounded-tl-[3px] bg-card p-4 animate-fade-up"
      style={{
        border: "0.5px solid rgba(201,185,154,0.15)",
        boxShadow: "0 0 20px rgba(201,185,154,0.06)",
      }}
    >
      <p className="text-[9px] uppercase font-medium text-sand tracking-[0.12em] mb-3">
        your protocol right now
      </p>

      {context && (
        <p className="text-[13px] font-light leading-[1.55] text-text-secondary mb-4">
          {context}
        </p>
      )}

      <div className="flex flex-col gap-3">
        {[
          { label: "right now", text: step1 },
          { label: "in 10-15 min", text: step2 },
          { label: "next 1-2 hrs", text: step3 },
        ].map((step, i) => (
          <div key={step.label} className="flex gap-3">
            <span className="text-sand text-[13px] font-light shrink-0">
              {i + 1}
            </span>
            <div className="text-[13px] font-light leading-[1.55] text-text">
              <span className="text-text-muted uppercase text-[10px] tracking-wide mr-2">
                {step.label}
              </span>
              {step.text}
            </div>
          </div>
        ))}
      </div>

      {avoid && (
        <div
          className="mt-4 pl-3 text-[13px] font-light leading-[1.55] text-text-secondary"
          style={{ borderLeft: "1.5px solid #C9B99A" }}
        >
          <span className="text-sand uppercase text-[10px] tracking-wide mr-2">
            avoid
          </span>
          {avoid}
        </div>
      )}

      {predict && (
        <div
          className="mt-3 pl-3 text-[13px] font-light leading-[1.55] text-text-secondary"
          style={{ borderLeft: "1.5px solid #C9B99A" }}
        >
          <span className="text-sand uppercase text-[10px] tracking-wide mr-2">
            predict
          </span>
          {predict}
        </div>
      )}
    </div>
  );
}
