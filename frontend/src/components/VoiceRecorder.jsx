import React, { useEffect } from "react";

export default function VoiceRecorder() {
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.continuous = false;

    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      const ta = document.querySelector("textarea");
      if (ta) {
        ta.value += (ta.value ? "\n" : "") + text;
        ta.dispatchEvent(new Event("input", { bubbles: true }));
      }
    };

    window.startVoice = () => rec.start();
  }, []);

  return (
    <button className="button secondary" aria-label="Dictate memory with voice input" onClick={() => window.startVoice?.()}>
      🎙️ Dictate Memory
    </button>
  );
}
