import { memo, useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { resolveBackground } from "../utils/backgrounds";

/* ─── CSS keyframe injection (once per app load) ───────────────── */
let injected = false;
function injectKeyframes() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const style = document.createElement("style");
  style.textContent = `
    @keyframes bgParticleFloat {
      0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.25; }
      33%  { transform: translateY(-18px) rotate(60deg);  opacity: 0.55; }
      66%  { transform: translateY(-8px)  rotate(120deg); opacity: 0.35; }
    }
    @keyframes bgGlowPulse {
      0%, 100% { opacity: 0.04; transform: scale(1); }
      50%       { opacity: 0.10; transform: scale(1.08); }
    }
    @keyframes bgFadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes bgSlideIn {
      from { opacity: 0; transform: scale(1.04); }
      to   { opacity: 1; transform: scale(1); }
    }
  `;
  document.head.appendChild(style);
}

/* ─── Particle dots ───────────────────────────────────────────── */
const PARTICLE_POSITIONS = Array.from({ length: 14 }, (_, i) => ({
  left:     `${4 + (i * 7.1) % 93}%`,
  top:      `${8 + (i * 13.3) % 84}%`,
  size:     2 + (i % 4),               // 2–5 px
  delay:    (i * 0.45).toFixed(2),
  duration: (3.5 + (i % 5) * 0.7).toFixed(1),
  opacity:  0.18 + (i % 4) * 0.07,
}));

const Particles = memo(({ color }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
    {PARTICLE_POSITIONS.map((p, i) => (
      <div
        key={i}
        className="absolute rounded-full"
        style={{
          left: p.left, top: p.top,
          width:  p.size, height: p.size,
          background: color,
          animation: `bgParticleFloat ${p.duration}s ${p.delay}s ease-in-out infinite`,
        }}
      />
    ))}
  </div>
));

/* ─── Glow orbs ───────────────────────────────────────────────── */
const GlowOrbs = memo(({ accent }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
    {[
      { left: "8%",  top: "12%", w: 300, delay: "0s",   dur: "7s"  },
      { left: "75%", top: "65%", w: 250, delay: "2.5s", dur: "9s"  },
      { left: "45%", top: "80%", w: 200, delay: "1.2s", dur: "11s" },
    ].map((orb, i) => (
      <div
        key={i}
        className="absolute rounded-full pointer-events-none"
        style={{
          left: orb.left, top: orb.top,
          width: orb.w, height: orb.w,
          background: `radial-gradient(circle, ${accent}22 0%, transparent 70%)`,
          animation: `bgGlowPulse ${orb.dur} ${orb.delay} ease-in-out infinite`,
          transform: "translate(-50%, -50%)",
        }}
      />
    ))}
  </div>
));

/* ─── Main PageBackground component ──────────────────────────── */
function PageBackground({ scope = "admin" }) {
  injectKeyframes();

  const { pathname } = useLocation();
  const [ready, setReady] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [currentImg, setCurrentImg] = useState("");

  const config = useMemo(
    () => resolveBackground(pathname, scope),
    [pathname, scope]
  );

  // Preload image before showing (prevents flash of wrong image)
  useEffect(() => {
    setReady(false);
    const img = new Image();
    img.src = config.img;
    img.onload  = () => { setCurrentImg(config.img); setImgLoaded(true); setReady(true); };
    img.onerror = () => {                              setImgLoaded(false); setReady(true); };
    return () => { img.onload = null; img.onerror = null; };
  }, [config.img]);

  const particleColor = `${config.accent}55`;

  return (
    <div
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {/* ── Background image layer ─────────────────────────────── */}
      {ready && imgLoaded && (
        <div
          style={{
            position: "absolute", inset: 0,
            backgroundImage: `url(${currentImg})`,
            backgroundSize: "cover",
            backgroundPosition: "center center",
            backgroundRepeat: "no-repeat",
            // Admin: moderate brightness (dark-theme cards need darker bg)
            // User:  higher brightness (pages are content-heavy, need vibrancy)
            filter: scope === "admin"
              ? "brightness(1.08) contrast(1.05) saturate(1.05)"
              : "brightness(1.15) contrast(1.05) saturate(1.1)",
            transform: "scale(1.02)",
            animation: "bgSlideIn 0.8s ease forwards",
          }}
        />
      )}

      {/* ── Fallback gradient when image not loaded ─────────────── */}
      {!imgLoaded && (
        <div style={{
          position: "absolute", inset: 0,
          background: `radial-gradient(ellipse 80% 60% at 20% 30%, ${config.accent}35 0%, transparent 55%),
                       radial-gradient(ellipse 60% 40% at 80% 70%, ${config.accent}25 0%, transparent 50%),
                       linear-gradient(135deg, #0c1a2e 0%, #0a1628 100%)`,
        }} />
      )}

      {/* ── Dark overlay (readability) ───────────────────────────── */}
      <div style={{ position: "absolute", inset: 0, background: config.overlay }} />

      {/* ── Brand gradient tint (very subtle, bottom edge only) ── */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(180deg,
          transparent 60%,
          ${config.accent}08 85%,
          ${config.accent}12 100%)`,
      }} />

      {/* ── Top-left glow strip ───────────────────────────────────── */}
      <div style={{
        position: "absolute",
        top: 0, left: 0, right: 0, height: "1px",
        background: `linear-gradient(90deg, transparent 0%, ${config.accent}40 50%, transparent 100%)`,
      }} />

      {/* ── Glow orbs ────────────────────────────────────────────── */}
      <GlowOrbs accent={config.accent} />

      {/* ── Floating particles ───────────────────────────────────── */}
      <Particles color={particleColor} />

      {/* ── Very light vignette (just enough depth, not dark) ─────── */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse 130% 110% at 50% 50%, transparent 55%, rgba(2,8,23,0.18) 100%)",
      }} />
    </div>
  );
}

export default memo(PageBackground);
