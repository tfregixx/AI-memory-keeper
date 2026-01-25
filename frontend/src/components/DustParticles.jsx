import { useEffect } from "react";

export default function DustParticles() {
  useEffect(() => {
    const count = 22;
    for (let i = 0; i < count; i++) {
      const d = document.createElement("div");
      d.className = "dust";
      d.style.left = Math.random() * 100 + "vw";
      d.style.top = Math.random() * 100 + "vh";
      d.style.animationDelay = Math.random() * 10 + "s";
      document.body.appendChild(d);
    }
  }, []);

  return null;
}
