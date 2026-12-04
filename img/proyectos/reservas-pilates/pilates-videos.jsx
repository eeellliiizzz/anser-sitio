/* Pilates Princess (marca ficticia) · reservas por WhatsApp. Piezas comunes en ../agentes-comun/piezas.jsx */
const { C, SANS, MONO, MOTION, lerp, rise, typed, titleOpacity, Grow, Bubble, Typing, SystemLine, Ripple, Check, Phone, Camera, Caption, TitleCard, Panel, PanelHead, Chip, Toast, Stage, makeVideo, useComposition, clamp } = window.AG;

const MARCA = { name: 'Pilates Princess', mark: 'PP', notice: 'Te atiende un asistente con IA. Puedes pedir hablar con una persona cuando quieras.' };
// Aviso de transparencia: el asistente dice que es una IA en su primer mensaje
const AiNote = () => <div style={{ font: `400 13px/1.4 ${SANS}`, color: C.ink3, marginBottom: 6, textWrap: 'wrap' }}>Soy el asistente con IA de Pilates Princess.</div>;
const FOOT = ['HORARIO REAL', 'AVISO DE IA', 'PASA A UNA PERSONA'];

/* ---------------- VIDEO 1 · RESERVA Y LISTA DE ESPERA ---------------- */
// [hora, clase, ocupadas, en espera]
const CLASES = [['9:00', 'Mat', 6, 0], ['10:00', 'Reformer', 8, 1], ['18:00', 'Reformer', 7, 0], ['19:30', 'Reformer', 5, 0], ['20:30', 'Reformer', 8, 2]];

function Plazas({ n, total = 8, fresh, gone }) {
  return (
    <div style={{ display: 'flex', gap: 5 }}>
      {Array.from({ length: total }).map((_, i) => {
        const isFresh = fresh != null && i === n - 1, isGone = gone != null && i === n;
        return <span key={i} style={{ width: 14, height: 14, borderRadius: 7, background: i < n ? (isFresh ? C.brand : C.ink) : 'transparent', border: `1.5px solid ${i < n ? (isFresh ? C.brand : C.ink) : isGone ? C.brand : C.brandMid}`, transform: `scale(${isFresh ? 0.6 + 0.4 * fresh : 1})` }} />;
      })}
    </div>
  );
}

function Horario({ T, book, cancel, fill, toast }) {
  return (
    <Panel left={790} top={150} width={640} height={700}>
      <PanelHead kicker="HORARIO DEL ESTUDIO" title="Clases de mañana · jueves" right="SALA 1 · 8 PLAZAS" />
      <div style={{ padding: '6px 26px 0' }}>
        {CLASES.map(([h, cls, n0, w0], i) => {
          let n = n0, w = w0, fresh = null, gone = null, hl = false;
          if (i === 2 && T >= book) { n = 8; fresh = MOTION.pop(T, book, 0.5); hl = T < book + 2.2; }
          if (i === 4 && T >= cancel) { n = 7; gone = 1; hl = true; }
          if (i === 4 && T >= fill) { n = 8; w = 1; fresh = MOTION.pop(T, fill, 0.5); gone = null; }
          const full = n >= 8;
          return (
            <div key={h} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '17px 12px', margin: '0 -12px', borderRadius: 12, borderTop: i ? `1px solid ${C.line}` : 'none', background: hl ? C.brandSub : 'transparent' }}>
              <div style={{ font: `500 17px ${MONO}`, color: C.ink, width: 58 }}>{h}</div>
              <div style={{ flex: 1 }}>
                <div style={{ font: `500 18px ${SANS}`, color: C.ink }}>{cls}</div>
                <div style={{ font: `400 13px ${SANS}`, color: C.ink3, marginTop: 2 }}>{n}/8{w ? ` · ${w} en lista de espera` : ''}</div>
              </div>
              <Plazas n={n} fresh={fresh} gone={gone} />
              <div style={{ width: 92, textAlign: 'right' }}>
                {full ? <Chip kind="mute">Completa</Chip> : <Chip kind="info">{8 - n} {8 - n === 1 ? 'libre' : 'libres'}</Chip>}
              </div>
            </div>
          );
        })}
      </div>
      {T >= cancel && T < toast && (
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 20, ...rise(MOTION.enter(T, cancel, 0.4), 12), display: 'flex', alignItems: 'center', gap: 12, background: C.warnBg, color: C.warnInk, borderRadius: 14, padding: '14px 18px', font: `500 15px ${SANS}` }}>
          <span style={{ flex: 1 }}>Cancelación en Reformer 20:30 · se libera 1 plaza</span>
          <span style={{ font: `500 12px ${MONO}` }}>AVISANDO A LA LISTA</span>
        </div>
      )}
      <Toast T={T} at={toast} tag="SIN LLAMADAS">Plaza de las 20:30 ofrecida a la primera de la lista de espera · aceptada</Toast>
    </Panel>
  );
}

function ReservaPiece() {
  const { T, CUES: c, authoredTotal } = useComposition();
  const end = authoredTotal || (c.Cierre + 2);
  const cam = MOTION.draw(T, c.Reserva + 0.5, 1.2);
  const s = lerp(1.12, 1, cam), cx = lerp(450, 845, cam), cy = lerp(470, 500, cam);

  const m1 = 'Hola, ¿queda sitio en reformer mañana por la tarde?';
  const t1 = c.Mensaje + 0.2, send1 = c.Mensaje + 1.8;
  const input = T >= t1 && T < send1 ? typed(m1, (T - t1) / 1.4) : '';
  const tap = c.Opciones + 2.1;
  const typing1 = MOTION.enter(T, send1 + 0.2, 0.3) * (1 - MOTION.enter(T, c.Opciones + 0.05, 0.25));
  const typing2 = MOTION.enter(T, tap + 0.7, 0.3) * (1 - MOTION.enter(T, c.Reserva - 0.05, 0.25));
  const slots = [['18:00', '1 plaza'], ['19:30', '3 plazas']];

  return (
    <Stage>
      <Camera s={s} cx={cx} cy={cy}>
        <Horario T={T} book={c.Reserva + 1.2} cancel={c.Espera + 0.2} fill={c.Espera + 1.6} toast={c.Espera + 1.8} />
        <Phone {...MARCA} input={input}>
          {T >= send1 && <Grow p={MOTION.enter(T, send1, 0.45)}><Bubble me>{m1}</Bubble></Grow>}
          {typing1 > 0 && <Grow p={typing1}><Typing T={T} /></Grow>}
          {T >= c.Opciones && (
            <Grow p={MOTION.enter(T, c.Opciones + 0.1, 0.5)}>
              <Bubble>
                <AiNote />
                Mañana por la tarde quedan estas plazas de reformer:
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10, position: 'relative' }}>
                  {slots.map(([h, pl], i) => {
                    const pp = MOTION.pop(T, c.Opciones + 0.6 + i * 0.15, 0.4), on = i === 0 && T >= tap + 0.1;
                    return (
                      <div key={h} style={{ opacity: clamp(pp, 0, 1), transform: `scale(${0.92 + 0.08 * pp})`, transformOrigin: 'left center', minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', borderRadius: 12, border: `1.5px solid ${on ? C.brand : C.line}`, background: on ? C.brand : C.paper, color: on ? C.white : C.ink, font: `500 15px ${SANS}` }}>
                        <span>Jueves · {h}</span><span style={{ font: `400 12px ${MONO}`, color: on ? C.white : C.ink3 }}>{pl.toUpperCase()}</span>
                      </div>
                    );
                  })}
                  <Ripple T={T} at={tap} x={110} y={22} />
                </div>
                <div style={{ marginTop: 8, font: `400 13px ${SANS}`, color: C.ink3 }}>La de las 20:30 está completa.</div>
              </Bubble>
            </Grow>
          )}
          {T >= tap + 0.4 && <Grow p={MOTION.enter(T, tap + 0.4, 0.45)}><Bubble me>La de las 18:00</Bubble></Grow>}
          {typing2 > 0 && <Grow p={typing2}><Typing T={T} /></Grow>}
          {T >= c.Reserva && (
            <Grow p={MOTION.enter(T, c.Reserva, 0.5)}>
              <Bubble>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, font: `600 16px ${SANS}` }}><Check />Plaza reservada</div>
                <div style={{ marginTop: 8, padding: '10px 12px', background: C.paper, borderRadius: 10, border: `1px solid ${C.line}`, font: `400 14px/1.5 ${SANS}`, color: C.ink2 }}>
                  Reformer · Sala 1<br /><span style={{ color: C.ink, fontWeight: 500 }}>Jueves, 18:00</span>
                </div>
                <div style={{ marginTop: 8, font: `400 14px ${SANS}`, color: C.ink2 }}>Te escribo un recordatorio por la mañana.</div>
              </Bubble>
            </Grow>
          )}
        </Phone>
      </Camera>
      <Caption T={T} items={[
        { at: c.Opciones + 0.2, until: c.Reserva, text: 'Ofrece solo las plazas libres del horario real' },
        { at: c.Reserva + 1.2, until: c.Espera, text: 'La reserva entra sola en el horario del estudio' },
        { at: c.Espera + 0.3, until: end - 1.2, text: 'Si alguien cancela, la lista de espera se llena sola' },
      ]} />
      <TitleCard op={titleOpacity(T, end)} kicker="PILATES PRINCESS · 01 / RESERVAS" title="Reserva y lista de espera" sub="Un asistente con IA en WhatsApp reserva sobre el horario real y rellena las plazas que se liberan." foot={FOOT} />
    </Stage>
  );
}

/* ---------------- VIDEO 2 · LESIÓN: PASA A UNA PERSONA ---------------- */
const BANDEJA = [['Cambio de bono a 8 clases', 'Resuelta por el asistente', '10:12'], ['Factura de octubre', 'Resuelta por el asistente', '9:47'], ['Clase de prueba para dos', 'Resuelta por recepción', '9:20']];

function Bandeja({ T, arrive, open, writing, answered }) {
  const pa = MOTION.enter(T, arrive, 0.6), po = MOTION.enter(T, open, 0.6);
  const st = T >= answered ? ['ok', 'Respondida · Instructora'] : T >= writing ? ['info', 'Instructora escribiendo…'] : ['warn', 'Pendiente del equipo'];
  return (
    <Panel left={790} top={140} width={640} height={700}>
      <PanelHead kicker="BANDEJA DEL EQUIPO" title="Conversaciones de hoy" right={T >= arrive && T < answered ? '1 PENDIENTE' : '0 PENDIENTES'} />
      <div style={{ maxHeight: pa * 420, overflow: 'hidden' }}>
        <div style={{ margin: '14px 20px 0', padding: '16px 18px', borderRadius: 14, border: `1.5px solid ${T >= answered ? C.line : C.warnInk}`, background: T >= answered ? C.paper : C.warnBg, ...rise(pa, -14) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ font: `500 18px ${SANS}`, color: C.ink }}>Alumna L. M. · lesión de espalda</div>
              <div style={{ font: `400 13px ${SANS}`, color: C.ink2, marginTop: 2 }}>Motivo: consulta de salud. La IA no responde.</div>
            </div>
            <Chip kind={st[0]} p={MOTION.pop(T, T >= answered ? answered : T >= writing ? writing : arrive, 0.4)}>{st[1]}</Chip>
          </div>
          <div style={{ maxHeight: po * 260, overflow: 'hidden' }}>
            <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px dashed ${C.line}`, display: 'flex', flexDirection: 'column', gap: 8, ...rise(po, 8) }}>
              <div style={{ font: `500 11px ${MONO}`, letterSpacing: '0.06em', color: C.ink3 }}>CONVERSACIÓN COMPLETA</div>
              {[['Alumna', 'Tengo una lesión en la espalda. ¿Qué clase me recomiendas?'], ['Asistente', 'Sobre lesiones no puedo aconsejarte. Te paso con una instructora.']].map(([who, t]) => (
                <div key={who} style={{ display: 'flex', gap: 10, font: `400 14px/1.4 ${SANS}`, color: C.ink }}>
                  <span style={{ font: `500 12px/1.6 ${MONO}`, color: C.ink3, width: 82, flexShrink: 0 }}>{who.toUpperCase()}</span><span>{t}</span>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, font: `400 14px/1.4 ${SANS}`, color: C.ink2 }}>
                <span style={{ font: `500 12px/1.6 ${MONO}`, color: C.ink3, width: 82, flexShrink: 0 }}>FICHA</span><span>Bono de 8 clases · 3 meses en el estudio</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ padding: '6px 20px 0' }}>
        {BANDEJA.map(([t, who, h], i) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '15px 0', borderTop: i ? `1px solid ${C.line}` : 'none' }}>
            <div style={{ flex: 1 }}>
              <div style={{ font: `500 16px ${SANS}`, color: C.ink2 }}>{t}</div>
              <div style={{ font: `400 13px ${SANS}`, color: C.ink3 }}>{who}</div>
            </div>
            <div style={{ font: `400 13px ${MONO}`, color: C.ink3 }}>{h}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function LesionPiece() {
  const { T, CUES: c, authoredTotal } = useComposition();
  const end = authoredTotal || (c.Cierre + 2);
  const a = MOTION.draw(T, c.Equipo - 0.1, 1.0), b = MOTION.draw(T, c.Respuesta - 0.1, 1.0), o = MOTION.draw(T, c.Cierre - 0.6, 1.0);
  let s = lerp(1.12, 1.2, a), cx = lerp(450, 1110, a), cy = lerp(470, 400, a);
  s = lerp(s, 1.12, b); cx = lerp(cx, 450, b); cy = lerp(cy, 470, b);
  s = lerp(s, 1, o); cx = lerp(cx, 845, o); cy = lerp(cy, 500, o);

  const m1 = 'Tengo una lesión en la espalda. ¿Qué clase me recomiendas?';
  const t1 = c.Mensaje + 0.2, send1 = c.Mensaje + 1.9;
  const input = T >= t1 && T < send1 ? typed(m1, (T - t1) / 1.5) : '';
  const typing1 = MOTION.enter(T, send1 + 0.2, 0.3) * (1 - MOTION.enter(T, c.Traspaso + 0.05, 0.25));
  const handed = c.Traspaso + 1.6;
  const arrive = c.Equipo + 0.2, open = c.Equipo + 1.0, writing = c.Respuesta - 0.4, answered = c.Respuesta + 0.9;
  const typing2 = MOTION.enter(T, c.Respuesta, 0.3) * (1 - MOTION.enter(T, answered - 0.05, 0.25));

  return (
    <Stage>
      <Camera s={s} cx={cx} cy={cy}>
        <Bandeja T={T} arrive={arrive} open={open} writing={writing} answered={answered} />
        <Phone {...MARCA} status={T >= c.Respuesta - 0.2 ? 'Instructora en la conversación' : 'Responde al momento'} input={input}>
          {T >= send1 && <Grow p={MOTION.enter(T, send1, 0.45)}><Bubble me>{m1}</Bubble></Grow>}
          {typing1 > 0 && <Grow p={typing1}><Typing T={T} /></Grow>}
          {T >= c.Traspaso && (
            <Grow p={MOTION.enter(T, c.Traspaso + 0.1, 0.5)}>
              <Bubble>
                <AiNote />
                Sobre lesiones no puedo aconsejarte. Le paso tu mensaje a una instructora, con toda la conversación, y te responde aquí.
              </Bubble>
            </Grow>
          )}
          {T >= handed && <Grow p={MOTION.enter(T, handed, 0.45)}><SystemLine>CONVERSACIÓN PASADA AL EQUIPO</SystemLine></Grow>}
          {typing2 > 0 && <Grow p={typing2}><Typing T={T} /></Grow>}
          {T >= answered && (
            <Grow p={MOTION.enter(T, answered, 0.5)}>
              <Bubble label="INSTRUCTORA · PILATES PRINCESS">
                Hola, soy instructora del estudio. Antes de elegir clase, ¿te parece una sesión individual para valorarlo juntas? Trae lo que te haya dicho tu fisio.
              </Bubble>
            </Grow>
          )}
        </Phone>
      </Camera>
      <Caption T={T} items={[
        { at: c.Traspaso + 0.2, until: c.Equipo, text: 'Una consulta de salud no la responde la IA' },
        { at: c.Equipo + 0.4, until: c.Respuesta, text: 'Lo que no le toca a la IA, pasa a una persona con todo el contexto' },
        { at: c.Respuesta + 0.4, until: end - 1.2, text: 'La instructora contesta en el mismo chat' },
      ]} />
      <TitleCard op={titleOpacity(T, end)} kicker="PILATES PRINCESS · 02 / PASA A UNA PERSONA" title="Lesión: pasa a una persona" sub="El asistente no da consejos de salud: deja la conversación al equipo con todo el contexto." foot={FOOT} />
    </Stage>
  );
}

const VideoReservaPilates = makeVideo(ReservaPiece);
const VideoLesionPilates = makeVideo(LesionPiece);
Object.assign(window, { VideoReservaPilates, VideoLesionPilates });
