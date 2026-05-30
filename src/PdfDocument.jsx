import React from 'react';

const GOLD = "#C9A84C";
const GOLD_LIGHT = "#E8D080";
const DARK = "#050505";
const PANEL = "#0A0908";
const BORDER = "#1A1816";
const MUTED = "#A09A8D";
const MUTED2 = "#6E685C";

// A4 Dimensions at 96 DPI
const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

const pageStyle = {
  width: `${A4_WIDTH}px`,
  height: `${A4_HEIGHT}px`,
  backgroundColor: DARK,
  color: "#fff",
  fontFamily: "'DM Sans', sans-serif",
  position: "relative",
  overflow: "hidden",
  boxSizing: "border-box",
  padding: "60px 50px",
  pageBreakAfter: "always",
};

const Header = ({ title, subtitle, day, clientName }) => (
  <div style={{ marginBottom: 40, borderBottom: `1px solid ${GOLD}44`, paddingBottom: 15 }}>
    {day && (
      <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>
        {day} · MESOCICLO 1 · {clientName || "CLIENTE CÓDICE"}
      </div>
    )}
    <h1 style={{ margin: 0, fontSize: 32, fontWeight: 600, color: "#fff", fontFamily: "'Cormorant Garamond', serif", letterSpacing: "-0.5px" }}>
      {title}
    </h1>
    <h2 style={{ margin: "5px 0 0 0", fontSize: 14, fontWeight: 400, color: MUTED, fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif" }}>
      {subtitle}
    </h2>
    {day && (
      <div style={{ position: "absolute", top: 50, right: 50, fontSize: 80, fontWeight: 800, color: "#ffffff08", lineHeight: 0.8 }}>
        {day.split(' ')[1]}
      </div>
    )}
  </div>
);

const Footer = () => (
  <div style={{ position: "absolute", bottom: 40, left: 50, right: 50, borderTop: `1px solid ${GOLD}44`, paddingTop: 15, textAlign: "center", fontSize: 10, color: MUTED2, fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif" }}>
    by Juan Gabriel López · Especialista en Biomecánica Deportiva · Pasto, Colombia · 2026
  </div>
);

// Tablas de entrenamiento
const TrainingTable = ({ exercises }) => (
  <div style={{ width: "100%", borderTop: `1px solid ${GOLD}33`, borderBottom: `1px solid ${GOLD}33` }}>
    <div style={{ display: "grid", gridTemplateColumns: "250px 60px 80px 80px 1fr", padding: "12px 0", borderBottom: `1px solid #1A1816`, fontSize: 9, color: GOLD, fontWeight: 700, letterSpacing: 1 }}>
      <div>EJERCICIO</div>
      <div>SERIES</div>
      <div>REPS</div>
      <div>PAUSA</div>
      <div>EJECUCIÓN BIOMECÁNICA</div>
    </div>
    {exercises.map((ex, i) => (
      <div key={i} style={{ display: "grid", gridTemplateColumns: "250px 60px 80px 80px 1fr", padding: "20px 0", borderBottom: i < exercises.length - 1 ? `1px solid #1A1816` : "none", alignItems: "center" }}>
        <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "'Cormorant Garamond', serif", color: "#fff", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: GOLD }}></div>
          {ex.name}
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: GOLD_LIGHT }}>{ex.sets}</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: GOLD_LIGHT }}>{ex.reps}</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: GOLD_LIGHT }}>{ex.rest}</div>
        <div style={{ fontSize: 11, color: "#ccc", lineHeight: 1.4 }}>{ex.notes}</div>
      </div>
    ))}
  </div>
);

// Tarjeta de recuperación
const RecCard = ({ title, desc }) => (
  <div style={{ background: "#0A0D0A", borderLeft: "4px solid #4A9E6E", padding: "20px 25px", borderRadius: "0 8px 8px 0", marginBottom: 20 }}>
    <div style={{ fontSize: 11, fontWeight: 700, color: "#4A9E6E", letterSpacing: 1, marginBottom: 8, textTransform: "uppercase" }}>
      {title}
    </div>
    <div style={{ fontSize: 12, color: "#ddd", lineHeight: 1.5 }}>
      {desc}
    </div>
  </div>
);

const PdfDocument = React.forwardRef(({ data, calc }, ref) => {
  const clientName = data.nombre_cliente || "CLIENTE CÓDICE";

  return (
    <div ref={ref} style={{ width: A4_WIDTH, backgroundColor: DARK, position: "absolute", top: "-9999px", left: "-9999px" }}>
      
      {/* PÁGINA 1: RESUMEN Y DISTRIBUCIÓN */}
      <div style={pageStyle}>
        <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>
          ESTRUCTURA SEMANAL · MESOCICLO 1 · {clientName}
        </div>
        <h1 style={{ margin: 0, fontSize: 36, fontWeight: 600, color: "#fff", fontFamily: "'Cormorant Garamond', serif", letterSpacing: "-0.5px" }}>
          Distribución de Entrenamiento
        </h1>
        <h2 style={{ margin: "5px 0 40px 0", fontSize: 14, fontWeight: 400, color: MUTED, fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif" }}>
          Cinco sesiones semanales con recuperación activa y descanso sistémico
        </h2>

        <div style={{ borderTop: `2px solid ${GOLD}44`, paddingTop: 30, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 15, marginBottom: 30 }}>
          {/* Tarjetas de Distribución */}
          <div style={{ background: "#111", padding: 20, borderRadius: 6, borderBottom: `3px solid ${GOLD}` }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#333", marginBottom: 10, lineHeight: 1 }}>1</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 4 }}>TREN INFERIOR</div>
            <div style={{ fontSize: 10, color: MUTED }}>Cuádriceps y Glúteo</div>
          </div>
          <div style={{ background: "#111", padding: 20, borderRadius: 6, borderBottom: `3px solid ${GOLD}` }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#333", marginBottom: 10, lineHeight: 1 }}>2</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 4 }}>TREN SUPERIOR</div>
            <div style={{ fontSize: 10, color: MUTED }}>Empujes y Tracciones Horizontales</div>
          </div>
          <div style={{ background: "#111", padding: 20, borderRadius: 6, borderBottom: `3px solid #4A9E6E` }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#333", marginBottom: 10, lineHeight: 1 }}>3</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 4 }}>RECUPERACIÓN</div>
            <div style={{ fontSize: 10, color: MUTED }}>Activa — NEAT y Movilidad</div>
          </div>
          <div style={{ background: "#111", padding: 20, borderRadius: 6, borderBottom: `3px solid ${GOLD}` }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#333", marginBottom: 10, lineHeight: 1 }}>4</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 4 }}>TREN INFERIOR</div>
            <div style={{ fontSize: 10, color: MUTED }}>Isquiosurales y Cadera</div>
          </div>
          <div style={{ background: "#111", padding: 20, borderRadius: 6, borderBottom: `3px solid ${GOLD}` }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#333", marginBottom: 10, lineHeight: 1 }}>5</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 4 }}>TREN SUPERIOR</div>
            <div style={{ fontSize: 10, color: MUTED }}>Empujes y Tracciones Verticales</div>
          </div>
          <div style={{ background: "#111", padding: 20, borderRadius: 6, borderBottom: `3px solid #7B5C9E` }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#333", marginBottom: 10, lineHeight: 1 }}>6–7</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 4 }}>DESCANSO</div>
            <div style={{ fontSize: 10, color: MUTED }}>Reseteo Sistémico y Comida Libre</div>
          </div>
        </div>

        <div style={{ background: "#111", padding: 25, borderRadius: 8, border: "1px solid #222" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 20 }}>ESTRUCTURA DE PROGRESIÓN — SOBRECARGA</div>
          
          <div style={{ marginBottom: 15 }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, marginBottom: 4 }}>REGLA QUINCENAL DE CARGA</div>
            <div style={{ fontSize: 11, color: "#ccc", lineHeight: 1.5 }}>El peso se aumentará entre 1 kg y 2 kg como máximo cada 15 días. Para proteger la recuperación nerviosa frente al déficit calórico, el aumento de carga nunca debe sacrificar la técnica de ejecución.</div>
          </div>
          <div style={{ marginBottom: 15 }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, marginBottom: 4 }}>SEMANAS 1 Y 2 — ADAPTACIÓN</div>
            <div style={{ fontSize: 11, color: "#ccc", lineHeight: 1.5 }}>Se utilizará un peso que permita completar todas las repeticiones dejando siempre 2 en recámara (RIR 2). El objetivo en esta fase es aprender el patrón motor correcto de cada ejercicio.</div>
          </div>
          <div style={{ marginBottom: 15 }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, marginBottom: 4 }}>SEMANAS 3 Y 4 — SOBRECARGA PROGRESIVA</div>
            <div style={{ fontSize: 11, color: "#ccc", lineHeight: 1.5 }}>Se adicionan de 1 a 2 kg al peso de la fase anterior manteniendo el mismo rango de repeticiones. La calidad técnica es criterio de calidad, no de cantidad.</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, marginBottom: 4 }}>DESCANSO ENTRE EJERCICIOS</div>
            <div style={{ fontSize: 11, color: "#ccc", lineHeight: 1.5 }}>2 minutos completos de recuperación entre el final de un ejercicio y el inicio del siguiente para garantizar la recuperación del sistema nervioso central.</div>
          </div>
        </div>

        {/* Resumen Nutricional Inyectado aquí en la portada */}
        <div style={{ marginTop: 30, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ background: "#0A0908", padding: 20, borderRadius: 8, border: `1px solid ${GOLD}33` }}>
            <div style={{ fontSize: 12, color: GOLD, fontWeight: 700, marginBottom: 10 }}>PERFIL NUTRICIONAL</div>
            <div style={{ fontSize: 24, color: "#fff", fontWeight: 700, fontFamily: "'Cormorant Garamond', serif" }}>
              {data.calorias || 0} <span style={{ fontSize: 14, color: MUTED }}>kcal/día</span>
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 15 }}>Déficit calórico del {calc.deficit_pct || 11}%</div>
            
            <div style={{ display: "flex", gap: 15 }}>
              <div><div style={{ fontSize: 10, color: MUTED }}>PROTEÍNA</div><div style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>{data.proteina || 0}g</div></div>
              <div><div style={{ fontSize: 10, color: MUTED }}>CARBOS</div><div style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>{data.carbs || 0}g</div></div>
              <div><div style={{ fontSize: 10, color: MUTED }}>GRASAS</div><div style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>{data.grasas || 0}g</div></div>
            </div>
          </div>
          <div style={{ background: "#0A0908", padding: 20, borderRadius: 8, border: `1px solid ${GOLD}33` }}>
            <div style={{ fontSize: 12, color: GOLD, fontWeight: 700, marginBottom: 10 }}>PERFIL BIOMECÁNICO</div>
            <div style={{ fontSize: 24, color: "#fff", fontWeight: 700, fontFamily: "'Cormorant Garamond', serif" }}>
              ITHA {data.itha?.total || 0}
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 15 }}>Adaptación Biológica: {data.itha?.i || 0}</div>
            
            <div style={{ display: "flex", gap: 15 }}>
              <div><div style={{ fontSize: 10, color: MUTED }}>MASA MAGRA</div><div style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>{data.masa_magra_kg || 0}kg</div></div>
              <div><div style={{ fontSize: 10, color: MUTED }}>% GRASA</div><div style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>{calc.grasa_pct || 0}%</div></div>
            </div>
          </div>
        </div>

        <Footer />
      </div>

      {/* PÁGINA 2: DÍA 1 TREN INFERIOR */}
      <div style={pageStyle}>
        <Header day="DÍA 1" title="Tren Inferior" subtitle="Enfoque: Cuádriceps y Glúteo" clientName={clientName} />
        <TrainingTable exercises={[
          { name: "Sentadilla Goblet", sets: "3", reps: "8–10", rest: "90–120s", notes: "Sostén la pesa vertical al pecho. Baja la cadera hacia atrás manteniendo el torso erguido. Rompe los 90 grados." },
          { name: "Prensa de Piernas", sets: "3", reps: "10–12", rest: "90–120s", notes: "Pies en zona baja de la plataforma. Flexiona sin despegar la zona lumbar. Empuja sin bloquear las rodillas." },
          { name: "Hip Thrust", sets: "4", reps: "10–12", rest: "90–120s", notes: "Espalda alta apoyada en banco. Empuje explosivo apretando los glúteos durante 1 segundo en la posición más alta." },
          { name: "Extensión Cuádriceps", sets: "3", reps: "12–15", rest: "60–90s", notes: "Extiende contrayendo el cuádriceps, mantén 1 segundo y baja resistiendo el peso durante 3 segundos." },
          { name: "Plancha Abdominal", sets: "3", reps: "40–60s", rest: "60s", notes: "Línea recta perfecta de cabeza a talones, apretando abdomen y glúteos para proteger la zona lumbar." }
        ]} />
        <Footer />
      </div>

      {/* PÁGINA 3: DÍA 2 TREN SUPERIOR */}
      <div style={pageStyle}>
        <Header day="DÍA 2" title="Tren Superior" subtitle="Empujes y Tracciones Horizontales" clientName={clientName} />
        <TrainingTable exercises={[
          { name: "Jalón al Pecho — Agarre Neutro", sets: "3", reps: "8–10", rest: "90–120s", notes: "Palmas mirándose entre sí. Tira hacia la clavícula juntando las escápulas al final. Sin balanceos del torso." },
          { name: "Press de Mancuernas Inclinado", sets: "3", reps: "8–10", rest: "90–120s", notes: "Banco entre 30° y 45°. Baja lento hasta rozar el pecho. Codos a 45° respecto al eje del cuerpo." },
          { name: "Remo en Máquina o Mancuerna", sets: "3", reps: "10–12", rest: "90–120s", notes: "Tira llevando los codos hacia las caderas. Aprieta la musculatura de la espalda al final del recorrido." },
          { name: "Elevaciones Laterales", sets: "3", reps: "15–20", rest: "60–90s", notes: "Eleva hacia los lados con ligera flexión del codo hasta la altura de los hombros. Movimiento controlado." },
          { name: "Curl de Bíceps con Mancuernas", sets: "2", reps: "12–15", rest: "60–90s", notes: "Codos pegados a las costillas. Sube flexionando solo el codo. Baja de forma lenta y controlada." }
        ]} />
        <Footer />
      </div>

      {/* PÁGINA 4: DÍA 3 RECUPERACIÓN */}
      <div style={pageStyle}>
        <div style={{ marginBottom: 40, borderBottom: `1px solid #4A9E6E44`, paddingBottom: 15 }}>
          <div style={{ fontSize: 10, color: "#4A9E6E", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>
            DÍA 3 · MESOCICLO 1 · {clientName}
          </div>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 600, color: "#fff", fontFamily: "'Cormorant Garamond', serif", letterSpacing: "-0.5px" }}>
            Recuperación Activa
          </h1>
          <h2 style={{ margin: "5px 0 0 0", fontSize: 14, fontWeight: 400, color: MUTED, fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif" }}>
            Descanso del Sistema Nervioso Central y Mantenimiento del NEAT
          </h2>
          <div style={{ position: "absolute", top: 50, right: 50, fontSize: 80, fontWeight: 800, color: "#ffffff08", lineHeight: 0.8 }}>3</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <RecCard title="PASOS DIARIOS — NEAT" desc="Completar la meta de 8,000 pasos distribuidos a lo largo del día. Sin intensidad cardiovascular alta. El objetivo es mantener el gasto energético basal sin comprometer la recuperación muscular activa." />
          <RecCard title="MOVILIDAD Y ESTIRAMIENTO" desc="Sesión de estiramiento y movilidad articular general. Duración sugerida de 20 a 30 minutos. Enfoque en los grupos musculares trabajados durante los días anteriores de entrenamiento." />
          <RecCard title="HIDRATACIÓN ESTRATÉGICA" desc="Mantener el consumo de 2 a 3 litros de agua a lo largo del día. El día de recuperación es un momento clave para la síntesis proteica, la reparación tisular y la eliminación de desechos metabólicos." />
          <RecCard title="IMPORTANCIA DEL DESCANSO" desc="El cuerpo crece y se adapta durante el reposo, no durante el entrenamiento. Esta sesión es tan importante como cualquier día de carga. Respetar el descanso es respetar el proceso." />
        </div>

        <Footer />
      </div>

    </div>
  );
});

export default PdfDocument;
