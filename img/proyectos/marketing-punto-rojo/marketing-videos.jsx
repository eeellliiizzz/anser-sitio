/* El Punto Rojo (marca ficticia) · departamento de marketing con agentes. Piezas comunes en ../agentes-comun/piezas.jsx
   Las cifras son de ejemplo. */
const { C, SANS, MONO, MOTION, lerp, rise, typed, titleOpacity, track, Ripple, Check, Camera, Caption, TitleCard, Panel, PanelHead, Chip, Toast, Button, Stage, makeVideo, useComposition, clamp } = window.AG;

const FOOT = ['LOS AGENTES REDACTAN', 'LAS REGLAS REVISAN', 'UNA PERSONA APRUEBA'];

function Cross({ size = 22 }) {
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: C.stopBg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15" stroke={C.stopInk} strokeWidth="2.8" fill="none" strokeLinecap="round" /></svg>
    </span>
  );
}

// Pieza que aparece y desaparece con el tiempo
const fade = (T, from, to, d = 0.4) => clamp(MOTION.enter(T, from, d) * (1 - MOTION.enter(T, to - d, d)), 0, 1);

/* ---------------- VIDEO 1 · LA SEMANA DE CONTENIDO ---------------- */
const COLS = ['Idea', 'Borrador', 'Revisado', 'Control', 'Aprobación', 'Programado'];
const COL_W = 233, CARD_H = 96, ROW_H = 108;
const SUB = ['Del plan semanal', 'Agente redactor', 'Agente revisor', 'Control automático', 'Espera aprobación'];

function Tarjeta({ T, row, col, kind, title, when, state }) {
  const ci = Math.round(col);
  const st = state || {};
  const border = st.stop ? C.stopInk : st.flag ? C.warnInk : ci === 5 ? C.ink : C.line;
  const bg = st.stop ? C.stopBg : st.flag ? C.warnBg : ci === 5 ? C.ink : C.white;
  const ink = ci === 5 && !st.stop ? C.white : C.ink;
  return (
    <div style={{ position: 'absolute', left: 20 + col * COL_W + 8, top: row * ROW_H, width: COL_W - 16, height: CARD_H, borderRadius: 12, border: `1.5px solid ${border}`, background: bg, padding: '11px 14px', boxSizing: 'border-box', boxShadow: Math.abs(col - ci) > 0.02 ? '0 14px 30px -12px rgba(15,23,42,0.35)' : 'none' }}>
      <div style={{ font: `500 11px ${MONO}`, letterSpacing: '0.06em', color: ci === 5 ? C.brandMid : C.ink3 }}>{kind}</div>
      <div style={{ font: `500 16px/1.25 ${SANS}`, color: ink, marginTop: 4 }}>{title}</div>
      <div style={{ font: `400 12.5px ${SANS}`, color: st.stop ? C.stopInk : st.flag ? C.warnInk : ci === 5 ? C.brandMid : C.ink3, marginTop: 6, whiteSpace: 'nowrap' }}>
        {st.label || (ci === 5 ? `Programado · ${when}` : SUB[ci])}
      </div>
    </div>
  );
}

function Tablero({ T, c }) {
  const B = c.Borradores, R = c.Revision, K = c.Control, A = c.Aprobacion;
  const tap = A + 1.5;
  const cards = [
    { kind: 'POST', title: 'Cartel del sábado', when: 'JUE 19:00', col: track(T, [[0, 0], [B + 0.3, 1], [R + 0.2, 2], [K + 0.1, 3], [K + 1.3, 4], [tap + 0.2, 5]]) },
    {
      kind: 'REEL', title: 'La nave antes de abrir', when: 'VIE 18:00', col: track(T, [[0, 0], [B + 0.8, 1], [R + 1.5, 2], [K + 0.25, 3], [K + 1.45, 4], [tap + 0.35, 5]]),
      state: T >= R + 0.3 && T < R + 1.5 ? { flag: true, label: 'Revisor: falta la hora' } : null,
    },
    {
      kind: 'STORY', title: 'Entradas anticipadas', when: 'SÁB 12:00', col: track(T, [[0, 0], [B + 1.3, 1], [R + 0.6, 2], [K + 0.4, 3], [K + 1.9, 1], [A + 0.1, 3], [A + 0.8, 4], [tap + 0.5, 5]]),
      state: T >= K + 1.0 && T < A + 0.1 ? { stop: true, label: T < K + 1.9 ? 'Bloqueada por una regla' : 'Devuelta · reescribiendo' } : null,
    },
  ];
  return (
    <Panel left={80} top={70} width={1440} height={480}>
      <PanelHead brandDot kicker="EL PUNTO ROJO · CONTENIDO" title="Semana del lunes 24" right={`${cards.filter(x => Math.round(x.col) === 5).length} / 3 PROGRAMADAS`} />
      <div style={{ display: 'flex', padding: '0 20px' }}>
        {COLS.map((n, i) => (
          <div key={n} style={{ width: COL_W, padding: '12px 8px 10px', font: `500 12px ${MONO}`, letterSpacing: '0.06em', color: C.ink3, borderLeft: i ? `1px dashed ${C.line}` : 'none' }}>{String(i + 1).padStart(2, '0')} · {n.toUpperCase()}</div>
        ))}
      </div>
      <div style={{ position: 'relative', height: 330, marginTop: 4 }}>
        {COLS.map((n, i) => i > 0 && <div key={n} style={{ position: 'absolute', left: 20 + i * COL_W, top: -50, bottom: 0, borderLeft: `1px dashed ${C.line}` }} />)}
        {cards.map((cd, i) => <Tarjeta key={cd.title} T={T} row={i} {...cd} />)}
      </div>
    </Panel>
  );
}

const BORRADOR = 'Entradas anticipadas para este sábado. La mejor fiesta de Madrid, en la nave.';
const PROHIBIDA = 'La mejor fiesta de Madrid';
const REESCRITO = 'Entradas anticipadas para este sábado, en la nave. Abrimos a las 23:30.';

function Actividad({ T, c }) {
  const B = c.Borradores, R = c.Revision, K = c.Control, A = c.Aprobacion;
  const block = K + 1.0;
  const rules = [['Fecha y hora en el texto', true], ['Formato 1080 × 1920', true], ['Sin promesas que no se puedan demostrar', false]];
  const head = (k, t) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ font: `500 13px ${MONO}`, letterSpacing: '0.08em', color: C.ink3 }}>{k}</div>
      <div style={{ font: `500 12px ${MONO}`, color: C.ink3 }}>{t}</div>
    </div>
  );
  const draftShown = T < K ? typed(BORRADOR, (T - (B + 0.4)) / 2.0) : BORRADOR;
  const i0 = BORRADOR.indexOf(PROHIBIDA);
  const hl = MOTION.enter(T, block, 0.4);
  return (
    <Panel left={80} top={580} width={880} height={290}>
      {/* Redactor */}
      <div style={{ position: 'absolute', inset: 0, padding: '22px 26px', opacity: fade(T, B + 0.1, R + 0.1) }}>
        {head('AGENTE REDACTOR · ESCRIBIENDO', 'STORY · ENTRADAS ANTICIPADAS')}
        <div style={{ marginTop: 18, font: `400 26px/1.4 ${SANS}`, letterSpacing: '-0.01em', color: C.ink, minHeight: 74 }}>{typed(BORRADOR, (T - (B + 0.4)) / 2.0)}<span style={{ opacity: Math.sin(T * 8) > 0 ? 1 : 0, color: C.brand }}>|</span></div>
        <div style={{ marginTop: 14, font: `400 14px ${SANS}`, color: C.ink3 }}>Tres piezas a partir del plan de la semana y del tono de la marca.</div>
      </div>
      {/* Revisor */}
      <div style={{ position: 'absolute', inset: 0, padding: '22px 26px', opacity: fade(T, R + 0.1, K + 0.05) }}>
        {head('AGENTE REVISOR', 'REEL · LA NAVE ANTES DE ABRIR')}
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, font: `400 20px ${SANS}`, color: C.warnInk, ...rise(MOTION.enter(T, R + 0.3, 0.4), 8) }}>
            <Chip kind="warn">Marcada</Chip>El texto no dice a qué hora se abre.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, font: `400 20px ${SANS}`, color: C.ink, ...rise(MOTION.enter(T, R + 1.2, 0.4), 8) }}>
            <Check />Corregida por el redactor: «Abrimos a las 23:30».
          </div>
        </div>
      </div>
      {/* Control automático */}
      <div style={{ position: 'absolute', inset: 0, padding: '22px 26px', opacity: fade(T, K + 0.05, A + 0.3) }}>
        {head('CONTROL AUTOMÁTICO · REGLAS ESCRITAS, NO IA', 'STORY · ENTRADAS ANTICIPADAS')}
        <div style={{ marginTop: 14, font: `400 22px/1.4 ${SANS}`, color: C.ink }}>
          {draftShown.slice(0, i0)}
          <span style={{ background: `color-mix(in oklch, ${C.stopBg} ${hl * 100}%, transparent)`, color: hl > 0.5 ? C.stopInk : C.ink, textDecoration: hl > 0.5 ? 'line-through' : 'none', borderRadius: 4, padding: '0 2px' }}>{PROHIBIDA}</span>
          {draftShown.slice(i0 + PROHIBIDA.length)}
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 22 }}>
          {rules.map(([r, ok], i) => {
            const p = MOTION.enter(T, K + 0.3 + i * 0.25, 0.35);
            return (
              <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 8, font: `400 15px ${SANS}`, color: ok ? C.ink2 : C.stopInk, ...rise(p, 6) }}>
                {ok ? <Check size={20} /> : <Cross size={20} />}{r}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 16, font: `500 15px ${SANS}`, color: C.stopInk, ...rise(MOTION.enter(T, block + 0.4, 0.4), 6) }}>
          Devuelta al redactor: «la mejor fiesta de Madrid» es una promesa que no se puede demostrar.
        </div>
      </div>
      {/* Reescrita */}
      <div style={{ position: 'absolute', inset: 0, padding: '22px 26px', opacity: fade(T, A + 0.3, 99) }}>
        {head('CONTROL AUTOMÁTICO · SEGUNDA PASADA', 'STORY · ENTRADAS ANTICIPADAS')}
        <div style={{ marginTop: 18, font: `400 26px/1.4 ${SANS}`, letterSpacing: '-0.01em', color: C.ink }}>{REESCRITO}</div>
        <div style={{ marginTop: 18, display: 'flex', gap: 22 }}>
          {rules.map(([r]) => <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 8, font: `400 15px ${SANS}`, color: C.ink2 }}><Check size={20} />{r}</div>)}
        </div>
      </div>
    </Panel>
  );
}

function Aprobacion({ T, c }) {
  const K = c.Control, A = c.Aprobacion, tap = A + 1.5;
  const items = [['Cartel del sábado', 'Post · jueves 19:00', K + 1.3], ['La nave antes de abrir', 'Reel · viernes 18:00', K + 1.45], ['Entradas anticipadas', 'Story · sábado 12:00', A + 0.8]];
  const ready = items.filter(i => T >= i[2] + 0.3).length;
  return (
    <Panel left={1000} top={580} width={520} height={290}>
      <div style={{ padding: '22px 26px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', font: `500 13px ${MONO}`, letterSpacing: '0.08em', color: C.ink3 }}>
          <span>APROBACIÓN</span><span>{ready} / 3 LISTAS</span>
        </div>
        <div style={{ marginTop: 8 }}>
          {items.map(([t, d, at], i) => {
            const on = T >= at + 0.3, done = T >= tap + 0.2;
            return (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderTop: i ? `1px solid ${C.line}` : 'none', opacity: on ? 1 : 0.35 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ font: `500 15px ${SANS}`, color: C.ink }}>{t}</div>
                  <div style={{ font: `400 12.5px ${SANS}`, color: C.ink3 }}>{d}</div>
                </div>
                {done ? <Chip kind="ok" p={MOTION.pop(T, tap + 0.2 + i * 0.12, 0.4)}>Programado</Chip> : on ? <Chip kind="info">Lista</Chip> : <Chip kind="mute">En curso</Chip>}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 26, right: 26, bottom: 18 }}>
        <Button T={T} tap={tap} height={46} done={<><Check size={20} bg={C.white} ink={C.ink} />Aprobado por: Marketing</>}>Aprobar y programar</Button>
      </div>
    </Panel>
  );
}

function SemanaPiece() {
  const { T, CUES: c, authoredTotal } = useComposition();
  const end = authoredTotal || (c.Cierre + 2);
  const k = MOTION.draw(T, c.Control - 0.2, 0.9), a = MOTION.draw(T, c.Aprobacion + 0.2, 0.9), o = MOTION.draw(T, c.Cierre - 0.5, 0.9);
  let s = lerp(1, 1.14, k), cx = lerp(800, 660, k), cy = lerp(500, 590, k);
  s = lerp(s, 1.04, a); cx = lerp(cx, 840, a); cy = lerp(cy, 530, a);
  s = lerp(s, 1, o); cx = lerp(cx, 800, o); cy = lerp(cy, 500, o);
  return (
    <Stage>
      <Camera s={s} cx={cx} cy={cy}>
        <Tablero T={T} c={c} />
        <Actividad T={T} c={c} />
        <Aprobacion T={T} c={c} />
      </Camera>
      <Caption T={T} items={[
        { at: c.Borradores + 0.3, until: c.Control, text: 'Los agentes redactan y se revisan entre ellos' },
        { at: c.Control + 0.3, until: c.Aprobacion + 0.6, text: 'Un control automático para lo que la marca no puede decir' },
        { at: c.Aprobacion + 0.8, until: end - 1.2, text: 'Nada se programa sin que una persona lo apruebe' },
      ]} />
      <TitleCard op={titleOpacity(T, end)} kicker="EL PUNTO ROJO · 01 / CONTENIDO" title="La semana de contenido" sub="Los agentes redactan, las reglas revisan y una persona aprueba antes de programar." foot={FOOT} />
    </Stage>
  );
}

/* ---------------- VIDEO 2 · EL INFORME DEL LUNES ---------------- */
// Cifras de ejemplo. Clics a entradas por día: suman 640.
const METRICAS = [['Alcance', '18.400', '+12 %'], ['Visitas al perfil', '2.130', '+4 %'], ['Clics a entradas', '640', '+18 %'], ['Mensajes recibidos', '96', '−3 %']];
const DIAS = [['L', 40], ['M', 35], ['X', 52], ['J', 120], ['V', 180], ['S', 160], ['D', 53]];
const RESUMEN = ['El reel del montaje tuvo el mayor alcance de la semana.', 'Los clics a entradas se concentran de jueves a sábado.', 'Las stories con cuenta atrás llevaron más clics que los carteles fijos.'];
const PROPUESTAS = ['Adelantar el cartel del sábado al jueves, 19:00', 'Reel con la prueba de sonido del viernes', 'Cuenta atrás en stories el viernes y el sábado'];
const ELEGIDA = 1;

function Metricas({ T, c }) {
  const scan = clamp((T - (c.Datos + 0.3)) / 1.8, 0, 1);
  const reading = T >= c.Datos + 0.3 && T < c.Resumen + 0.2;
  const rowH = 54;
  return (
    <Panel left={80} top={80} width={600} height={510}>
      <PanelHead brandDot kicker="MÉTRICAS · SEMANA PASADA" title="Redes y venta de entradas" right="DATOS DE EJEMPLO" />
      <div style={{ position: 'relative', padding: '6px 26px 0' }}>
        {reading && <div style={{ position: 'absolute', left: 14, right: 14, top: 6 + scan * (METRICAS.length - 1) * rowH, height: rowH, borderRadius: 10, background: C.brandSub, border: `1px solid ${C.brandMid}` }} />}
        {METRICAS.map(([k, v, d], i) => (
          <div key={k} style={{ position: 'relative', display: 'flex', alignItems: 'center', height: rowH, borderTop: i ? `1px solid ${C.line}` : 'none' }}>
            <div style={{ flex: 1, font: `400 16px ${SANS}`, color: C.ink2 }}>{k}</div>
            <div style={{ font: `500 22px ${SANS}`, letterSpacing: '-0.02em', color: C.ink, width: 110, textAlign: 'right' }}>{v}</div>
            <div style={{ font: `500 13px ${MONO}`, color: d.startsWith('+') ? C.brand : C.ink3, width: 80, textAlign: 'right' }}>{d}</div>
          </div>
        ))}
      </div>
      <div style={{ margin: '14px 26px 0', paddingTop: 12, borderTop: `1px solid ${C.line}` }}>
        <div style={{ font: `500 12px ${MONO}`, letterSpacing: '0.06em', color: C.ink3 }}>CLICS A ENTRADAS POR DÍA</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: 92, marginTop: 10 }}>
          {DIAS.map(([d, v], i) => {
            const hi = T >= c.Resumen + 0.9 && i >= 3 && i <= 5;
            return (
              <div key={d} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{ width: '100%', height: (v / 180) * 70, borderRadius: 6, background: hi ? C.brand : C.brandMid }} />
                <div style={{ font: `500 12px ${MONO}`, color: C.ink3 }}>{d}</div>
              </div>
            );
          })}
        </div>
      </div>
      {reading && <div style={{ position: 'absolute', right: 26, bottom: 16, font: `500 12px ${MONO}`, letterSpacing: '0.06em', color: C.brand }}>AGENTE LEYENDO…</div>}
    </Panel>
  );
}

function TableroSiguiente({ T, land }) {
  const p = MOTION.pop(T, land, 0.5);
  const items = [['POST', 'Cartel del jueves'], ['STORY', 'Cuenta atrás de entradas']];
  const mini = (k, t, extra) => (
    <div key={t} style={{ flex: 1, borderRadius: 12, border: `1.5px solid ${extra ? C.brand : C.line}`, background: extra ? C.brandSub : C.white, padding: '10px 12px', ...(extra ? { opacity: clamp(p, 0, 1), transform: `scale(${0.85 + 0.15 * p})` } : {}) }}>
      <div style={{ font: `500 11px ${MONO}`, letterSpacing: '0.06em', color: extra ? C.brand : C.ink3 }}>{k}{extra ? ' · NUEVA' : ''}</div>
      <div style={{ font: `500 15px/1.25 ${SANS}`, color: C.ink, marginTop: 4 }}>{t}</div>
    </div>
  );
  return (
    <Panel left={80} top={620} width={600} height={250}>
      <div style={{ padding: '20px 24px 0', display: 'flex', justifyContent: 'space-between', font: `500 13px ${MONO}`, letterSpacing: '0.08em', color: C.ink3 }}>
        <span>TABLERO · SEMANA QUE VIENE</span><span>{T >= land ? 3 : 2} IDEAS</span>
      </div>
      <div style={{ display: 'flex', gap: 10, padding: '14px 24px 0' }}>
        {items.map(([k, t]) => mini(k, t))}
        {T >= land ? mini('REEL', 'Prueba de sonido del viernes', true) : <div style={{ flex: 1, borderRadius: 12, border: `1.5px dashed ${C.line}` }} />}
      </div>
      <div style={{ padding: '14px 24px 0', font: `400 14px ${SANS}`, color: C.ink3, opacity: MOTION.enter(T, land + 0.3, 0.4) }}>La idea aprobada pasa al agente redactor el lunes.</div>
    </Panel>
  );
}

function Informe({ T, c, tap }) {
  const lineAt = i => c.Resumen + 0.2 + i * 0.9;
  return (
    <Panel left={720} top={80} width={800} height={790}>
      <PanelHead kicker="INFORME DEL LUNES · BORRADOR DEL AGENTE" title="La semana pasada, en tres líneas" />
      <div style={{ padding: '16px 26px 0', display: 'flex', flexDirection: 'column', gap: 12, minHeight: 170 }}>
        {RESUMEN.map((l, i) => T >= lineAt(i) && (
          <div key={i} style={{ display: 'flex', gap: 16, font: `400 20px/1.4 ${SANS}`, color: C.ink }}>
            <span style={{ font: `500 14px/1.9 ${MONO}`, color: C.ink3 }}>{String(i + 1).padStart(2, '0')}</span>
            <span>{typed(l, (T - lineAt(i)) / 0.75)}</span>
          </div>
        ))}
      </div>
      <div style={{ margin: '10px 26px 0', paddingTop: 16, borderTop: `1px solid ${C.line}`, font: `500 13px ${MONO}`, letterSpacing: '0.08em', color: C.ink3, opacity: MOTION.enter(T, c.Propuestas, 0.4) }}>TRES PROPUESTAS · ELIGE</div>
      <div style={{ padding: '10px 26px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {PROPUESTAS.map((t, i) => {
          const p = MOTION.enter(T, c.Propuestas + 0.15 + i * 0.15, 0.4), chosen = i === ELEGIDA && T >= tap + 0.1;
          return (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 14, border: `1.5px solid ${chosen ? C.brand : C.line}`, background: chosen ? C.brandSub : C.paper, ...rise(p, 10) }}>
              <span style={{ font: `500 14px ${MONO}`, color: C.ink3 }}>{String.fromCharCode(65 + i)}</span>
              <span style={{ flex: 1, font: `500 17px/1.3 ${SANS}`, color: C.ink }}>{t}</span>
              {chosen ? <Chip kind="ok" p={MOTION.pop(T, tap + 0.1, 0.4)}>Aprobada · al tablero</Chip> : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ font: `500 14px ${SANS}`, color: C.ink2, border: `1px solid ${C.line}`, background: C.white, borderRadius: 10, padding: '8px 12px' }}>Descartar</span>
                  <span style={{ position: 'relative', font: `500 14px ${SANS}`, color: C.white, background: C.brand, borderRadius: 10, padding: '8px 14px' }}>Aprobar{i === ELEGIDA && <Ripple T={T} at={tap} x={36} y={17} />}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Toast T={T} at={tap + 1.0}>Propuesta B añadida al tablero de la semana que viene</Toast>
    </Panel>
  );
}

function InformePiece() {
  const { T, CUES: c, authoredTotal } = useComposition();
  const end = authoredTotal || (c.Cierre + 2);
  const tap = c.Propuestas + 2.0, land = c.Tablero + 0.5;
  const r = MOTION.draw(T, c.Resumen - 0.2, 1.0), o = MOTION.draw(T, c.Tablero - 0.4, 0.9);
  let s = lerp(1.2, 1.12, r), cx = lerp(560, 1060, r), cy = lerp(400, 470, r);
  s = lerp(s, 1, o); cx = lerp(cx, 800, o); cy = lerp(cy, 480, o);
  // La propuesta aprobada viaja del informe al tablero
  const fly = MOTION.draw(T, c.Tablero - 0.2, 0.7);
  const showFly = T >= c.Tablero - 0.2 && T < land;
  return (
    <Stage>
      <Camera s={s} cx={cx} cy={cy}>
        <Metricas T={T} c={c} />
        <TableroSiguiente T={T} land={land} />
        <Informe T={T} c={c} tap={tap} />
        {showFly && (
          <div style={{ position: 'absolute', left: lerp(760, 492, fly), top: lerp(470, 676, fly), width: lerp(700, 172, fly), height: lerp(54, 66, fly), borderRadius: 12, background: C.brandSub, border: `1.5px solid ${C.brand}`, boxShadow: '0 18px 36px -14px rgba(15,23,42,0.35)', padding: '10px 12px', overflow: 'hidden', font: `500 15px/1.25 ${SANS}`, color: C.ink }}>Prueba de sonido del viernes</div>
        )}
      </Camera>
      <Caption T={T} items={[
        { at: c.Datos + 0.3, until: c.Resumen, text: 'El agente lee los datos de la semana' },
        { at: c.Resumen + 0.2, until: c.Propuestas + 1.6, text: 'Resume en tres líneas y propone tres ideas' },
        { at: c.Propuestas + 1.8, until: end - 1.2, text: 'Una persona elige y lo aprobado entra en el tablero' },
      ]} />
      <TitleCard op={titleOpacity(T, end)} kicker="EL PUNTO ROJO · 02 / INFORME" title="El informe del lunes" sub="Un agente lee las cifras de la semana, las resume y propone. La decisión es de una persona." foot={FOOT} />
    </Stage>
  );
}

const VideoSemanaContenido = makeVideo(SemanaPiece);
const VideoInformeLunes = makeVideo(InformePiece);
Object.assign(window, { VideoSemanaContenido, VideoInformeLunes });
