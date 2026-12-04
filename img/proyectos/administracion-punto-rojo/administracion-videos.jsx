/* El Punto Rojo (marca ficticia) · administración y pagos con un agente. Piezas comunes en ../agentes-comun/piezas.jsx
   Proveedores e importes inventados y genéricos. */
const { C, SANS, MONO, MOTION, lerp, rise, typed, titleOpacity, Check, Camera, Caption, TitleCard, Panel, PanelHead, Chip, Toast, Button, Stage, makeVideo, useComposition, clamp } = window.AG;

const FOOT = ['SOLO BORRADORES', 'PAGOS CON APROBACIÓN', 'REGISTRO DE CADA PASO'];

/* ---------------- VIDEO 1 · FACTURAS DE PROVEEDORES ---------------- */
// [proveedor, concepto, número, fecha, base, IVA, total]
const FACTURAS = [
  ['Distribuciones Norte', 'Bebidas', 'F-2611', '18 nov', '1.240,00', '260,40', '1.500,40'],
  ['Sonido Centro', 'Alquiler de equipo de sonido', 'SC-0457', '19 nov', '680,00', '142,80', '822,80'],
  ['Limpiezas del Sur', 'Limpieza tras evento', 'LS-118', '20 nov', '395,00', '82,95', '477,95'],
  ['Distribuciones Norte', 'Bebidas', 'F-2588', '31 oct', '930,00', '195,30', '1.125,30'],
];
const DUP = 3;

function Bandeja({ T, arrive, read }) {
  return (
    <Panel left={80} top={130} width={470} height={720}>
      <PanelHead brandDot kicker="CORREO · FACTURAS" title="Bandeja de proveedores" right={`${FACTURAS.filter((_, i) => T >= arrive(i)).length} FACTURAS`} />
      <div style={{ padding: '4px 22px 0' }}>
        {FACTURAS.map(([who, what, n], i) => {
          if (T < arrive(i)) return null;
          const p = MOTION.enter(T, arrive(i), 0.45);
          const st = T >= read(i) + 0.9 ? (i === DUP ? ['stop', 'Duplicada'] : ['info', 'Leída']) : T >= read(i) ? ['warn', 'Leyendo…'] : ['mute', 'Nueva'];
          return (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0', borderTop: i ? `1px solid ${C.line}` : 'none', ...rise(p, -12) }}>
              <div style={{ width: 36, height: 44, borderRadius: 6, border: `1.5px solid ${C.line}`, background: C.paper, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 4, font: `600 9px ${MONO}`, color: C.ink3, flexShrink: 0 }}>PDF</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ font: `500 16px ${SANS}`, color: C.ink }}>{who}</div>
                <div style={{ font: `400 13px ${SANS}`, color: C.ink3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Factura {n} · {what}</div>
              </div>
              <Chip kind={st[0]}>{st[1]}</Chip>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function Lectura({ T, read }) {
  // Factura que se está leyendo ahora
  let cur = -1;
  FACTURAS.forEach((_, i) => { if (T >= read(i)) cur = i; });
  const f = cur >= 0 ? FACTURAS[cur] : null;
  const t0 = cur >= 0 ? read(cur) : 0;
  const scan = clamp((T - t0) / 0.8, 0, 1);
  const fields = f ? [['Proveedor', f[0]], ['Nº de factura', f[2]], ['Fecha', f[3]], ['Base imponible', f[4] + ' €'], ['IVA 21 %', f[5] + ' €'], ['Total', f[6] + ' €']] : [];
  return (
    <Panel left={590} top={130} width={460} height={720}>
      <PanelHead kicker="AGENTE · LECTURA DEL PDF" title={f ? `Factura ${f[2]}` : 'Esperando facturas'} />
      <div style={{ padding: '20px 26px 0', opacity: f ? 1 : 0.3 }}>
        <div style={{ position: 'relative', height: 200, borderRadius: 10, border: `1px solid ${C.line}`, background: C.paper, padding: '18px 20px', overflow: 'hidden' }}>
          <div style={{ font: `600 15px ${SANS}`, color: C.ink }}>{f ? f[0] : ''}</div>
          {[0.7, 0.45, 0.55, 0.9, 0.8, 0.6].map((w, i) => <div key={i} style={{ marginTop: i === 0 ? 14 : 10, width: `${w * 100}%`, height: 9, borderRadius: 4, background: C.line }} />)}
          <div style={{ position: 'absolute', right: 20, bottom: 16, font: `600 16px ${MONO}`, color: C.ink }}>{f ? f[6] + ' €' : ''}</div>
          {f && scan < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: scan * 200 - 2, height: 3, background: C.brand, boxShadow: `0 0 18px 4px ${C.brandMid}` }} />}
        </div>
        <div style={{ marginTop: 16 }}>
          {fields.map(([k, v], i) => {
            const p = MOTION.enter(T, t0 + 0.15 + i * 0.1, 0.3);
            return (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: i ? `1px solid ${C.line}` : 'none', font: `400 15px ${SANS}`, opacity: p }}>
                <span style={{ color: C.ink3 }}>{k}</span>
                <span style={{ font: `500 15px ${i >= 3 ? MONO : SANS}`, color: C.ink }}>{v}</span>
              </div>
            );
          })}
        </div>
        {cur === DUP && T >= t0 + 0.9 && (
          <div style={{ marginTop: 10, padding: '12px 14px', borderRadius: 12, background: C.stopBg, color: C.stopInk, font: `500 15px/1.35 ${SANS}`, ...rise(MOTION.enter(T, t0 + 0.9, 0.4), 8) }}>
            Ya registrada el 3 de noviembre. No se registra otra vez.
          </div>
        )}
      </div>
    </Panel>
  );
}

function Contabilidad({ T, read, summary }) {
  const dupHit = read(DUP) + 0.9;
  const prev = [['Distribuciones Norte', 'F-2588', '1.125,30', 'Registrada · 3 nov'], ['Energía Centro', 'EC-1102', '612,40', 'Registrada · 5 nov']];
  return (
    <Panel left={1090} top={130} width={430} height={720}>
      <PanelHead kicker="PROGRAMA DE CONTABILIDAD" title="Facturas recibidas" />
      <div style={{ padding: '4px 22px 0' }}>
        {FACTURAS.slice(0, DUP).map(([who, , n, , , , tot], i) => {
          const at = read(i) + 0.9;
          if (T < at) return null;
          const p = MOTION.enter(T, at, 0.5);
          return (
            <div key={n} style={{ padding: '13px 12px', margin: '0 -12px', borderRadius: 12, borderBottom: `1px solid ${C.line}`, background: T < at + 1.2 ? C.brandSub : 'transparent', ...rise(p, -12) }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ font: `500 15px ${SANS}`, color: C.ink }}>{who}</span>
                <span style={{ font: `500 14px ${MONO}`, color: C.ink }}>{tot} €</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                <span style={{ font: `400 12.5px ${MONO}`, color: C.ink3 }}>{n}</span>
                <Chip kind="warn">Borrador · pendiente de revisar</Chip>
              </div>
            </div>
          );
        })}
        {prev.map(([who, n, tot, st], i) => {
          const hit = i === 0 && T >= dupHit;
          return (
            <div key={n} style={{ padding: '13px 12px', margin: '0 -12px', borderRadius: 12, borderBottom: `1px solid ${C.line}`, background: hit ? C.stopBg : 'transparent', boxShadow: hit ? `inset 0 0 0 1.5px ${C.stopInk}` : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ font: `500 15px ${SANS}`, color: C.ink2 }}>{who}</span>
                <span style={{ font: `500 14px ${MONO}`, color: C.ink2 }}>{tot} €</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                <span style={{ font: `400 12.5px ${MONO}`, color: C.ink3 }}>{n}</span>
                {hit ? <Chip kind="stop" p={MOTION.pop(T, dupHit, 0.4)}>Ya registrada · 3 nov</Chip> : <Chip kind="mute">{st}</Chip>}
              </div>
            </div>
          );
        })}
      </div>
      <Toast T={T} at={summary}>3 borradores para revisar · 1 duplicada parada</Toast>
    </Panel>
  );
}

function FacturasPiece() {
  const { T, CUES: c, authoredTotal } = useComposition();
  const end = authoredTotal || (c.Cierre + 2);
  const arrive = i => c.Correo + 0.2 + i * 0.45;
  const read = i => (i === DUP ? c.Duplicada + 0.2 : c.Lectura + 0.1 + i * 1.1);
  const l = MOTION.draw(T, c.Lectura + 0.9, 1.0), d = MOTION.draw(T, c.Duplicada - 0.1, 0.9), o = MOTION.draw(T, c.Resumen - 0.2, 1.0);
  let s = lerp(1.12, 1.06, l), cx = lerp(560, 960, l), cy = lerp(480, 490, l);
  s = lerp(s, 1.08, d); cx = lerp(cx, 820, d); cy = lerp(cy, 480, d);
  s = lerp(s, 1, o); cx = lerp(cx, 800, o); cy = lerp(cy, 500, o);
  return (
    <Stage>
      <Camera s={s} cx={cx} cy={cy}>
        <Bandeja T={T} arrive={arrive} read={read} />
        <Lectura T={T} read={read} />
        <Contabilidad T={T} read={read} summary={c.Resumen + 0.6} />
      </Camera>
      <Caption T={T} items={[
        { at: c.Correo + 0.3, until: c.Lectura + 1.0, text: 'Las facturas llegan al correo y el agente las lee' },
        { at: c.Lectura + 1.2, until: c.Duplicada, text: 'Crea borradores en contabilidad; una persona los revisa' },
        { at: c.Duplicada + 0.6, until: end - 1.2, text: 'Si una factura ya está registrada, la para y avisa' },
      ]} />
      <TitleCard op={titleOpacity(T, end)} kicker="EL PUNTO ROJO · 01 / FACTURAS" title="Facturas de proveedores" sub="Un agente lee las facturas que llegan al correo y deja los borradores listos en contabilidad." foot={FOOT} />
    </Stage>
  );
}

/* ---------------- VIDEO 2 · PAGOS CON APROBACIÓN ---------------- */
const PAGOS = [
  ['Distribuciones Norte', 'F-2611', '1.500,40'],
  ['Sonido Centro', 'SC-0457', '822,80'],
  ['Limpiezas del Sur', 'LS-118', '477,95'],
  ['Seguridad Oeste', 'SO-077', '1.150,00'],
];
const RETENIDO = 3;

function Remesa({ T, c, tap }) {
  const hold = c.Revision + 0.4;
  return (
    <Panel left={80} top={140} width={900} height={660}>
      <PanelHead brandDot kicker="PAGOS A PROVEEDORES · PREPARADOS POR EL AGENTE" title="Pagos del viernes 28" right={T >= tap + 0.1 ? 'APROBADOS' : 'SIN APROBAR'} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 150px 230px', padding: '12px 26px 8px', font: `500 12px ${MONO}`, letterSpacing: '0.06em', color: C.ink3 }}>
        <span>PROVEEDOR</span><span>FACTURA</span><span style={{ textAlign: 'right', paddingRight: 24 }}>IMPORTE</span><span>ESTADO</span>
      </div>
      <div style={{ padding: '0 26px' }}>
        {PAGOS.map(([who, n, imp], i) => {
          const at = c.Preparado + 0.3 + i * 0.3;
          if (T < at) return null;
          const held = i === RETENIDO && T >= hold;
          const st = held ? ['stop', 'Retenido'] : T >= tap + 0.2 + i * 0.1 ? ['ok', 'Aprobado'] : ['warn', 'Pendiente de aprobación'];
          return (
            <div key={n} style={{ borderTop: `1px solid ${C.line}`, background: held ? C.stopBg : 'transparent', margin: '0 -14px', padding: '0 14px', borderRadius: held ? 12 : 0, ...rise(MOTION.enter(T, at, 0.4), 10) }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 150px 230px', alignItems: 'center', padding: '18px 0' }}>
                <span style={{ font: `500 18px ${SANS}`, color: held ? C.ink2 : C.ink }}>{who}</span>
                <span style={{ font: `400 14px ${MONO}`, color: C.ink3 }}>{n}</span>
                <span style={{ font: `500 17px ${MONO}`, color: held ? C.ink3 : C.ink, textAlign: 'right', paddingRight: 24, textDecoration: held ? 'line-through' : 'none' }}>{imp} €</span>
                <span><Chip kind={st[0]} p={held ? MOTION.pop(T, hold, 0.4) : st[0] === 'ok' ? MOTION.pop(T, tap + 0.2 + i * 0.1, 0.4) : 1}>{st[1]}</Chip></span>
              </div>
              {held && (
                <div style={{ maxHeight: MOTION.enter(T, hold + 0.2, 0.5) * 60, overflow: 'hidden' }}>
                  <div style={{ paddingBottom: 16, font: `500 15px ${SANS}`, color: C.stopInk }}>El IBAN no coincide con la ficha del proveedor. Queda fuera hasta que alguien lo compruebe.</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 26, right: 26, bottom: 26, paddingTop: 20, borderTop: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 24, opacity: MOTION.enter(T, c.Preparado + 1.6, 0.5) }}>
        <div style={{ flex: 1 }}>
          <div style={{ font: `500 12px ${MONO}`, letterSpacing: '0.06em', color: C.ink3 }}>{T >= hold ? '3 PAGOS' : '4 PAGOS'}</div>
          <div style={{ font: `400 36px ${SANS}`, letterSpacing: '-0.03em', color: C.ink, marginTop: 2 }}>{T >= hold ? '2.801,15 €' : '3.951,15 €'}</div>
          <div style={{ font: `400 14px ${SANS}`, color: C.ink3, marginTop: 2 }}>Nada se paga hasta que alguien lo aprueba.</div>
        </div>
        <Button T={T} tap={tap} width={330} height={56} done={<><Check size={22} bg={C.white} ink={C.ink} />Aprobado por: Dirección</>}>Aprobar pagos</Button>
      </div>
    </Panel>
  );
}

function Registro({ T, c, tap }) {
  const LOG = [
    [c.Preparado + 0.5, '09:02', 'Agente', 'Prepara 4 pagos con sus facturas'],
    [c.Preparado + 1.4, '09:02', 'Agente', 'Cuadra importes con contabilidad'],
    [c.Revision + 0.7, '09:03', 'Agente', 'Retiene Seguridad Oeste: IBAN distinto'],
    [c.Revision + 1.6, '09:03', 'Agente', 'Pide aprobación a Dirección'],
    [tap + 0.5, '10:15', 'Dirección', 'Aprueba 3 pagos · 2.801,15 €', true],
    [c.Registro + 0.3, '10:15', 'Banco', 'Orden de pago enviada'],
    [c.Registro + 0.9, '10:16', 'Agente', 'Deja el pago retenido para revisar'],
  ];
  return (
    <Panel left={1020} top={140} width={500} height={660}>
      <PanelHead kicker="REGISTRO" title="Quién hizo qué" />
      <div style={{ padding: '6px 22px 0' }}>
        {LOG.map(([at, h, who, what, key], i) => T >= at && (
          <div key={i} style={{ display: 'flex', gap: 14, padding: '14px 12px', margin: '0 -12px', borderRadius: 12, borderBottom: `1px solid ${C.line}`, background: key ? C.brandSub : 'transparent', boxShadow: key ? `inset 0 0 0 1.5px ${C.brand}` : 'none', ...rise(MOTION.enter(T, at, 0.4), 8) }}>
            <span style={{ font: `500 13px/1.6 ${MONO}`, color: C.ink3, width: 44, flexShrink: 0 }}>{h}</span>
            <div>
              <div style={{ font: `500 12px ${MONO}`, letterSpacing: '0.06em', color: key ? C.brand : C.ink3 }}>{who.toUpperCase()}</div>
              <div style={{ font: `400 15.5px/1.35 ${SANS}`, color: C.ink, marginTop: 2 }}>{what}</div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function PagosPiece() {
  const { T, CUES: c, authoredTotal } = useComposition();
  const end = authoredTotal || (c.Cierre + 2);
  const tap = c.Aprobado + 1.0;
  const r = MOTION.draw(T, c.Revision - 0.1, 0.9), a = MOTION.draw(T, c.Aprobado - 0.1, 0.9), g = MOTION.draw(T, c.Registro - 0.3, 0.9), o = MOTION.draw(T, c.Cierre - 0.5, 0.9);
  let s = lerp(1.1, 1.14, r), cx = lerp(600, 560, r), cy = lerp(430, 470, r);
  s = lerp(s, 1.1, a); cx = lerp(cx, 640, a); cy = lerp(cy, 560, a);
  s = lerp(s, 1.08, g); cx = lerp(cx, 1080, g); cy = lerp(cy, 480, g);
  s = lerp(s, 1, o); cx = lerp(cx, 800, o); cy = lerp(cy, 500, o);
  return (
    <Stage>
      <Camera s={s} cx={cx} cy={cy}>
        <Remesa T={T} c={c} tap={tap} />
        <Registro T={T} c={c} tap={tap} />
      </Camera>
      <Caption T={T} items={[
        { at: c.Preparado + 0.3, until: c.Revision + 2.6, text: 'Prepara los pagos y retiene lo que no cuadra' },
        { at: c.Revision + 2.8, until: c.Aprobado + 2.4, text: 'El agente prepara; el dinero solo se mueve cuando lo apruebas' },
        { at: c.Aprobado + 2.6, until: end - 1.2, text: 'Cada aprobación queda registrada: quién y cuándo' },
      ]} />
      <TitleCard op={titleOpacity(T, end)} kicker="EL PUNTO ROJO · 02 / PAGOS" title="Pagos con aprobación" sub="El agente prepara los pagos de la semana. Nada sale de la cuenta hasta que una persona lo aprueba." foot={FOOT} />
    </Stage>
  );
}

const VideoFacturas = makeVideo(FacturasPiece);
const VideoPagos = makeVideo(PagosPiece);
Object.assign(window, { VideoFacturas, VideoPagos });
