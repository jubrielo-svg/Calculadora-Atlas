// src/routines.js

// ── BASE DE DATOS DE EJERCICIOS ──────────────────────────────────────────────
const EXERCISES = {
  // Tren Inferior
  squat: { name: "Sentadilla Libre / Hack", reps: { novato: "8-10", intermedio: "6-8", avanzado: "4-6" }, notes: "Descenso controlado, mantener tensión en core." },
  goblet: { name: "Sentadilla Goblet", reps: { novato: "10-12", intermedio: "8-10", avanzado: "8-10" }, notes: "Torso erguido, romper paralelo." },
  leg_press: { name: "Prensa de Piernas", reps: { novato: "10-12", intermedio: "10-12", avanzado: "8-12" }, notes: "No bloquear rodillas, control en excéntrica." },
  hip_thrust: { name: "Hip Thrust", reps: { novato: "12-15", intermedio: "10-12", avanzado: "8-10" }, notes: "Máxima contracción concéntrica (1 seg). Evitar hiperextensión lumbar." },
  rdl: { name: "Peso Muerto Rumano (RDL)", reps: { novato: "10-12", intermedio: "8-10", avanzado: "6-8" }, notes: "Flexión desde la cadera. Rodillas semi-flexionadas." },
  leg_ext: { name: "Extensión Cuádriceps", reps: { novato: "12-15", intermedio: "12-15", avanzado: "10-15" }, notes: "1s de parada isométrica arriba." },
  leg_curl: { name: "Curl Isquiosurales", reps: { novato: "12-15", intermedio: "10-12", avanzado: "10-12" }, notes: "Fase excéntrica de 3 segundos." },
  calf_raise: { name: "Elevación de Talones", reps: { novato: "15-20", intermedio: "12-15", avanzado: "10-15" }, notes: "Pausa en máximo estiramiento." },
  
  // Torso / Empujes
  bench_press: { name: "Press de Banca Plano / Inclinado", reps: { novato: "8-10", intermedio: "6-8", avanzado: "4-8" }, notes: "Retracción escapular firme. Trayectoria controlada." },
  db_press: { name: "Press Mancuernas Inclinado", reps: { novato: "10-12", intermedio: "8-10", avanzado: "8-10" }, notes: "Bajar rozando pecho. Codos a 45°." },
  ohp: { name: "Press Militar / Hombros", reps: { novato: "10-12", intermedio: "8-10", avanzado: "6-8" }, notes: "Core apretado, no arquear zona lumbar excesivamente." },
  lat_raise: { name: "Elevaciones Laterales", reps: { novato: "15-20", intermedio: "12-15", avanzado: "10-15" }, notes: "Focalizar el deltoides medio." },
  push_up: { name: "Flexiones / Push-ups", reps: { novato: "Al fallo-2", intermedio: "Al fallo-1", avanzado: "Al fallo" }, notes: "Codos en 45°, cuerpo en línea recta." },
  tricep_ext: { name: "Extensión Tríceps Polea", reps: { novato: "12-15", intermedio: "10-12", avanzado: "10-15" }, notes: "Codos pegados al cuerpo, bloquear tríceps al final." },

  // Tracciones
  lat_pulldown: { name: "Jalón al Pecho", reps: { novato: "10-12", intermedio: "8-10", avanzado: "8-10" }, notes: "Tirar con la intención de llevar los codos a la cadera." },
  pull_up: { name: "Dominadas / Asistidas", reps: { novato: "Al fallo-2", intermedio: "Al fallo-1", avanzado: "5-8" }, notes: "Rango completo, barbilla sobre barra." },
  row_machine: { name: "Remo en Máquina / Mancuerna", reps: { novato: "10-12", intermedio: "8-10", avanzado: "8-10" }, notes: "Retracción escapular máxima." },
  face_pull: { name: "Face Pulls", reps: { novato: "15-20", intermedio: "12-15", avanzado: "12-15" }, notes: "Foco en deltoides posterior y trapecio." },
  bicep_curl: { name: "Curl de Bíceps", reps: { novato: "12-15", intermedio: "10-12", avanzado: "10-12" }, notes: "Sin balanceo. Excéntrica controlada." },
  
  // Core
  plank: { name: "Plancha Abdominal", reps: { novato: "30-45s", intermedio: "45-60s", avanzado: "60-90s" }, notes: "Contracción máxima de glúteos y abdomen." },
  crunch_cable: { name: "Crunch en Polea", reps: { novato: "12-15", intermedio: "10-12", avanzado: "10-12" }, notes: "Redondear la espalda contrayendo el abdomen." },
};

// ── PLANTILLAS DE DÍAS ───────────────────────────────────────────────────────
const TEMPLATES = {
  lower_glute: {
    title: "Tren Inferior", subtitle: "Enfoque: Glúteo y Cuádriceps",
    pool: ["squat", "hip_thrust", "leg_press", "leg_ext", "calf_raise"]
  },
  lower_ham: {
    title: "Tren Inferior", subtitle: "Enfoque: Isquiosurales y Cadera",
    pool: ["rdl", "leg_curl", "hip_thrust", "squat", "plank"]
  },
  upper_push: {
    title: "Torso - Empujes", subtitle: "Pectoral, Deltoides, Tríceps",
    pool: ["bench_press", "ohp", "db_press", "lat_raise", "tricep_ext"]
  },
  upper_pull: {
    title: "Torso - Tracciones", subtitle: "Espalda, Deltoides Posterior, Bíceps",
    pool: ["pull_up", "lat_pulldown", "row_machine", "face_pull", "bicep_curl"]
  },
  upper_general: {
    title: "Tren Superior", subtitle: "Empujes y Tracciones Horizontales",
    pool: ["lat_pulldown", "db_press", "row_machine", "lat_raise", "bicep_curl"]
  },
  full_body_a: {
    title: "Cuerpo Completo A", subtitle: "Enfoque Biomecánico Global",
    pool: ["squat", "bench_press", "row_machine", "leg_curl", "plank"]
  },
  full_body_b: {
    title: "Cuerpo Completo B", subtitle: "Enfoque Biomecánico Global",
    pool: ["rdl", "lat_pulldown", "ohp", "leg_ext", "bicep_curl"]
  }
};

// ── GENERADOR PRINCIPAL ──────────────────────────────────────────────────────
export function generarRutina({ sexo = "masculino", nivel = "intermedio", frecuencia = "4", riesgo_itha = "Bajo" }) {
  // Ajuste de Pausas por Sexo
  let rest_main = "90-120s";
  let rest_acc = "60-90s";
  if (sexo === "femenino") {
    // Mujeres toleran menos descanso por su perfil de oxidación de grasas y tipos de fibras
    rest_main = "60-90s";
    rest_acc = "45-60s";
  }

  // Ajuste de Series Base (Volumen) por Nivel
  let sets_main = nivel === "novato" ? 2 : (nivel === "avanzado" ? 4 : 3);
  let sets_acc = nivel === "novato" ? 2 : 3;

  // INTERVENCIÓN DEL ITHA (Reducción alostática)
  // Si el riesgo de colapso es ALTO, bajamos el volumen de accesorios para proteger el SNC.
  if (riesgo_itha === "Alto" || riesgo_itha === "Moderado") {
    sets_acc = Math.max(1, sets_acc - 1);
    if (riesgo_itha === "Alto") sets_main = Math.max(2, sets_main - 1);
  }

  // Selección de Distribución según Frecuencia
  const freq = parseInt(frecuencia) || 4;
  let splitOrder = [];
  
  if (freq === 3) {
    splitOrder = ["full_body_a", "descanso", "full_body_b", "descanso", "full_body_a", "descanso", "descanso"];
  } else if (freq === 4) {
    // Para mujeres en 4 días, se da prioridad al tren inferior o se alterna
    if (sexo === "femenino") {
      splitOrder = ["lower_glute", "upper_general", "descanso", "lower_ham", "upper_general", "descanso", "descanso"];
    } else {
      splitOrder = ["upper_push", "lower_glute", "descanso", "upper_pull", "lower_ham", "descanso", "descanso"];
    }
  } else if (freq === 5) {
    if (sexo === "femenino") {
      splitOrder = ["lower_glute", "upper_general", "lower_ham", "upper_general", "lower_glute", "descanso", "descanso"];
    } else {
      splitOrder = ["upper_push", "upper_pull", "lower_glute", "upper_push", "lower_ham", "descanso", "descanso"];
    }
  } else if (freq >= 6) {
    splitOrder = ["upper_push", "lower_glute", "upper_pull", "lower_ham", "upper_push", "lower_glute", "descanso"];
  }

  // Construir los días detallados
  const routineDays = [];
  
  splitOrder.forEach((type, index) => {
    const isRest = type === "descanso";
    
    if (isRest) {
      routineDays.push({
        dayIndex: index + 1,
        isRest: true,
        isRecuperacion: (index === 2 || index === 3), // Si es a mitad de semana, es activa
        title: (index === 2 || index === 3) ? "Recuperación Activa" : "Descanso Total",
        subtitle: (index === 2 || index === 3) ? "Descanso del Sistema Nervioso Central y Mantenimiento del NEAT" : "Reseteo Sistémico y Recuperación"
      });
      return;
    }

    const template = TEMPLATES[type];
    const exercises = template.pool.map((exKey, i) => {
      const ex = EXERCISES[exKey];
      // Ejercicios principales son los 2 primeros, el resto accesorios
      const isMain = i < 2;
      return {
        name: ex.name,
        sets: isMain ? sets_main : sets_acc,
        reps: ex.reps[nivel] || "10-12",
        rest: isMain ? rest_main : rest_acc,
        notes: ex.notes
      };
    });

    routineDays.push({
      dayIndex: index + 1,
      isRest: false,
      title: template.title,
      subtitle: template.subtitle,
      exercises
    });
  });

  return routineDays;
}
