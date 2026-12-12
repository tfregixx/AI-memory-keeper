import React from "react";

export default function AttachmentPicker({ onAttach }) {
  return (
    <div style={{ marginTop: 8 }}>
      <label className="small" htmlFor="attachment-file">Attach photo or video</label>
      <input
        id="attachment-file"
        type="file"
        accept="image/*,video/*"
        onChange={e => {
          const file = e.target.files[0];
          if (!file) return;

          const url = URL.createObjectURL(file);
          onAttach?.({ type: file.type, url });
        }}
      />
    </div>
  );
}
