import React, { useState } from "react";

export default function MemoryLock({ onLock }) {
  const [date, setDate] = useState("");

  return (
    <div style={{ marginTop: 10 }}>
      <label className="small">Lock memory until</label>
      <input
        type="date"
        value={date}
        onChange={e => {
          setDate(e.target.value);
          onLock?.(e.target.value);
        }}
      />
    </div>
  );
}
