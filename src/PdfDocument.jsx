import React, { useMemo } from 'react';
import { generarRutina } from './routines';

const GOLD = "#C9A84C";
const GOLD_LIGHT = "#E8D080";
const DARK = "#050505";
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

const PdfDocument = React.forwardRef(({ data, calc, itha }, ref) => {
  const clientName = data.nombre_cliente || data.nombre || "CLIENTE CÓDICE";

  // Generar rutina dinámicamente basada en el input del usuario
  const routine = useMemo(() => {
    return generarRutina({
      sexo: calc.sexo,
      nivel: data.nivel_experiencia || "intermedio",
      frecuencia: data.frecuencia || "4",
      riesgo_itha: itha?.riesgo || "Bajo"
    });
  }, [calc.sexo, data.nivel_experiencia, data.frecuencia, itha?.riesgo]);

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
          {routine.length} sesiones semanales generadas algorítmicamente
        </h2>

        {/* Tarjetas de Distribución Dinámicas */}
        <div style={{ borderTop: `2px solid ${GOLD}44`, paddingTop: 30, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 15, marginBottom: 30 }}>
          {routine.map((day, idx) => {
            const isRest = day.isRest;
            const borderColor = isRest ? (day.isRecuperacion ? "#4A9E6E" : "#7B5C9E") : GOLD;
            return (
              <div key={idx} style={{ background: "#111", padding: 20, borderRadius: 6, borderBottom: `3px solid ${borderColor}` }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#333", marginBottom: 10, lineHeight: 1 }}>{day.dayIndex}</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#fff", letterSpacing: 1, marginBottom: 4 }}>
                  {isRest ? (day.isRecuperacion ? "RECUPERACIÓN" : "DESCANSO") : day.title.toUpperCase()}
                </div>
                <div style={{ fontSize: 9, color: MUTED, lineHeight: 1.2 }}>{day.subtitle}</div>
              </div>
            );
          })}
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
              ITHA {itha?.ITHA || 0}
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 15 }}>Adaptación Biológica: {itha?.I || 0}</div>
            
            <div style={{ display: "flex", gap: 15 }}>
              <div><div style={{ fontSize: 10, color: MUTED }}>MASA MAGRA</div><div style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>{data.masa_magra_kg || 0}kg</div></div>
              <div><div style={{ fontSize: 10, color: MUTED }}>% GRASA</div><div style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>{calc.grasa_pct || 0}%</div></div>
            </div>
          </div>
        </div>

        <Footer />
      </div>

      {/* RENDERIZADO DINÁMICO DE DÍAS DE ENTRENAMIENTO Y RECUPERACIÓN */}
      {routine.map((day, idx) => {
        if (day.isRest) {
          if (day.isRecuperacion) {
            return (
              <div key={idx} style={pageStyle}>
                <div style={{ marginBottom: 40, borderBottom: `1px solid #4A9E6E44`, paddingBottom: 15 }}>
                  <div style={{ fontSize: 10, color: "#4A9E6E", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>
                    DÍA {day.dayIndex} · MESOCICLO 1 · {clientName}
                  </div>
                  <h1 style={{ margin: 0, fontSize: 32, fontWeight: 600, color: "#fff", fontFamily: "'Cormorant Garamond', serif", letterSpacing: "-0.5px" }}>
                    {day.title}
                  </h1>
                  <h2 style={{ margin: "5px 0 0 0", fontSize: 14, fontWeight: 400, color: MUTED, fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif" }}>
                    {day.subtitle}
                  </h2>
                  <div style={{ position: "absolute", top: 50, right: 50, fontSize: 80, fontWeight: 800, color: "#ffffff08", lineHeight: 0.8 }}>{day.dayIndex}</div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <RecCard title="PASOS DIARIOS — NEAT" desc="Completar la meta de 8,000 pasos distribuidos a lo largo del día. Sin intensidad cardiovascular alta. El objetivo es mantener el gasto energético basal sin comprometer la recuperación muscular activa." />
                  <RecCard title="MOVILIDAD Y ESTIRAMIENTO" desc="Sesión de estiramiento y movilidad articular general. Duración sugerida de 20 a 30 minutos. Enfoque en los grupos musculares trabajados durante los días anteriores." />
                  <RecCard title="HIDRATACIÓN ESTRATÉGICA" desc="Mantener el consumo de 2 a 3 litros de agua a lo largo del día. El día de recuperación es clave para la síntesis proteica y eliminación de desechos metabólicos." />
                </div>
                <Footer />
              </div>
            );
          }
          // Si es Descanso Total (no recuperación activa), no imprimimos página para ahorrar hojas del PDF.
          return null;
        }

        // Página de Entrenamiento (Día de Carga)
        return (
          <div key={idx} style={pageStyle}>
            <Header day={`DÍA ${day.dayIndex}`} title={day.title} subtitle={day.subtitle} clientName={clientName} />
            <TrainingTable exercises={day.exercises} />
            <Footer />
          </div>
        );
      })}

    </div>
  );
});

export default PdfDocument;
