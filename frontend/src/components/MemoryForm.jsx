import { useState } from "react";
import { API_URL } from "../config";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected photo."));
    reader.readAsDataURL(file);
  });
}

export default function MemoryForm() {
  const [text, setText] = useState("");
  const [lockUntil, setLockUntil] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const cleanText = text.trim();
    if (!cleanText) {
      setError("Please write something before keeping this memory.");
      return;
    }

    if (photo && photo.size > MAX_PHOTO_SIZE) {
      setError("Please choose a photo smaller than 5 MB.");
      return;
    }

    setSaving(true);
    try {
      const image = photo ? await fileToDataUrl(photo) : null;
      const response = await fetch(`${API_URL}/api/memories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: cleanText,
          image,
          sealed_until: lockUntil || null,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || `Could not save memory (HTTP ${response.status}).`);
      }

      setText("");
      setLockUntil("");
      setPhoto(null);
      const photoInput = document.getElementById("memory-photo");
      if (photoInput) photoInput.value = "";
      setMessage("Your memory has been saved.");
      window.dispatchEvent(new Event("memories:updated"));
    } catch (err) {
      console.error("Save memory failed:", err);
      setError(
        err.message === "Failed to fetch"
          ? "Could not reach the memory server. Please wait a moment and try again."
          : err.message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Write a Memory</h2>

      <label htmlFor="memory-text">Write your memory</label>
      <textarea
        id="memory-text"
        placeholder="Dear memory…"
        value={text}
        onChange={(event) => setText(event.target.value)}
        required
        maxLength={20000}
      />

      <label htmlFor="memory-photo">Add a photo (optional, max 5 MB)</label>
      <input
        id="memory-photo"
        type="file"
        accept="image/*"
        onChange={(event) => setPhoto(event.target.files?.[0] || null)}
      />
      {photo && <p className="muted">Selected: {photo.name}</p>}

      <label htmlFor="memory-lock-date">Lock until date (optional)</label>
      <input
        id="memory-lock-date"
        type="date"
        min={new Date().toISOString().slice(0, 10)}
        value={lockUntil}
        onChange={(event) => setLockUntil(event.target.value)}
      />

      <button className="button" type="submit" disabled={saving}>
        {saving ? "Keeping..." : "Keep this"}
      </button>

      {message && <p role="status" className="save-message">{message}</p>}
      {error && <p role="alert" className="save-error">{error}</p>}
    </form>
  );
}
