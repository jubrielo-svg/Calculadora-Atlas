# Calculadora Atlas — Códice Atlas

> Protocolo de asesoría nutricional y biomecánica con Algoritmo ITHA exclusivo

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/Licencia-Privada-C9A84C)

## ¿Qué es?

**Calculadora Atlas** es una herramienta profesional de planificación nutricional y evaluación del potencial deportivo, desarrollada como parte del sistema **Códice Atlas** por Juan Gabriel López desde Pasto, Colombia.

No es una calculadora genérica — es un sistema integral de 6 pasos que genera configuraciones listas para producir PDFs profesionales de asesoría.

## Características

### 📐 Calculadora Nutricional
- Fórmula **Katch-McArdle** para TMB basada en masa magra
- Cálculo automático de TDEE con 5 niveles de actividad
- Distribución de macronutrientes (proteína 2.6g/kg MM, grasas 1.1g/kg MM)
- Barra visual de distribución calórica

### 🧬 Estimación de % Grasa Corporal — 4 Métodos
| Método | Datos requeridos | Referencia |
|--------|-----------------|------------|
| **Manual** | Ingreso directo | Plicometría, DEXA, bioimpedancia |
| **Deurenberg** | Peso, talla, edad, sexo | Deurenberg et al. (1991) |
| **CUN-BAE** | Peso, talla, edad, sexo | Clínica Universidad de Navarra |
| **US Navy** | Cuello, cintura, cadera | Depto. de Defensa de EE.UU. |

- Clasificación automática (Esencial → Atleta → Fitness → Promedio → Elevado)
- Cálculo de IMC integrado
- Los resultados se transfieren automáticamente al plan nutricional

### 🏔️ Algoritmo ITHA (Exclusivo Códice Atlas)
Sistema propio que integra 4 dimensiones del potencial deportivo:
- **I** — Índice de Adaptación Biológica
- **H** — Coeficiente Hipóxico (ventaja por altitud de entrenamiento)
- **T** — Tensión Alostática Total (estresores no deportivos)
- **A** — Arquitectura Emocional

### 🎯 Modelo de 3 Caminos
Clasifica la trayectoria deportiva basándose en datos objetivos:
- Recreacional · Competitivo · Alto Rendimiento

### 📋 Generador de Configuración
Output JSON listo para generar PDFs con asistente IA, incluyendo el Perfil Códice Atlas completo.

## Tecnologías

- **React 19** + **Vite 8**
- JavaScript ES2024
- Diseño premium con paleta oscura + dorado (Cormorant Garamond + DM Sans)

## Cómo ejecutar

```bash
# Instalar dependencias
npm install

# Modo desarrollo
npm run dev

# Build de producción
npm run build
```

## Estructura

```
src/
├── App.jsx          # Aplicación completa (calculadora + ITHA + UI)
├── App.css          # Estilos del layout
├── index.css        # Variables CSS y estilos base
└── main.jsx         # Punto de entrada
```

## Autor

**Juan Gabriel López**
Bio-Optimización · Códice Atlas · Periodización Descolonizada
Pasto, Colombia · 2026

---

*"La altitud es el primer formador biológico del atleta andino"* — Códice Atlas, Cap. 4
