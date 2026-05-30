import { useState, useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import PdfDocument from "./PdfDocument";

const GOLD = "#C9A84C";
const GOLD_DIM = "#6B5520";
const GOLD_LIGHT = "#E2C97E";
const BG = "#090909";
const CARD = "#111111";
const CARD2 = "#161410";
const CARD3 = "#0C0C0A";
const WHITE = "#EDE8DF";
const MUTED = "#7A7060";
const MUTED2 = "#9A9080";
const GREEN = "#4A9E6E";
const GREEN_DIM = "#1A3A28";
const ATLAS = "#8B6FBF";   // color Códice Atlas
const ATLAS_DIM = "#2A1E40";
const ATLAS_LIGHT = "#C4AEFF";

// ── Fórmulas nutricionales ────────────────────────────────
function calcularNutricion({ peso, talla, edad, sexo, grasa_pct, actividad, deficit_pct }) {
  const p = parseFloat(peso), h = parseFloat(talla),
        a = parseFloat(edad), g = parseFloat(grasa_pct), d = parseFloat(deficit_pct);
  if (!p || !h || !a || isNaN(g) || !d) return null;
  const masaGrasa = p * (g / 100);
  const masaMagra = p - masaGrasa;
  const tmb = 370 + 21.6 * masaMagra;
  const factores = { sedentario: 1.2, ligero: 1.375, moderado: 1.55, activo: 1.725, muy_activo: 1.9 };
  const tdee = tmb * (factores[actividad] || 1.375);
  const calorias = Math.round(tdee * (1 - d / 100));
  const proteina = Math.round(masaMagra * 2.6);
  const grasas = Math.round(masaMagra * 1.1);
  const carbs = Math.max(0, Math.round((calorias - proteina * 4 - grasas * 9) / 4));
  return { masaGrasa: masaGrasa.toFixed(1), masaMagra: masaMagra.toFixed(1),
           tmb: Math.round(tmb), tdee: Math.round(tdee), calorias,
           proteina, grasas, carbs, deficit_real: Math.round((1 - calorias / tdee) * 100) };
}

// ── Fórmulas de estimación de % grasa corporal ───────────
const METODOS_GRASA = [
  { value: "manual", label: "Manual", icon: "✎", desc: "Ingreso directo del % de grasa — plicometría, DEXA o bioimpedancia" },
  { value: "deurenberg", label: "Deurenberg", icon: "∑", desc: "Deurenberg et al. (1991) — estima grasa a partir del IMC, edad y sexo biológico" },
  { value: "cun_bae", label: "CUN-BAE", icon: "◈", desc: "Clínica U. de Navarra — Body Adiposity Estimator, mayor precisión que IMC estándar" },
  { value: "navy", label: "US Navy", icon: "⬡", desc: "Departamento de Defensa de EE.UU. — circunferencias de cuello, cintura y cadera" },
];

function calcularGrasaDeurenberg(peso, talla_cm, edad, sexo) {
  const h = talla_cm / 100;
  const imc = peso / (h * h);
  const s = sexo === "masculino" ? 1 : 0;
  const grasa = (1.20 * imc) + (0.23 * edad) - (10.8 * s) - 5.4;
  return { grasa: Math.max(3, grasa), imc };
}

function calcularGrasaCUNBAE(peso, talla_cm, edad, sexo) {
  const h = talla_cm / 100;
  const imc = peso / (h * h);
  const s = sexo === "femenino" ? 1 : 0;
  const grasa = -44.988 + (0.503 * edad) + (10.689 * s) + (3.172 * imc)
    - (0.026 * imc * imc) + (0.181 * imc * s) - (0.02 * imc * edad)
    - (0.005 * imc * imc * s) + (0.00021 * imc * imc * edad);
  return { grasa: Math.max(3, grasa), imc };
}

function calcularGrasaNavy(cintura, cuello, talla_cm, cadera, sexo) {
  if (sexo === "masculino") {
    const grasa = 86.010 * Math.log10(cintura - cuello) - 70.041 * Math.log10(talla_cm) + 36.76;
    return { grasa: Math.max(3, grasa) };
  } else {
    const grasa = 163.205 * Math.log10(cintura + cadera - cuello) - 97.684 * Math.log10(talla_cm) + 78.387;
    return { grasa: Math.max(3, grasa) };
  }
}

function clasificarGrasa(grasa, sexo) {
  const g = parseFloat(grasa);
  if (isNaN(g) || g <= 0) return null;
  const ranges = sexo === "masculino"
    ? [
      { max: 6, label: "Grasa Esencial", color: "#C05A3A" },
      { max: 14, label: "Atleta", color: "#4A9E6E" },
      { max: 18, label: "Fitness", color: "#C9A84C" },
      { max: 25, label: "Promedio", color: "#9A9080" },
      { max: 100, label: "Elevado", color: "#C05A3A" },
    ]
    : [
      { max: 14, label: "Grasa Esencial", color: "#C05A3A" },
      { max: 21, label: "Atleta", color: "#4A9E6E" },
      { max: 25, label: "Fitness", color: "#C9A84C" },
      { max: 32, label: "Promedio", color: "#9A9080" },
      { max: 100, label: "Elevado", color: "#C05A3A" },
    ];
  return ranges.find(r => g <= r.max);
}

// ── Algoritmo ITHA ────────────────────────────────────────
function calcularITHA({ altitud, cargasAlostaticas, trayectoria, masaMagra, grasa_pct }) {
  // I — Índice de Adaptación Biológica (masa magra relativa + composición)
  const mm = parseFloat(masaMagra) || 0;
  const gp = parseFloat(grasa_pct) || 30;
  const I = Math.min(100, (mm / (mm + mm * (gp / 100))) * 100 * 1.1);

  // H — Coeficiente Hipóxico (ventaja por altitud según Códice Atlas)
  const alt = parseFloat(altitud) || 0;
  let H = 1.0;
  if (alt >= 500  && alt < 1200) H = 1.06;
  if (alt >= 1200 && alt < 1800) H = 1.12;
  if (alt >= 1800 && alt < 2500) H = 1.20;
  if (alt >= 2500 && alt < 3200) H = 1.28;
  if (alt >= 3200 && alt < 4000) H = 1.36;
  if (alt >= 4000)               H = 1.42;

  // T — Tensión Alostática Total (suma de cargas no deportivas, 1-3 cada una)
  const T_raw = Object.values(cargasAlostaticas).reduce((s, v) => s + parseInt(v || 1), 0);
  const T_max = Object.keys(cargasAlostaticas).length * 3;
  const T_norm = T_raw / T_max; // 0 → 1 (1 = máxima carga)

  // A — Arquitectura Emocional (inverso de carga alostática = capacidad de gestión)
  const A = 1 - T_norm * 0.7; // mínimo 0.3 incluso con carga máxima

  // ITHA Score (0–100)
  const ITHA_raw = (I * H * A);
  const ITHA = Math.min(100, Math.round(ITHA_raw));

  // Riesgo de colapso competitivo
  let riesgo = "Bajo";
  let riesgoColor = GREEN;
  if (T_norm > 0.6) { riesgo = "Moderado"; riesgoColor = GOLD; }
  if (T_norm > 0.8) { riesgo = "Alto";     riesgoColor = "#C05A3A"; }

  // Trayectoria recomendada basada en ITHA
  let trayectoriaRec = "Recreacional";
  if (ITHA >= 45) trayectoriaRec = "Competitivo — Desarrollo";
  if (ITHA >= 65) trayectoriaRec = "Alto Rendimiento Potencial";

  // Ventaja hipóxica en palabras
  const ventajaTexto = alt >= 1800
    ? `Ventaja documentada — ${alt >= 2500 ? "nivel élite andino" : "nivel significativo"}`
    : alt >= 800 ? "Ventaja incipiente — altitud moderada"
    : "Entrenamiento al nivel del mar";

  return { ITHA, I: Math.round(I), H, T: Math.round(T_norm * 100),
           A: Math.round(A * 100), riesgo, riesgoColor, trayectoriaRec, ventajaTexto,
           altitudVentaja: alt >= 1800 };
}

const steps = ["Calculadora", "Cliente", "Nutrición", "ITHA", "Equipo", "Resumen"];

const inp = {
  background: "#0A0908", border: "1px solid #2A2418", borderRadius: 6,
  color: WHITE, padding: "10px 14px", fontSize: 13, width: "100%",
  outline: "none", fontFamily: "'Cormorant Garamond', Georgia, serif", transition: "border-color 0.2s",
};
const lbl = {
  fontSize: 9.5, letterSpacing: "0.13em", color: GOLD_DIM,
  textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif", marginBottom: 6, display: "block",
};

function Field({ label, value, onChange, placeholder, type = "text", hint, suffix, computed }) {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={lbl}>{label}</label>
      <div style={{ position: "relative" }}>
        <input type={type} value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          placeholder={placeholder} readOnly={computed}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{ ...inp, borderColor: computed ? "#1A1816" : focus ? GOLD : "#2A2418",
            boxShadow: focus && !computed ? `0 0 0 1px ${GOLD}22` : "none",
            paddingRight: suffix ? 44 : 14, color: computed ? MUTED2 : WHITE,
            cursor: computed ? "default" : "text" }}
        />
        {suffix && <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: MUTED, fontFamily: "'DM Sans', sans-serif" }}>{suffix}</span>}
      </div>
      {hint && <span style={{ fontSize: 10, color: MUTED, marginTop: 4, display: "block", fontFamily: "'DM Sans', sans-serif" }}>{hint}</span>}
    </div>
  );
}

function Row({ children }) { return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>{children}</div>; }
function Row3({ children }) { return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0 16px" }}>{children}</div>; }

function Divider({ label, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "22px 0 18px" }}>
      <div style={{ flex: 1, height: 1, background: "#1E1C14" }} />
      <span style={{ fontSize: 9.5, letterSpacing: "0.15em", color: color || GOLD_DIM, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase" }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: "#1E1C14" }} />
    </div>
  );
}

function MacroBar({ proteina, carbs, grasas, calorias }) {
  if (!proteina || !calorias) return null;
  const pP = ((proteina * 4) / calorias * 100).toFixed(0);
  const pC = ((carbs * 4) / calorias * 100).toFixed(0);
  const pG = ((grasas * 9) / calorias * 100).toFixed(0);
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ display: "flex", height: 5, borderRadius: 3, overflow: "hidden", gap: 2, marginBottom: 9 }}>
        <div style={{ flex: pP, background: "#4A9E6E", borderRadius: 3 }} />
        <div style={{ flex: pC, background: GOLD, borderRadius: 3 }} />
        <div style={{ flex: pG, background: "#C07830", borderRadius: 3 }} />
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        {[["Proteína", pP, "#4A9E6E"], ["Carbohidratos", pC, GOLD], ["Grasas", pG, "#C07830"]].map(([n, p, col]) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: col }} />
            <span style={{ fontSize: 9.5, color: MUTED, fontFamily: "'DM Sans', sans-serif" }}>{n} <span style={{ color: MUTED2 }}>{p}%</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultBox({ label, value, sub, accent }) {
  return (
    <div style={{ background: CARD3, border: `1px solid ${accent || "#1E1C14"}22`, borderRadius: 8, padding: "14px 16px", borderTop: `2px solid ${accent || GOLD_DIM}` }}>
      <div style={{ fontSize: 9, color: accent || GOLD_DIM, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 20, color: WHITE, fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: MUTED, marginTop: 5, fontFamily: "'DM Sans', sans-serif" }}>{sub}</div>}
    </div>
  );
}

const actividadOpciones = [
  { value: "sedentario", label: "Sedentario", sub: "Sin ejercicio" },
  { value: "ligero",     label: "Ligero",     sub: "1–3 días/sem" },
  { value: "moderado",   label: "Moderado",   sub: "3–5 días/sem" },
  { value: "activo",     label: "Activo",      sub: "6–7 días/sem" },
  { value: "muy_activo", label: "Muy activo", sub: "Doble sesión" },
];

const CARGAS_CONFIG = [
  { key: "economica",  label: "Carga Económica",       desc: "Dependencia familiar del rendimiento deportivo" },
  { key: "familiar",   label: "Presión Familiar",       desc: "Proyección parental y peso emocional del entorno" },
  { key: "academica",  label: "Carga Académica",        desc: "Exigencia escolar o universitaria simultánea" },
  { key: "social",     label: "Presión Social/Digital", desc: "Expectativas del entorno y redes sociales" },
  { key: "identitaria",label: "Fusión Identitaria",     desc: "Confusión entre identidad personal y resultado deportivo" },
];

const ITHA_LEGEND = [
  { range: "0–35",  label: "Potencial Limitado",            color: MUTED,     desc: "Alta carga alostática o baja adaptación biológica" },
  { range: "36–55", label: "Potencial en Desarrollo",        color: GOLD_DIM,  desc: "Carga gestionable con intervención adecuada" },
  { range: "56–74", label: "Potencial Competitivo",          color: GOLD,      desc: "Condiciones favorables para competencia formal" },
  { range: "75–89", label: "Potencial de Alto Rendimiento",  color: GREEN,     desc: "Perfil biológico-emocional de élite regional" },
  { range: "90–100",label: "Potencial Élite Continental",    color: ATLAS,     desc: "Ventaja hipóxica + arquitectura emocional excepcional" },
];

export default function App() {
  const [step, setStep] = useState(0);
  const [copied, setCopied] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [itha, setItha] = useState(null);

  const [generandoPdf, setGenerandoPdf] = useState(false);
  const pdfRef = useRef(null);

  const [calc, setCalc] = useState({
    nombre_cliente: "", peso: "", talla: "", edad: "", sexo: "femenino",
    grasa_pct: "", actividad: "moderado", deficit_pct: "11",
    metodo_grasa: "manual", cuello: "", cintura: "", cadera: "",
  });

  const [data, setData] = useState({
    nombre: "", objetivo: "", frecuencia: "4", nivel_experiencia: "intermedio",
    grasa_pct: "", masa_magra_kg: "",
    calorias: "", deficit_pct: "", carbs: "", proteina: "", grasas: "",
    agua: "2 a 3", pasos: "8,000",
    altitud: "", trayectoria: "competitivo",
    cargasAlostaticas: { economica: 1, familiar: 1, academica: 1, social: 1, identitaria: 1 },
    director: "Juan Gabriel López",
    especialidades: "Bio-Optimización · Códice Atlas · Periodización Descolonizada",
    algoritmo: "Algoritmo ITHA",
    tiene_nutricionista: false, nutricionista: "", credencial_nutri: "",
  });

  const setC = (k) => (v) => setCalc((d) => ({ ...d, [k]: v }));
  const set  = (k) => (v) => setData((d) => ({ ...d, [k]: v }));
  const setCarga = (k) => (v) => setData((d) => ({ ...d, cargasAlostaticas: { ...d.cargasAlostaticas, [k]: v } }));

  useEffect(() => { setResultado(calcularNutricion(calc)); }, [calc]);

  // Auto-calcular % grasa según fórmula seleccionada
  useEffect(() => {
    if (calc.metodo_grasa === "manual") return;
    const p = parseFloat(calc.peso), h = parseFloat(calc.talla), a = parseFloat(calc.edad);
    if (!p || !h || !a) return;
    let result = null;
    if (calc.metodo_grasa === "deurenberg") {
      result = calcularGrasaDeurenberg(p, h, a, calc.sexo);
    } else if (calc.metodo_grasa === "cun_bae") {
      result = calcularGrasaCUNBAE(p, h, a, calc.sexo);
    } else if (calc.metodo_grasa === "navy") {
      const cin = parseFloat(calc.cintura), cue = parseFloat(calc.cuello), cad = parseFloat(calc.cadera);
      if (!cin || !cue || cin <= cue) return;
      if (calc.sexo === "femenino" && !cad) return;
      result = calcularGrasaNavy(cin, cue, h, cad, calc.sexo);
    }
    if (result && result.grasa > 0 && result.grasa < 70) {
      setCalc(prev => ({ ...prev, grasa_pct: result.grasa.toFixed(1) }));
    }
  }, [calc.metodo_grasa, calc.peso, calc.talla, calc.edad, calc.sexo, calc.cintura, calc.cuello, calc.cadera]);

  const imcCalc = (() => {
    const p = parseFloat(calc.peso), h = parseFloat(calc.talla);
    if (!p || !h) return null;
    const hm = h / 100;
    return (p / (hm * hm)).toFixed(1);
  })();
  const categoriaGrasa = clasificarGrasa(calc.grasa_pct, calc.sexo);

  useEffect(() => {
    if (data.masa_magra_kg && data.altitud !== undefined) {
      setItha(calcularITHA({
        altitud: data.altitud, cargasAlostaticas: data.cargasAlostaticas,
        trayectoria: data.trayectoria, masaMagra: data.masa_magra_kg, grasa_pct: data.grasa_pct,
      }));
    }
  }, [data.altitud, data.cargasAlostaticas, data.trayectoria, data.masa_magra_kg, data.grasa_pct]);

  function aplicarResultado() {
    if (!resultado) return;
    setData((d) => ({
      ...d, grasa_pct: calc.grasa_pct, masa_magra_kg: resultado.masaMagra,
      calorias: String(resultado.calorias), deficit_pct: String(resultado.deficit_real),
      carbs: String(resultado.carbs), proteina: String(resultado.proteina), grasas: String(resultado.grasas),
    }));
    setStep(1);
  }

  const config = {
    cliente: { nombre: calc.nombre_cliente, objetivo: data.objetivo, frecuencia: `${data.frecuencia} sesiones por semana` },
    composicion: { grasa_pct: `${data.grasa_pct}%`, masa_magra_kg: `${data.masa_magra_kg} kg` },
    nutricion: {
      calorias: `${data.calorias} kcal`, deficit_pct: `${data.deficit_pct}% déficit calórico`,
      carbs_g: `${data.carbs}g`, proteina_g: `${data.proteina}g`, grasas_g: `${data.grasas}g`,
      agua_litros: `${data.agua} litros`, pasos_diarios: data.pasos,
    },
    codice_atlas: {
      altitud_entrenamiento: `${data.altitud} m.s.n.m`,
      trayectoria: data.trayectoria,
      cargas_alostaticas: data.cargasAlostaticas,
      indice_itha: itha ? itha.ITHA : "pendiente",
      coeficiente_hipoxia: itha ? itha.H : "pendiente",
      riesgo_colapso: itha ? itha.riesgo : "pendiente",
      trayectoria_recomendada: itha ? itha.trayectoriaRec : "pendiente",
    },
    equipo: {
      director_biomecanica: data.director, especialidades: data.especialidades, algoritmo: data.algoritmo,
      ...(data.tiene_nutricionista && { coach_nutricional: data.nutricionista, credencial: data.credencial_nutri }),
    },
  };

  const configStr = JSON.stringify(config, null, 2);
  const handleCopy = () => { navigator.clipboard.writeText(configStr); setCopied(true); setTimeout(() => setCopied(false), 2200); };

  const canNext = [
    resultado !== null,
    data.nombre && data.objetivo,
    data.grasa_pct && data.calorias && data.carbs && data.proteina && data.grasas,
    data.altitud !== "",
    data.director,
    true,
  ][step];

  const generarPDFOficial = async () => {
    if (!pdfRef.current) return;
    setGenerandoPdf(true);
    try {
      const pdf = new jsPDF("p", "pt", "a4");
      const elements = pdfRef.current.children;
      for (let i = 0; i < elements.length; i++) {
        const canvas = await html2canvas(elements[i], { scale: 2, backgroundColor: "#050505" });
        const imgData = canvas.toDataURL("image/jpeg", 1.0);
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, 0, 595.28, 841.89); // A4 en puntos
      }
      pdf.save(`Plan_Entrenamiento_${calc.nombre_cliente?.replace(/\s+/g, '_') || "Codice_Atlas"}.pdf`);
    } catch (error) {
      console.error(error);
      alert("Error al generar el PDF");
    }
    setGenerandoPdf(false);
  };

  // ── Componente de Slider de carga alostática
  function CargaSlider({ clave, label, desc }) {
    const val = data.cargasAlostaticas[clave];
    const colors = { 1: GREEN, 2: GOLD, 3: "#C05A3A" };
    const texts = { 1: "Baja", 2: "Moderada", 3: "Alta" };
    return (
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
          <label style={{ ...lbl, marginBottom: 0 }}>{label}</label>
          <span style={{ fontSize: 11, color: colors[val], fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{texts[val]}</span>
        </div>
        <div style={{ fontSize: 9.5, color: MUTED, fontFamily: "'DM Sans', sans-serif", marginBottom: 8 }}>{desc}</div>
        <div style={{ display: "flex", gap: 6 }}>
          {[1, 2, 3].map((v) => (
            <button key={v} onClick={() => setCarga(clave)(v)} style={{
              flex: 1, padding: "9px 0", borderRadius: 6,
              background: val === v ? (v === 1 ? "#0E2218" : v === 2 ? "#1E1A0E" : "#1E0E0E") : "#0A0908",
              border: `1px solid ${val === v ? colors[v] : "#2A2418"}`,
              color: val === v ? colors[v] : MUTED, cursor: "pointer",
              fontSize: 11, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
            }}>
              {["Baja", "Moderada", "Alta"][v - 1]}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── Gauge ITHA visual
  function ITHAGauge({ score }) {
    const pct = score / 100;
    const r = 54; const circ = 2 * Math.PI * r;
    const filled = circ * pct;
    let col = MUTED;
    if (score >= 36) col = GOLD_DIM;
    if (score >= 56) col = GOLD;
    if (score >= 75) col = GREEN;
    if (score >= 90) col = ATLAS;
    return (
      <div style={{ position: "relative", width: 130, height: 130, margin: "0 auto" }}>
        <svg width="130" height="130" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="65" cy="65" r={r} fill="none" stroke="#1A1816" strokeWidth="10" />
          <circle cx="65" cy="65" r={r} fill="none" stroke={col} strokeWidth="10"
            strokeDasharray={`${filled} ${circ - filled}`} strokeLinecap="round"
            style={{ transition: "stroke-dasharray 0.8s ease, stroke 0.5s" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 30, color: col, fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 700, lineHeight: 1 }}>{score}</div>
          <div style={{ fontSize: 9, color: MUTED, letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif" }}>ITHA</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: BG, fontFamily: "'DM Sans', sans-serif", padding: "36px 20px 60px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;} input::placeholder{color:#2E2A22;}
        input::-webkit-inner-spin-button{display:none;}
        ::-webkit-scrollbar{width:4px;} ::-webkit-scrollbar-track{background:#0A0A0A;}
        ::-webkit-scrollbar-thumb{background:#2A2418;border-radius:2px;}
      `}</style>

      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 9.5, letterSpacing: "0.22em", color: GOLD_DIM, textTransform: "uppercase", marginBottom: 10, fontFamily: "'DM Sans', sans-serif" }}>
            Protocolo de Asesoría · Códice Atlas
          </div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 34, color: WHITE, fontWeight: 600, margin: 0, lineHeight: 1.1 }}>
            Nueva Planificación
          </h1>
          <div style={{ width: 48, height: 1.5, background: GOLD, margin: "14px auto 0" }} />
        </div>

        {/* Steps */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: 34, overflowX: "auto", gap: 0 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none", minWidth: 0 }}>
              <div onClick={() => i < step && setStep(i)} style={{
                width: 28, height: 28, borderRadius: "50%",
                background: i === step ? (i === 3 ? ATLAS : GOLD) : i < step ? (i === 3 ? ATLAS_DIM : "#1E1A0E") : CARD2,
                border: `1px solid ${i <= step ? (i === 3 ? ATLAS : GOLD) : "#2A2418"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: i < step ? "pointer" : "default", transition: "all 0.3s", flexShrink: 0,
              }}>
                {i < step
                  ? <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke={i === 3 ? ATLAS : GOLD} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  : <span style={{ fontSize: 9.5, color: i === step ? BG : MUTED, fontWeight: 600 }}>{i + 1}</span>
                }
              </div>
              <span style={{ fontSize: 10, color: i === step ? (i === 3 ? ATLAS_LIGHT : GOLD) : i < step ? (i === 3 ? ATLAS : GOLD_DIM) : MUTED, fontWeight: i === step ? 600 : 400, whiteSpace: "nowrap", marginLeft: 7, marginRight: 2 }}>{s}</span>
              {i < steps.length - 1 && <div style={{ flex: 1, height: 1, background: i < step ? GOLD_DIM : "#1E1C14", margin: "0 8px" }} />}
            </div>
          ))}
        </div>

        {/* Card */}
        <div style={{ background: CARD, borderRadius: 14, padding: "34px 34px 30px", border: `1px solid ${step === 3 ? ATLAS_DIM : "#1E1C14"}`, position: "relative", overflow: "hidden", transition: "border-color 0.4s" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: step === 3 ? `linear-gradient(90deg, transparent, ${ATLAS}, transparent)` : `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />

          {/* ══ PASO 0 — Calculadora Nutricional ══ */}
          {step === 0 && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, color: GOLD_DIM, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Paso 1 de 6</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: WHITE, margin: 0, fontWeight: 600 }}>Biometría & Cliente</h2>
                <p style={{ fontSize: 12, color: MUTED, margin: "7px 0 0", lineHeight: 1.6 }}>Ingresa los datos del cliente para comenzar el análisis.</p>
              </div>
              <Row>
                <Field label="Nombre del Cliente" value={calc.nombre_cliente} onChange={setC("nombre_cliente")} placeholder="Ej. Maria José" />
              </Row>
              <Divider label="Datos Antropométricos" />
              <Row>
                <Field label="Peso corporal" value={calc.peso} onChange={setC("peso")} placeholder="0.0" suffix="kg" type="number" />
                <Field label="Talla" value={calc.talla} onChange={setC("talla")} placeholder="0" suffix="cm" type="number" />
              </Row>
              <Row>
                <Field label="Edad" value={calc.edad} onChange={setC("edad")} placeholder="0" suffix="años" type="number" />
                <div style={{ marginBottom: 18 }}>
                  <label style={lbl}>Sexo biológico</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {["femenino", "masculino"].map((s) => (
                      <button key={s} onClick={() => setC("sexo")(s)} style={{ flex: 1, padding: "10px 0", borderRadius: 6, fontSize: 12, fontFamily: "'DM Sans', sans-serif", background: calc.sexo === s ? "#1E1A0E" : "#0A0908", border: `1px solid ${calc.sexo === s ? GOLD : "#2A2418"}`, color: calc.sexo === s ? GOLD_LIGHT : MUTED, cursor: "pointer", transition: "all 0.2s", textTransform: "capitalize" }}>{s}</button>
                    ))}
                  </div>
                </div>
              </Row>
              <Divider label="Estimación de % Grasa Corporal" />
              <div style={{ marginBottom: 20 }}>
                <label style={lbl}>Método de estimación</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                  {METODOS_GRASA.map(({ value, label, icon }) => (
                    <button key={value} onClick={() => { setC("metodo_grasa")(value); if (value === "manual") setC("grasa_pct")(""); }}
                      style={{
                        padding: "10px 6px", borderRadius: 8, cursor: "pointer",
                        background: calc.metodo_grasa === value ? "#1E1A0E" : "#0A0908",
                        border: `1px solid ${calc.metodo_grasa === value ? GOLD : "#2A2418"}`,
                        transition: "all 0.25s", textAlign: "center",
                      }}>
                      <div style={{ fontSize: 15, marginBottom: 3, opacity: calc.metodo_grasa === value ? 1 : 0.35, transition: "opacity 0.2s", lineHeight: 1 }}>{icon}</div>
                      <div style={{ fontSize: 10, color: calc.metodo_grasa === value ? GOLD_LIGHT : MUTED2, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{label}</div>
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: 8, padding: "8px 12px", background: "#0A0908", borderRadius: 6, border: "1px solid #1A1816" }}>
                  <span style={{ fontSize: 10, color: MUTED, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>
                    {METODOS_GRASA.find(m => m.value === calc.metodo_grasa)?.desc}
                  </span>
                </div>
              </div>
              {calc.metodo_grasa === "navy" && (
                <div style={{ marginBottom: 4 }}>
                  <div style={{ padding: "9px 14px", background: "#0E0E08", border: `1px solid ${GOLD}22`, borderRadius: 7, marginBottom: 14, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 13 }}>📏</span>
                    <span style={{ fontSize: 10.5, color: MUTED2, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>
                      Mide las circunferencias con cinta métrica sin comprimir la piel
                    </span>
                  </div>
                  {calc.sexo === "femenino" ? (
                    <Row3>
                      <Field label="Cuello" value={calc.cuello} onChange={setC("cuello")} placeholder="0" suffix="cm" type="number" hint="Debajo de la nuez" />
                      <Field label="Cintura" value={calc.cintura} onChange={setC("cintura")} placeholder="0" suffix="cm" type="number" hint="Nivel del ombligo" />
                      <Field label="Cadera" value={calc.cadera} onChange={setC("cadera")} placeholder="0" suffix="cm" type="number" hint="Punto más ancho" />
                    </Row3>
                  ) : (
                    <Row>
                      <Field label="Cuello" value={calc.cuello} onChange={setC("cuello")} placeholder="0" suffix="cm" type="number" hint="Debajo de la nuez de Adán" />
                      <Field label="Cintura" value={calc.cintura} onChange={setC("cintura")} placeholder="0" suffix="cm" type="number" hint="Nivel del ombligo" />
                    </Row>
                  )}
                </div>
              )}
              <Row>
                <Field label="% Grasa corporal" value={calc.grasa_pct}
                  onChange={calc.metodo_grasa === "manual" ? setC("grasa_pct") : undefined}
                  placeholder="0.0" suffix="%" type="number"
                  computed={calc.metodo_grasa !== "manual"}
                  hint={calc.metodo_grasa === "manual" ? "Plicometría, DEXA o bioimpedancia" : `Calculado · ${METODOS_GRASA.find(m => m.value === calc.metodo_grasa)?.label}`} />
                <Field label="Déficit calórico" value={calc.deficit_pct} onChange={setC("deficit_pct")} placeholder="11" suffix="%" type="number" hint="10–15% para recomposición" />
              </Row>
              {categoriaGrasa && calc.grasa_pct && (
                <div style={{ marginBottom: 16, padding: "10px 14px", background: "#0A0908", borderRadius: 8, border: `1px solid ${categoriaGrasa.color}33`, display: "flex", alignItems: "center", gap: 10, transition: "all 0.3s" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: categoriaGrasa.color, boxShadow: `0 0 8px ${categoriaGrasa.color}55`, flexShrink: 0, transition: "all 0.3s" }} />
                  <span style={{ fontSize: 11, color: categoriaGrasa.color, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", transition: "color 0.3s" }}>
                    {categoriaGrasa.label}
                  </span>
                  <span style={{ fontSize: 10, color: MUTED, fontFamily: "'DM Sans', sans-serif" }}>
                    — {calc.grasa_pct}% ({calc.sexo})
                  </span>
                  {imcCalc && calc.metodo_grasa !== "manual" && (
                    <span style={{ fontSize: 10, color: MUTED, fontFamily: "'DM Sans', sans-serif", marginLeft: "auto" }}>
                      IMC {imcCalc}
                    </span>
                  )}
                </div>
              )}
              <Divider label="Actividad Física" />
              <div style={{ marginBottom: 18 }}>
                <label style={lbl}>Nivel de actividad física</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
                  {actividadOpciones.map(({ value, label, sub }) => (
                    <button key={value} onClick={() => setC("actividad")(value)} style={{ padding: "9px 4px", borderRadius: 7, cursor: "pointer", background: calc.actividad === value ? "#1E1A0E" : "#0A0908", border: `1px solid ${calc.actividad === value ? GOLD : "#2A2418"}`, transition: "all 0.2s" }}>
                      <div style={{ fontSize: 10, color: calc.actividad === value ? GOLD_LIGHT : MUTED2, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{label}</div>
                      <div style={{ fontSize: 8.5, color: MUTED, marginTop: 3, fontFamily: "'DM Sans', sans-serif" }}>{sub}</div>
                    </button>
                  ))}
                </div>
              </div>
              {resultado ? (
                <div style={{ marginTop: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: GREEN }} />
                    <span style={{ fontSize: 10, color: GREEN, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>Resultados calculados</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
                    <ResultBox label="Masa Magra" value={`${resultado.masaMagra} kg`} sub={`${resultado.masaGrasa} kg grasa`} accent={GOLD} />
                    <ResultBox label="TMB Katch-McArdle" value={`${resultado.tmb} kcal`} sub="Metabolismo basal" accent={GOLD_DIM} />
                    <ResultBox label="TDEE" value={`${resultado.tdee} kcal`} sub="Mantenimiento total" accent={GOLD_DIM} />
                  </div>
                  <div style={{ background: "#0C0E0A", border: `1px solid ${GREEN}33`, borderRadius: 10, padding: "16px 18px", borderTop: `2px solid ${GREEN}` }}>
                    <div style={{ fontSize: 9.5, color: GREEN, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12, fontFamily: "'DM Sans', sans-serif" }}>
                      Objetivo con {resultado.deficit_real}% de déficit — {resultado.calorias} kcal/día
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                      {[["Proteína", resultado.proteina, "g", "#4A9E6E", `${resultado.proteina * 4} kcal · 2.6g/kg MM`],
                        ["Carbohidratos", resultado.carbs, "g", GOLD, `${resultado.carbs * 4} kcal · energía`],
                        ["Grasas", resultado.grasas, "g", "#C07830", `${resultado.grasas * 9} kcal · 1.1g/kg MM`]
                      ].map(([n, v, u, col, hint]) => (
                        <div key={n}>
                          <div style={{ fontSize: 9, color: col, textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>{n}</div>
                          <div style={{ fontSize: 24, color: WHITE, fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 700, lineHeight: 1 }}>{v}<span style={{ fontSize: 12, color: MUTED, marginLeft: 2 }}>{u}</span></div>
                          <div style={{ fontSize: 9, color: MUTED, marginTop: 4, fontFamily: "'DM Sans', sans-serif" }}>{hint}</div>
                        </div>
                      ))}
                    </div>
                    <MacroBar proteina={resultado.proteina} carbs={resultado.carbs} grasas={resultado.grasas} calorias={resultado.calorias} />
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 18, padding: "16px", background: CARD3, borderRadius: 8, border: "1px dashed #1E1C14", textAlign: "center" }}>
                  <span style={{ fontSize: 12, color: MUTED, fontStyle: "italic" }}>Los resultados aparecerán aquí al ingresar los datos</span>
                </div>
              )}
            </div>
          )}

          {/* ══ PASO 1 — Cliente ══ */}
          {step === 1 && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, color: GOLD_DIM, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Paso 2 de 6</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: WHITE, margin: 0, fontWeight: 600 }}>Datos del Cliente</h2>
              </div>
              <Divider label="Identificación" />
              <Field label="Nombre completo" value={data.nombre} onChange={set("nombre")} placeholder="" />
              <Field label="Objetivo principal" value={data.objetivo} onChange={set("objetivo")} placeholder="ej. Pérdida de grasa y recomposición corporal" />
              <div style={{ marginBottom: 18 }}>
                <label style={lbl}>Nivel de Experiencia</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {[
                    { v: "novato", t: "Novato" },
                    { v: "intermedio", t: "Intermedio" },
                    { v: "avanzado", t: "Avanzado" }
                  ].map(({ v, t }) => (
                    <button key={v} onClick={() => set("nivel_experiencia")(v)} style={{ flex: 1, padding: "10px 0", borderRadius: 6, fontSize: 12, fontFamily: "'DM Sans', sans-serif", background: data.nivel_experiencia === v ? "#1E1A0E" : "#0A0908", border: `1px solid ${data.nivel_experiencia === v ? GOLD : "#2A2418"}`, color: data.nivel_experiencia === v ? GOLD_LIGHT : MUTED, cursor: "pointer", transition: "all 0.2s" }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={lbl}>Días de Entrenamiento por Semana</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {[3, 4, 5, 6].map((d) => (
                    <button key={d} onClick={() => set("frecuencia")(d.toString())} style={{ flex: 1, padding: "10px 0", borderRadius: 6, fontSize: 14, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", background: data.frecuencia === d.toString() ? "#1E1A0E" : "#0A0908", border: `1px solid ${data.frecuencia === d.toString() ? GOLD : "#2A2418"}`, color: data.frecuencia === d.toString() ? GOLD_LIGHT : MUTED, cursor: "pointer", transition: "all 0.2s" }}>
                      {d} Días
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ PASO 2 — Nutrición ══ */}
          {step === 2 && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: GOLD_DIM, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Paso 3 de 6</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: WHITE, margin: 0, fontWeight: 600 }}>Datos Nutricionales</h2>
                <div style={{ marginTop: 10, padding: "9px 14px", background: GREEN_DIM, border: `1px solid ${GREEN}44`, borderRadius: 7, display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: GREEN, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: GREEN, fontFamily: "'DM Sans', sans-serif" }}>Pre-calculados — ajusta si es necesario</span>
                </div>
              </div>
              <Divider label="Composición Corporal" />
              <Row>
                <Field label="% Grasa corporal" value={data.grasa_pct} onChange={set("grasa_pct")} suffix="%" />
                <Field label="Masa magra" value={data.masa_magra_kg} onChange={set("masa_magra_kg")} suffix="kg" />
              </Row>
              <Divider label="Presupuesto Calórico" />
              <Row>
                <Field label="Calorías objetivo" value={data.calorias} onChange={set("calorias")} suffix="kcal" />
                <Field label="Déficit calórico" value={data.deficit_pct} onChange={set("deficit_pct")} suffix="%" />
              </Row>
              <Divider label="Macronutrientes" />
              <Row3>
                <Field label="Carbohidratos" value={data.carbs} onChange={set("carbs")} suffix="g" />
                <Field label="Proteína" value={data.proteina} onChange={set("proteina")} suffix="g" />
                <Field label="Grasas" value={data.grasas} onChange={set("grasas")} suffix="g" />
              </Row3>
              {data.calorias && data.carbs && data.proteina && data.grasas && (
                <div style={{ background: CARD3, border: "1px solid #1E1C14", borderRadius: 8, padding: "12px 16px", marginBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 10, color: MUTED, fontFamily: "'DM Sans', sans-serif" }}>Total calculado</span>
                    <span style={{ fontSize: 13, color: (() => { const t = parseInt(data.carbs)*4+parseInt(data.proteina)*4+parseInt(data.grasas)*9; return Math.abs(t-parseInt(data.calorias)) < 20 ? GREEN : GOLD; })(), fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600 }}>
                      {parseInt(data.carbs)*4+parseInt(data.proteina)*4+parseInt(data.grasas)*9} kcal
                    </span>
                  </div>
                  <MacroBar proteina={parseInt(data.proteina)} carbs={parseInt(data.carbs)} grasas={parseInt(data.grasas)} calorias={parseInt(data.calorias)} />
                </div>
              )}
              <Divider label="Hábitos de Soporte" />
              <Row>
                <Field label="Agua diaria" value={data.agua} onChange={set("agua")} suffix="L" />
                <Field label="Pasos diarios" value={data.pasos} onChange={set("pasos")} />
              </Row>
            </div>
          )}

          {/* ══ PASO 3 — ALGORITMO ITHA ══ */}
          {step === 3 && (
            <div>
              <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 11, color: ATLAS, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Paso 4 de 6 · Exclusivo Códice Atlas</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: WHITE, margin: 0, fontWeight: 600 }}>Algoritmo ITHA</h2>
                <p style={{ fontSize: 12, color: MUTED, margin: "7px 0 0", lineHeight: 1.6 }}>
                  Índice integrador de potencial real del atleta. Cruza adaptación biológica, ventaja hipóxica, tensión alostática y arquitectura emocional — metodología exclusiva del Códice Atlas.
                </p>
              </div>

              {/* Altitud */}
              <Divider label="Entorno de Entrenamiento" color={ATLAS} />
              <Field label="Altitud de entrenamiento" value={data.altitud} onChange={set("altitud")} placeholder="ej. 2650" suffix="m.s.n.m" type="number" hint="La altitud es el primer formador biológico del atleta andino — Códice Atlas, Cap. 4" />

              {/* Trayectoria */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ ...lbl, color: ATLAS }}>TRAYECTORIA DEPORTIVA — MODELO DE 3 CAMINOS</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {[
                    { v: "recreacional", t: "Recreacional", s: "Salud e integración social" },
                    { v: "competitivo",  t: "Competitivo",  s: "Desafío y rendimiento formal" },
                    { v: "alto_rendimiento", t: "Alto Rendimiento", s: "Potencial élite documentado" },
                  ].map(({ v, t, s }) => (
                    <button key={v} onClick={() => set("trayectoria")(v)} style={{ padding: "12px 8px", borderRadius: 8, cursor: "pointer", background: data.trayectoria === v ? ATLAS_DIM : "#0A0908", border: `1px solid ${data.trayectoria === v ? ATLAS : "#2A2418"}`, transition: "all 0.2s" }}>
                      <div style={{ fontSize: 11, color: data.trayectoria === v ? ATLAS_LIGHT : MUTED2, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>{t}</div>
                      <div style={{ fontSize: 9.5, color: MUTED, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.4 }}>{s}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cargas alostáticas */}
              <Divider label="Carga Alostática Total — Factores No Deportivos" color={ATLAS} />
              <p style={{ fontSize: 11, color: MUTED, marginBottom: 18, lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
                Los estresores no deportivos consumen el glucógeno del sistema nervioso antes del arranque. Evalúa con honestidad clínica, no con juicio moral.
              </p>
              {CARGAS_CONFIG.map(({ key, label, desc }) => (
                <CargaSlider key={key} clave={key} label={label} desc={desc} />
              ))}

              {/* Resultado ITHA */}
              {itha && (
                <div style={{ marginTop: 28 }}>
                  <Divider label="Índice ITHA — Resultado" color={ATLAS} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 20, alignItems: "center" }}>
                    <ITHAGauge score={itha.ITHA} />
                    <div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                        {[
                          { l: "Adaptación Biológica (I)", v: `${itha.I}%` },
                          { l: `Coeficiente Hipóxico (H)  ×${itha.H}`, v: itha.ventajaTexto },
                          { l: "Tensión Alostática (T)", v: `${itha.T}%` },
                          { l: "Arquitectura Emocional (A)", v: `${itha.A}%` },
                        ].map(({ l, v }) => (
                          <div key={l} style={{ background: CARD3, borderRadius: 6, padding: "10px 12px", border: "1px solid #1A1816" }}>
                            <div style={{ fontSize: 8.5, color: ATLAS, letterSpacing: "0.08em", fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>{l}</div>
                            <div style={{ fontSize: 11, color: MUTED2, fontFamily: "'DM Sans', sans-serif" }}>{v}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ background: ATLAS_DIM, border: `1px solid ${ATLAS}44`, borderRadius: 8, padding: "12px 14px" }}>
                        <div style={{ fontSize: 9, color: ATLAS, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif", marginBottom: 6 }}>Trayectoria recomendada por ITHA</div>
                        <div style={{ fontSize: 13, color: WHITE, fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600 }}>{itha.trayectoriaRec}</div>
                        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ fontSize: 9, color: MUTED, fontFamily: "'DM Sans', sans-serif" }}>Riesgo de colapso competitivo:</div>
                          <span style={{ fontSize: 10, color: itha.riesgoColor, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{itha.riesgo}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Leyenda */}
                  <div style={{ marginTop: 18, background: CARD3, border: "1px solid #1A1816", borderRadius: 8, padding: "14px 16px" }}>
                    <div style={{ fontSize: 9.5, color: ATLAS, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12, fontFamily: "'DM Sans', sans-serif" }}>Escala ITHA — Códice Atlas</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                      {ITHA_LEGEND.map(({ range, label, color, desc }) => (
                        <div key={range} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 32, fontSize: 9, color, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", flexShrink: 0 }}>{range}</div>
                          <div style={{ width: 5, height: 5, borderRadius: "50%", background: color, flexShrink: 0 }} />
                          <div>
                            <span style={{ fontSize: 10, color, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
                            <span style={{ fontSize: 9.5, color: MUTED, marginLeft: 8, fontFamily: "'DM Sans', sans-serif" }}>{desc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══ PASO 4 — Equipo ══ */}
          {step === 4 && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, color: GOLD_DIM, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Paso 5 de 6</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: WHITE, margin: 0, fontWeight: 600 }}>Equipo Profesional</h2>
              </div>
              <Divider label="Dirección Biomecánica" />
              <Field label="Nombre del director" value={data.director} onChange={set("director")} />
              <Field label="Especialidades" value={data.especialidades} onChange={set("especialidades")} />
              <Field label="Algoritmo / Sistema" value={data.algoritmo} onChange={set("algoritmo")} />
              <Divider label="Coach Nutricional / Dietista" />
              <div style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => set("tiene_nutricionista")(!data.tiene_nutricionista)}>
                  <div style={{ width: 38, height: 22, borderRadius: 11, background: data.tiene_nutricionista ? GOLD : "#1A1816", border: `1px solid ${data.tiene_nutricionista ? GOLD : "#2A2418"}`, position: "relative", transition: "all 0.2s", flexShrink: 0 }}>
                    <div style={{ width: 16, height: 16, borderRadius: "50%", background: data.tiene_nutricionista ? BG : MUTED, position: "absolute", top: 2, left: data.tiene_nutricionista ? 18 : 2, transition: "left 0.2s" }} />
                  </div>
                  <span style={{ fontSize: 12, color: MUTED2, fontFamily: "'DM Sans', sans-serif" }}>Incluir coach nutricional o dietista</span>
                </div>
              </div>
              {data.tiene_nutricionista && (
                <Row>
                  <Field label="Nombre" value={data.nutricionista} onChange={set("nutricionista")} placeholder="Nombre completo" />
                  <Field label="Credencial" value={data.credencial_nutri} onChange={set("credencial_nutri")} placeholder="ISSA, RD, ND..." />
                </Row>
              )}
            </div>
          )}
          {/* ══ PASO 5 — Resumen y PDF ══ */}
          {step === 5 && (
            <div>
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 11, color: GOLD_DIM, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Paso 6 de 6</div>
                <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: WHITE, margin: 0, fontWeight: 600 }}>Entrega Final</h2>
                <p style={{ fontSize: 12, color: MUTED, margin: "7px 0 0", lineHeight: 1.6 }}>Genera el PDF con el diseño exclusivo del Códice Atlas para entregarlo al cliente.</p>
              </div>

              <div style={{ background: "#0A0908", border: `1px solid ${GOLD}44`, padding: 30, borderRadius: 12, marginBottom: 20, textAlign: "center" }}>
                <h3 style={{ margin: "0 0 10px 0", color: GOLD, fontSize: 18, fontFamily: "'Cormorant Garamond', serif" }}>
                  Protocolo Listo para {calc.nombre_cliente || "el Cliente"}
                </h3>
                <p style={{ margin: "0 0 25px 0", fontSize: 12, color: MUTED, lineHeight: 1.5 }}>
                  Todos los datos biomecánicos y nutricionales han sido procesados. <br/>
                  Haz clic abajo para descargar el documento PDF final.
                </p>
                
                <button onClick={generarPDFOficial} disabled={generandoPdf}
                  style={{
                    background: generandoPdf ? "#333" : GOLD, color: generandoPdf ? "#888" : "#000",
                    border: "none", padding: "16px 32px", borderRadius: 30,
                    fontSize: 15, fontWeight: 800, cursor: generandoPdf ? "wait" : "pointer",
                    fontFamily: "'DM Sans', sans-serif", display: "inline-flex", alignItems: "center", gap: 10,
                    boxShadow: generandoPdf ? "none" : `0 4px 20px ${GOLD}55`, transition: "all 0.3s"
                  }}>
                  {generandoPdf ? "⏳ Generando Documento..." : "📄 Descargar Plan de Entrenamiento (PDF)"}
                </button>
                <div style={{ fontSize: 10, color: MUTED, marginTop: 15 }}>
                  El PDF incluirá las rutinas y el perfil nutricional con diseño premium.
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, gap: 12 }}>
          <button onClick={() => step > 0 && setStep((s) => s - 1)} disabled={step === 0} style={{ background: "transparent", border: `1px solid ${step === 0 ? "#1A1816" : "#2A2418"}`, borderRadius: 8, padding: "11px 28px", fontSize: 13, color: step === 0 ? "#2A2418" : MUTED, cursor: step === 0 ? "default" : "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>
            ← Atrás
          </button>

          {step === 0
            ? <button onClick={aplicarResultado} disabled={!resultado} style={{ background: resultado ? GOLD : "#1A1816", border: "none", borderRadius: 8, padding: "11px 30px", fontSize: 13, fontWeight: 600, color: resultado ? BG : "#3A3530", cursor: resultado ? "pointer" : "default", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>Aplicar y continuar →</button>
            : step < 5
              ? <button onClick={() => canNext && setStep((s) => s + 1)} style={{ background: canNext ? (step === 3 ? ATLAS : GOLD) : "#1A1816", border: "none", borderRadius: 8, padding: "11px 30px", fontSize: 13, fontWeight: 600, color: canNext ? BG : "#3A3530", cursor: canNext ? "pointer" : "default", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>Continuar →</button>
              : <button onClick={generarPDFOficial} disabled={generandoPdf} style={{ background: generandoPdf ? "#333" : GOLD, border: "none", borderRadius: 8, padding: "11px 30px", fontSize: 13, fontWeight: 600, color: generandoPdf ? "#888" : BG, cursor: generandoPdf ? "wait" : "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>
                  {generandoPdf ? "Generando..." : "Descargar PDF"}
                </button>
          }
        </div>
        <PdfDocument ref={pdfRef} data={data} calc={calc} itha={itha} />

        <div style={{ textAlign: "center", marginTop: 30, fontSize: 9.5, color: "#3A3530", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif" }}>
          Códice Atlas  ·  by Juan Gabriel López  ·  Pasto, Colombia  ·  2026
        </div>
      </div>
    </div>
  );
}