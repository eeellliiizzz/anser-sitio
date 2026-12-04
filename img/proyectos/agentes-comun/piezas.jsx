/* Piezas comunes de los vídeos de demostración de agentes (Pilates Princess y El Punto Rojo).
   Mismo lenguaje visual que chat-clinicas/clinica-videos.jsx: paleta, móvil, burbujas, rótulos y
   tarjeta de título. Se carga después de ../chat-clinicas/animations-v3.jsx y antes del archivo de
   cada proyecto, que las recoge de window.AG. */
const { useComposition, Easing, clamp } = window;

const C = {
  bg: 'oklch(96.8% 0.007 247.896)', paper: 'oklch(98.4% 0.003 247.858)', white: '#FFFFFF', ink: 'oklch(20.8% 0.042 265.755)', ink2: 'oklch(44.6% 0.043 257.281)', ink3: 'oklch(55.4% 0.046 257.417)',
  line: 'oklch(92.9% 0.013 255.508)', slot: 'oklch(95.4% 0.01 250)',
  brand: 'oklch(50% 0.134 242.749)', brandSub: 'oklch(97.7% 0.013 236.62)', brandMid: 'oklch(88.2% 0.059 254.128)',
  okBg: 'oklch(95.1% 0.026 236.824)', okInk: 'oklch(50% 0.134 242.749)',
  warnBg: 'oklch(98.7% 0.022 95.277)', warnInk: 'oklch(47.3% 0.137 46.201)',
  stopBg: 'oklch(97.1% 0.013 17.38)', stopInk: 'oklch(50.5% 0.213 27.518)', stopMid: 'oklch(88.5% 0.062 18.334)',
  // Punto rojo: marca de El Punto Rojo dentro de sus pantallas. Solo como marca, nunca como acento.
  dot: 'oklch(57.7% 0.245 27.325)',
};
const SANS = "'Geist', system-ui, sans-serif";
const MONO = "'Geist Mono', ui-monospace, monospace";

const MOTION = {
  enter: (T, s, d = 0.5) => Easing.easeOutCubic(clamp((T - s) / d, 0, 1)),
  draw: (T, s, d = 1) => Easing.easeInOutCubic(clamp((T - s) / d, 0, 1)),
  pop: (T, s, d = 0.45) => Easing.easeOutBack(clamp((T - s) / d, 0, 1)),
};
const lerp = (a, b, p) => a + (b - a) * p;
const rise = (p, d = 14) => ({ opacity: clamp(p, 0, 1), transform: `translateY(${(1 - p) * d}px)` });
const typed = (s, p) => s.slice(0, Math.round(s.length * clamp(p, 0, 1)));
// Opacidad de la tarjeta de título: se va al empezar y vuelve al final del bucle.
const titleOpacity = (T, end) => clamp(1 - MOTION.enter(T, 1.3, 0.6) + MOTION.enter(T, end - 1.1, 0.7), 0, 1);

// Valor que salta entre posiciones con transición suave: steps = [[segundo, valor], ...]
function track(T, steps, d = 0.7) {
  let v = steps[0][1];
  for (let i = 1; i < steps.length; i++) {
    const [at, to] = steps[i];
    v = lerp(v, to, MOTION.draw(T, at, d));
  }
  return v;
}

function Grow({ p, children, gap = 10 }) {
  return (
    <div style={{ maxHeight: clamp(p, 0, 1) * 360, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ ...rise(p), paddingTop: gap }}>{children}</div>
    </div>
  );
}

function Bubble({ me, children, width, label }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: me ? 'flex-end' : 'flex-start' }}>
      {label && <div style={{ font: `500 11px ${MONO}`, letterSpacing: '0.06em', color: C.brand, margin: '0 0 4px 6px' }}>{label}</div>}
      <div style={{
        maxWidth: '84%', width, padding: '11px 14px', borderRadius: 18,
        borderBottomRightRadius: me ? 6 : 18, borderBottomLeftRadius: me ? 18 : 6,
        background: me ? C.ink : C.white, color: me ? C.white : C.ink,
        border: me ? 'none' : `1px solid ${label ? C.brandMid : C.line}`, font: `400 16px/1.4 ${SANS}`, textWrap: 'pretty',
      }}>{children}</div>
    </div>
  );
}

function Typing({ T }) {
  return (
    <div style={{ display: 'flex' }}>
      <div style={{ display: 'flex', gap: 5, padding: '14px 16px', borderRadius: 18, borderBottomLeftRadius: 6, background: C.white, border: `1px solid ${C.line}` }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ width: 7, height: 7, borderRadius: 4, background: C.ink3, opacity: 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(T * 9 - i * 1.1)) }} />
        ))}
      </div>
    </div>
  );
}

// Aviso del sistema dentro del chat (centrado, sin burbuja)
function SystemLine({ children }) {
  return <div style={{ alignSelf: 'center', textAlign: 'center', font: `500 11px ${MONO}`, color: C.ink3, letterSpacing: '0.06em', padding: '4px 0' }}>{children}</div>;
}

function Ripple({ T, at, x, y }) {
  const p = MOTION.enter(T, at, 0.6);
  if (T < at || p >= 1) return null;
  return <div style={{ position: 'absolute', left: x - 28, top: y - 28, width: 56, height: 56, borderRadius: 28, background: C.ink, opacity: 0.22 * (1 - p), transform: `scale(${0.3 + p})`, pointerEvents: 'none' }} />;
}

function Check({ size = 22, bg = C.okBg, ink = C.okInk }) {
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" stroke={ink} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
}

function Phone({ children, input = '', placeholder = 'Escribe un mensaje', name, mark, status = 'Responde al momento', notice, left = 260, top = 80 }) {
  return (
    <div style={{ position: 'absolute', left, top, width: 380, height: 780, borderRadius: 56, background: C.ink, padding: 10, boxShadow: '0 30px 60px -20px rgba(15,23,42,0.35)' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 46, background: C.paper, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', font: `500 14px ${MONO}`, color: C.ink }}>
          <span>9:41</span><span style={{ width: 90, height: 24, borderRadius: 12, background: C.ink }}></span><span>5G</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px 14px', borderBottom: `1px solid ${C.line}` }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: C.ink, color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `600 15px ${SANS}`, letterSpacing: '0.02em' }}>{mark}</div>
          <div style={{ flex: 1 }}>
            <div style={{ font: `600 16px ${SANS}`, color: C.ink }}>{name}</div>
            <div style={{ font: `400 13px ${SANS}`, color: C.ink3 }}>{status}</div>
          </div>
          <div style={{ font: `500 11px ${MONO}`, letterSpacing: '0.06em', color: C.brand, background: C.brandSub, border: `1px solid ${C.brandMid}`, borderRadius: 999, padding: '4px 8px' }}>IA</div>
        </div>
        {notice && (
          <div style={{ textAlign: 'center', font: `400 12.5px/1.4 ${SANS}`, color: C.ink2, background: C.slot, padding: '7px 18px', borderBottom: `1px solid ${C.line}` }}>{notice}</div>
        )}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 14px 12px', overflow: 'hidden' }}>
          {children}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px 22px' }}>
          <div style={{ flex: 1, minHeight: 44, borderRadius: 22, background: C.white, border: `1px solid ${C.line}`, padding: '11px 16px', font: `400 15px/1.35 ${SANS}`, color: input ? C.ink : C.ink3 }}>{input || placeholder}</div>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: C.brand, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 20 20"><path d="M3 10h12M10 4l6 6-6 6" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function Camera({ s, cx, cy, children }) {
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1600, height: 1000, transformOrigin: '0 0', transform: `translate(${800 - cx * s}px, ${500 - cy * s}px) scale(${s})` }}>
      {children}
    </div>
  );
}

function Caption({ T, items }) {
  const it = items.find(i => T >= i.at && T < i.until);
  if (!it) return null;
  const p = MOTION.enter(T, it.at, 0.45) * (1 - MOTION.enter(T, it.until - 0.35, 0.35));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center', ...rise(p, 10) }}>
      <div style={{ font: `500 24px ${SANS}`, color: C.ink, background: C.paper, border: `1px solid ${C.line}`, borderRadius: 999, padding: '10px 24px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px -12px rgba(15,23,42,0.25)' }}>{it.text}</div>
    </div>
  );
}

function TitleCard({ op, kicker, title, sub, foot = [] }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: op, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 140px', gap: 22, pointerEvents: 'none' }}>
      <div style={{ font: `500 22px ${MONO}`, letterSpacing: '0.08em', color: C.ink3 }}>{kicker}</div>
      <div style={{ font: `400 112px/1.02 ${SANS}`, letterSpacing: '-0.035em', color: C.ink, transform: `translateY(${(1 - op) * 12}px)` }}>{title}</div>
      <div style={{ font: `400 30px/1.4 ${SANS}`, color: C.ink2, maxWidth: 1000 }}>{sub}</div>
      {foot.length > 0 && (
        <div style={{ marginTop: 26, paddingTop: 22, borderTop: `1px solid ${C.line}`, display: 'flex', gap: 40, font: `500 20px ${MONO}`, letterSpacing: '0.06em', color: C.ink2 }}>
          {foot.map(f => <span key={f}>{f}</span>)}
        </div>
      )}
    </div>
  );
}

const Panel = ({ left, top, width, height, children, style }) => (
  <div style={{ position: 'absolute', left, top, width, height, background: C.white, borderRadius: 20, border: `1px solid ${C.line}`, boxShadow: '0 20px 50px -28px rgba(15,23,42,0.3)', overflow: 'hidden', ...style }}>{children}</div>
);

// Cabecera de panel: rótulo en mono y título
function PanelHead({ kicker, title, right, brandDot }) {
  return (
    <div style={{ padding: '22px 26px 16px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, borderBottom: `1px solid ${C.line}` }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, font: `500 13px ${MONO}`, letterSpacing: '0.08em', color: C.ink3 }}>
          {brandDot && <span style={{ width: 10, height: 10, borderRadius: 5, background: C.dot }}></span>}
          {kicker}
        </div>
        <div style={{ font: `500 26px ${SANS}`, letterSpacing: '-0.02em', color: C.ink, marginTop: 4 }}>{title}</div>
      </div>
      {right && <div style={{ font: `500 13px ${MONO}`, color: C.ink2, whiteSpace: 'nowrap' }}>{right}</div>}
    </div>
  );
}

function Chip({ kind = 'info', children, p = 1 }) {
  const k = { warn: [C.warnBg, C.warnInk], info: [C.brandSub, C.brand], ok: [C.ink, C.white], stop: [C.stopBg, C.stopInk], mute: [C.slot, C.ink2] }[kind];
  return <span style={{ font: `500 13px ${SANS}`, borderRadius: 999, padding: '5px 11px', background: k[0], color: k[1], whiteSpace: 'nowrap', display: 'inline-block', transform: `scale(${0.9 + 0.1 * p})` }}>{children}</span>;
}

// Aviso oscuro al pie de un panel
function Toast({ T, at, children, tag }) {
  if (T < at) return null;
  const p = MOTION.enter(T, at, 0.5);
  return (
    <div style={{ position: 'absolute', left: 24, right: 24, bottom: 20, ...rise(p, 16), display: 'flex', alignItems: 'center', gap: 12, background: C.ink, color: C.white, borderRadius: 14, padding: '14px 18px', font: `400 15px/1.35 ${SANS}` }}>
      <span style={{ flex: 1 }}>{children}</span>
      {tag && <span style={{ font: `500 12px ${MONO}`, color: C.brandMid, whiteSpace: 'nowrap' }}>{tag}</span>}
    </div>
  );
}

// Botón principal con toque
function Button({ T, tap, children, done, width = '100%', height = 50 }) {
  const on = T >= tap + 0.1;
  return (
    <div style={{ position: 'relative', width, height, borderRadius: 12, background: on ? C.ink : C.brand, color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, font: `500 17px ${SANS}`, transform: `scale(${T >= tap && T < tap + 0.25 ? 0.97 : 1})` }}>
      {on && done ? done : children}
      <div style={{ position: 'absolute', left: '50%', top: 0 }}><Ripple T={T} at={tap} x={0} y={height / 2} /></div>
    </div>
  );
}

function Stage({ children }) {
  return <div style={{ position: 'absolute', inset: 0, background: C.bg, fontFamily: SANS }}>{children}</div>;
}

function makeVideo(Piece) {
  const { CompositionStage } = window;
  return function Video() {
    return <CompositionStage width={1600} height={1000} bg={C.bg} scenes={window.OM_SCENES} playback={window.OM_PLAYBACK}><Piece /></CompositionStage>;
  };
}

window.AG = { C, SANS, MONO, MOTION, lerp, rise, typed, titleOpacity, track, Grow, Bubble, Typing, SystemLine, Ripple, Check, Phone, Camera, Caption, TitleCard, Panel, PanelHead, Chip, Toast, Button, Stage, makeVideo, useComposition, clamp };
