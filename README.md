# De una · Simulador Operativo BPM

Prototipo académico app-first (clon de **De una** de Banco Pichincha) con **Simulador Operativo BPM** de 3 carriles y 6 decisiones para el proceso *"Creación y desarrollo de la aplicación móvil 'De una' de Banco Pichincha"*.

> **Aviso académico:** Simulación académica con datos ficticios y persistencia local en `localStorage`. No representa un sistema bancario real ni procedimientos oficiales.

## Estructura (Lista para GitHub Pages / Netlify)
```text
deuna-bpm-simulator/
├── index.html          # Shell principal app-first + navegación por 4 pestañas
├── styles.css          # Sistema visual De una + paleta TikZ BPM
├── js/
│   ├── data.js         # Roles, nodos TikZ, aristas, 4 expedientes y billetera demo
│   ├── bpm-engine.js   # Máquina de estados, bloqueo por rol y 5 reglas obligatorias
│   └── app.js          # Renderizado de vistas, SVG interactivo, filtros, KPIs e IA
└── README.md
```

Sin dependencias externas ni compilación: sube la carpeta a **GitHub Pages** o **Netlify** directamente.

## Perfiles ficticios de prueba

### 1. Usuario App Móvil ("De una")
- **Nombre:** Carlos Mendoza · **Edad:** 32 años · **Ciudad:** Quito
- **Perfil:** Profesional independiente · Ingresos medios · Soltero
- **Enfoque:** Móvil, rápido y seguro (pagos QR, transferencias P2P y alertas con supervisión humana)

### 2. Expedientes BPM precargados
| Código | Iniciativa | Estado inicial | Nivel / Nodo actual | Rol requerido |
| :--- | :--- | :--- | :--- | :--- |
| `EXP-2026-01` | Pago QR Interoperable v4.2 | En curso | Nivel 3 · Ejecutar pruebas | `Calidad / QA` |
| `EXP-2026-02` | Cobros NFC Tap-to-Pay | En corrección | Nivel 2 · Corregir prototipo | `Diseño` |
| `EXP-2026-03` | Microcrédito Express De una | En curso | Nivel 1 · ¿Presupuesto aprobado? | `Gerencia` |
| `EXP-2026-04` | Billetera Base & Recargas v4.0 | Publicado | Nivel 3 · FIN: APLICACIÓN DISPONIBLE | `Operaciones` |

### 3. Reglas de negocio validadas
1. Viabilidad y presupuesto aprobados antes de iniciar Nivel 2.
2. Diseño UX/UI aprobado antes de programar y desarrollar.
3. Requisitos funcionales cumplidos antes de Seguridad.
4. Cero vulnerabilidades críticas (`0`) para aprobar Seguridad y publicar.
5. Pruebas QA satisfactorias antes de publicar en Producción.
