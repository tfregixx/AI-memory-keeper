import React from "react";

export default function MemoryCalendar({ memories }) {
  const grouped = memories.reduce((acc, m) => {
    const d = new Date(m.created_at).toDateString();
    acc[d] = (acc[d] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="card">
      <strong>Memory Recap</strong>
      {Object.entries(grouped).map(([d, c]) => (
        <div key={d} className="small">
          {d} — {c} memory{c > 1 ? "ies" : ""}
        </div>
      ))}
    </div>
  );
}
