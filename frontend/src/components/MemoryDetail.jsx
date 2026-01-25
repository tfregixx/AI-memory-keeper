import React from "react";

export default function MemoryDetail({ memory, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="container">
        <button className="button secondary" onClick={onClose}>
          Close
        </button>

        <h2>{memory.title}</h2>
        <p>{memory.text}</p>

        <div className="ai-note">
          “This moment feels meaningful.”
        </div>
      </div>
    </div>
  );
}
