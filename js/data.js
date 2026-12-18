/* ==========================================================================
   DE UNA · SIMULADOR OPERATIVO BPM — DATA & INITIAL STATE
   Prototipo académico · Persistencia localStorage
   ========================================================================== */

window.DEUNA_STORAGE_KEY = 'deuna_bpm_sim_v1';

window.BPM_ROLES = [
  { id: 'Área solicitante', short: 'Solicitante', lane: 1, color: '#14375F' },
  { id: 'Gerencia', short: 'Gerencia', lane: 1, color: '#0F4C81' },
  { id: 'Análisis de sistemas', short: 'Sistemas', lane: 2, color: '#1D6FA5' },
  { id: 'Diseño', short: 'Diseño', lane: 2, color: '#6B4EFF' },
  { id: 'Tecnología', short: 'Tecnología', lane: 2, color: '#0077B6' },
  { id: 'Seguridad informática', short: 'Seguridad', lane: 3, color: '#B45309' },
  { id: 'Calidad / QA', short: 'QA', lane: 3, color: '#0F766E' },
  { id: 'Operaciones', short: 'Operaciones', lane: 3, color: '#15803D' }
];

window.BPM_LANES = [
  { id: 1, code: 'Nivel 1', name: 'Carril 1 · Estratégico', y: 10, h: 190 },
  { id: 2, code: 'Nivel 2', name: 'Carril 2 · Táctico', y: 210, h: 190 },
  { id: 3, code: 'Nivel 3', name: 'Carril 3 · Operativo', y: 410, h: 210 }
];

/* Coordinates inside 1140 x 630 TikZ logical canvas */
window.BPM_NODES = {
  n_start: {
    id: 'n_start',
    lane: 1,
    type: 'start',
    label: 'Inicio',
    role: 'Área solicitante',
    x: 92, y: 82, w: 66, h: 40,
    fields: [],
    checks: []
  },
  n_need: {
    id: 'n_need',
    lane: 1,
    type: 'task',
    label: 'Identificar necesidad',
    role: 'Área solicitante',
    x: 205, y: 82, w: 128, h: 52,
    fields: [
      { key: 'objetivo', label: 'Objetivo funcional', type: 'text', placeholder: 'Ej. Pago QR interoperable', required: true },
      { key: 'segmento', label: 'Segmento objetivo', type: 'text', placeholder: 'Ej. Independientes Quito', required: true }
    ],
    checks: [
      { key: 'chk_demanda', label: 'Necesidad de usuario validada' },
      { key: 'chk_alineacion', label: 'Alineado a estrategia De una' }
    ],
    next: 'd_viable'
  },
  d_viable: {
    id: 'd_viable',
    lane: 1,
    type: 'decision',
    label: '¿Proyecto viable?',
    role: 'Gerencia',
    x: 378, y: 82, w: 112, h: 66,
    fields: [
      { key: 'impacto', label: 'Impacto estimado', type: 'select', options: ['Alto', 'Medio', 'Bajo'], required: true }
    ],
    checks: [
      { key: 'chk_viab_tec', label: 'Factibilidad técnica inicial' },
      { key: 'chk_viab_neg', label: 'Viabilidad comercial confirmada' }
    ],
    yesTarget: 'n_eval',
    noTarget: 'n_reform',
    ruleSet: { viable: true }
  },
  n_reform: {
    id: 'n_reform',
    lane: 1,
    type: 'rework',
    label: 'Reformular o descartar',
    role: 'Área solicitante',
    x: 378, y: 162, w: 138, h: 44,
    fields: [
      { key: 'accion_reforma', label: 'Ajuste de propuesta', type: 'text', placeholder: 'Nuevo alcance o cierre', required: true }
    ],
    checks: [
      { key: 'chk_reforma', label: 'Resolución documentada' }
    ],
    retryTarget: 'n_need',
    closeStatus: 'Descartado'
  },
  n_eval: {
    id: 'n_eval',
    lane: 1,
    type: 'task',
    label: 'Evaluar alcance, costos y beneficios',
    role: 'Gerencia',
    x: 545, y: 82, w: 152, h: 56,
    fields: [
      { key: 'presupuestoUSD', label: 'Presupuesto (USD)', type: 'number', placeholder: '45000', required: true },
      { key: 'roiMeses', label: 'Retorno estimado (meses)', type: 'number', placeholder: '8', required: true }
    ],
    checks: [
      { key: 'chk_capex', label: 'Matriz costo-beneficio aprobada' },
      { key: 'chk_alcance', label: 'Alcance MVP delimitado' }
    ],
    next: 'd_budget'
  },
  d_budget: {
    id: 'd_budget',
    lane: 1,
    type: 'decision',
    label: '¿Presupuesto aprobado?',
    role: 'Gerencia',
    x: 745, y: 82, w: 118, h: 66,
    fields: [
      { key: 'centroCosto', label: 'Centro de costo', type: 'text', placeholder: 'CC-DEUNA-2026', required: true }
    ],
    checks: [
      { key: 'chk_fondos', label: 'Partida presupuestaria asignada' }
    ],
    yesTarget: 'n_auth',
    noTarget: 'n_rev_budget',
    ruleSet: { budgetApproved: true }
  },
  n_rev_budget: {
    id: 'n_rev_budget',
    lane: 1,
    type: 'rework',
    label: 'Revisar presupuesto / cancelar',
    role: 'Gerencia',
    x: 745, y: 162, w: 154, h: 44,
    fields: [
      { key: 'ajusteFinanciero', label: 'Decisión financiera', type: 'text', placeholder: 'Recorte 15% o aplazamiento', required: true }
    ],
    checks: [
      { key: 'chk_fin_rev', label: 'Comité financiero notificado' }
    ],
    retryTarget: 'n_eval',
    closeStatus: 'Cancelado / Aplazado'
  },
  n_auth: {
    id: 'n_auth',
    lane: 1,
    type: 'task',
    label: 'Autorizar inicio',
    role: 'Gerencia',
    x: 965, y: 82, w: 130, h: 52,
    fields: [
      { key: 'actaInicio', label: 'Código Acta de inicio', type: 'text', placeholder: 'ACT-2026-01', required: true }
    ],
    checks: [
      { key: 'chk_sponsor', label: 'Patrocinio ejecutivo firmado' },
      { key: 'chk_kickoff', label: 'Paso a Nivel 2 habilitado' }
    ],
    requiresRules: ['R1'],
    next: 'n_reqs'
  },

  /* CARRIL 2: TÁCTICO */
  n_reqs: {
    id: 'n_reqs',
    lane: 2,
    type: 'task',
    label: 'Levantar requisitos',
    role: 'Análisis de sistemas',
    x: 205, y: 282, w: 134, h: 52,
    fields: [
      { key: 'historiasUsuario', label: 'Historias de usuario', type: 'number', placeholder: '18', required: true },
      { key: 'apisIntegracion', label: 'APIs / Core bancario', type: 'text', placeholder: 'QR-Core, Auth-Biometric', required: true }
    ],
    checks: [
      { key: 'chk_rf', label: 'Requisitos funcionales cerrados' },
      { key: 'chk_rnf', label: 'Criterios SLA y RNF definidos' }
    ],
    requiresRules: ['R1'],
    next: 'n_design'
  },
  n_design: {
    id: 'n_design',
    lane: 2,
    type: 'task',
    label: 'Diseñar prototipo UX/UI',
    role: 'Diseño',
    x: 382, y: 282, w: 136, h: 52,
    fields: [
      { key: 'figmaRef', label: 'Enlace / Versión Figma', type: 'text', placeholder: 'DeUna-UI-v4.2', required: true }
    ],
    checks: [
      { key: 'chk_mobile_first', label: 'Flujo app-first < 3 toques' },
      { key: 'chk_accesibilidad', label: 'Contraste y legibilidad OK' }
    ],
    next: 'd_design'
  },
  d_design: {
    id: 'd_design',
    lane: 2,
    type: 'decision',
    label: '¿Diseño aprobado?',
    role: 'Diseño',
    x: 558, y: 282, w: 114, h: 66,
    fields: [
      { key: 'scoreUsabilidad', label: 'Puntaje usabilidad (1-10)', type: 'number', placeholder: '9', required: true }
    ],
    checks: [
      { key: 'chk_ux_signoff', label: 'Validación UX/UI con negocio' }
    ],
    yesTarget: 'n_dev',
    noTarget: 'n_fix_proto',
    ruleSet: { designApproved: true }
  },
  n_fix_proto: {
    id: 'n_fix_proto',
    lane: 2,
    type: 'rework',
    label: 'Corregir prototipo',
    role: 'Diseño',
    x: 470, y: 364, w: 134, h: 42,
    fields: [
      { key: 'cambioUX', label: 'Corrección UX aplicada', type: 'text', placeholder: 'Simplificar pantalla confirmación', required: true }
    ],
    checks: [
      { key: 'chk_proto_fix', label: 'Prototipo actualizado' }
    ],
    retryTarget: 'n_design'
  },
  n_dev: {
    id: 'n_dev',
    lane: 2,
    type: 'task',
    label: 'Programar y desarrollar',
    role: 'Tecnología',
    x: 738, y: 282, w: 138, h: 52,
    fields: [
      { key: 'repoTag', label: 'Rama / Release Tag', type: 'text', placeholder: 'release/v4.2.0-rc1', required: true }
    ],
    checks: [
      { key: 'chk_code_review', label: 'Code review y build verde' },
      { key: 'chk_unit_tests', label: 'Pruebas unitarias >= 80%' }
    ],
    requiresRules: ['R2'],
    next: 'd_reqs'
  },
  d_reqs: {
    id: 'd_reqs',
    lane: 2,
    type: 'decision',
    label: '¿Cumple los requisitos?',
    role: 'Análisis de sistemas',
    x: 938, y: 282, w: 118, h: 66,
    fields: [
      { key: 'coberturaReq', label: 'Cobertura funcional (%)', type: 'number', placeholder: '100', required: true }
    ],
    checks: [
      { key: 'chk_criterios', label: 'Criterios de aceptación verificados' }
    ],
    yesTarget: 'n_sec',
    noTarget: 'n_fix_dev',
    ruleSet: { requirementsMet: true }
  },
  n_fix_dev: {
    id: 'n_fix_dev',
    lane: 2,
    type: 'rework',
    label: 'Corregir errores (retraso/reasignación)',
    role: 'Tecnología',
    x: 838, y: 364, w: 164, h: 44,
    fields: [
      { key: 'retrasoHoras', label: 'Retraso estimado (h)', type: 'number', placeholder: '12', required: true },
      { key: 'reasignacion', label: 'Reasignación de squad', type: 'text', placeholder: 'Squad Pagos Móviles', required: true }
    ],
    checks: [
      { key: 'chk_hotfix', label: 'Corrección integrada en rama' }
    ],
    retryTarget: 'n_dev'
  },

  /* CARRIL 3: OPERATIVO */
  n_sec: {
    id: 'n_sec',
    lane: 3,
    type: 'task',
    label: 'Validar seguridad y datos',
    role: 'Seguridad informática',
    x: 205, y: 484, w: 138, h: 52,
    fields: [
      { key: 'vulnCriticas', label: 'Vulnerabilidades críticas', type: 'number', placeholder: '0', required: true },
      { key: 'cifrado', label: 'Protocolo TLS / Tokenización', type: 'text', placeholder: 'TLS 1.3 + OAuth2 PKCE', required: true }
    ],
    checks: [
      { key: 'chk_owasp', label: 'Escaneo OWASP Mobile MASVS' },
      { key: 'chk_datos', label: 'Protección de datos personales OK' }
    ],
    requiresRules: ['R3'],
    next: 'd_sec'
  },
  d_sec: {
    id: 'd_sec',
    lane: 3,
    type: 'decision',
    label: '¿Seguridad aprobada?',
    role: 'Seguridad informática',
    x: 382, y: 484, w: 116, h: 66,
    fields: [
      { key: 'dictamenSec', label: 'Código dictamen', type: 'text', placeholder: 'SEC-OK-2026', required: true }
    ],
    checks: [
      { key: 'chk_cero_crit', label: 'Cero vulnerabilidades críticas' }
    ],
    yesTarget: 'n_qa',
    noTarget: 'n_fix_sec',
    ruleSet: { securityApproved: true }
  },
  n_fix_sec: {
    id: 'n_fix_sec',
    lane: 3,
    type: 'rework',
    label: 'Corregir vulnerabilidades',
    role: 'Seguridad informática',
    x: 294, y: 572, w: 146, h: 42,
    fields: [
      { key: 'parcheSec', label: 'Parche aplicado', type: 'text', placeholder: 'Pinning certificado + sanitización', required: true }
    ],
    checks: [
      { key: 'chk_retest_sec', label: 'Mitigación lista para revalidación' }
    ],
    retryTarget: 'n_sec'
  },
  n_qa: {
    id: 'n_qa',
    lane: 3,
    type: 'task',
    label: 'Ejecutar pruebas',
    role: 'Calidad / QA',
    x: 552, y: 484, w: 132, h: 52,
    fields: [
      { key: 'casosEjecutados', label: 'Casos ejecutados', type: 'number', placeholder: '48', required: true },
      { key: 'tasaExitoQA', label: 'Tasa de éxito (%)', type: 'number', placeholder: '100', required: true }
    ],
    checks: [
      { key: 'chk_e2e', label: 'Flujos E2E pagos y transferencias OK' },
      { key: 'chk_regresion', label: 'Regresión iOS / Android aprobada' }
    ],
    next: 'd_qa'
  },
  d_qa: {
    id: 'd_qa',
    lane: 3,
    type: 'decision',
    label: '¿Pruebas satisfactorias?',
    role: 'Calidad / QA',
    x: 724, y: 484, w: 118, h: 66,
    fields: [
      { key: 'actaQA', label: 'Certificado QA', type: 'text', placeholder: 'QA-PASS-42', required: true }
    ],
    checks: [
      { key: 'chk_qa_zero_block', label: 'Cero defectos bloqueantes' }
    ],
    yesTarget: 'n_pub',
    noTarget: 'n_log_bugs',
    ruleSet: { qaPassed: true }
  },
  n_log_bugs: {
    id: 'n_log_bugs',
    lane: 3,
    type: 'rework',
    label: 'Registrar fallos',
    role: 'Calidad / QA',
    x: 638, y: 572, w: 134, h: 42,
    fields: [
      { key: 'ticketBug', label: 'ID Incidencia QA', type: 'text', placeholder: 'BUG-409', required: true }
    ],
    checks: [
      { key: 'chk_bug_log', label: 'Evidencia y logs adjuntos' }
    ],
    retryTarget: 'n_qa'
  },
  n_pub: {
    id: 'n_pub',
    lane: 3,
    type: 'task',
    label: 'Aprobar y publicar',
    role: 'Operaciones',
    x: 896, y: 484, w: 132, h: 52,
    fields: [
      { key: 'ventanaDespliegue', label: 'Ventana despliegue', type: 'text', placeholder: '22:00 ECT · Rollout 100%', required: true }
    ],
    checks: [
      { key: 'chk_rollout', label: 'Monitoreo y rollback listos' },
      { key: 'chk_tiendas', label: 'Stores App / Play verificadas' }
    ],
    requiresRules: ['R1', 'R2', 'R3', 'R4', 'R5'],
    next: 'n_end',
    exceptions: [
      { id: 'n_exc_reject', label: 'Rechazo autorización final', status: 'Rechazado (Autorización)' },
      { id: 'n_exc_infra', label: 'Suspensión falla infraestructura', status: 'Suspendido (Infraestructura)' }
    ]
  },
  n_end: {
    id: 'n_end',
    lane: 3,
    type: 'end',
    label: 'FIN: APLICACIÓN DISPONIBLE',
    role: 'Operaciones',
    x: 1054, y: 484, w: 112, h: 54,
    fields: [],
    checks: []
  },
  n_exc_reject: {
    id: 'n_exc_reject',
    lane: 3,
    type: 'exception',
    label: 'Rechazo autorización final',
    role: 'Operaciones',
    x: 865, y: 572, w: 138, h: 42,
    fields: [],
    checks: []
  },
  n_exc_infra: {
    id: 'n_exc_infra',
    lane: 3,
    type: 'exception',
    label: 'Suspensión infraestructura',
    role: 'Operaciones',
    x: 1030, y: 572, w: 144, h: 42,
    fields: [
      { key: 'planRecuperacion', label: 'Plan de recuperación', type: 'text', placeholder: 'Failover cluster pagos', required: true }
    ],
    checks: [
      { key: 'chk_infra_ok', label: 'Infraestructura estabilizada' }
    ],
    resumeTarget: 'n_pub'
  }
};

/* Edges for TikZ SVG rendering: solid forward arrows & dashed return/exception arrows */
window.BPM_EDGES = [
  // Carril 1 forward
  { from: 'n_start', to: 'n_need', kind: 'solid' },
  { from: 'n_need', to: 'd_viable', kind: 'solid' },
  { from: 'd_viable', to: 'n_eval', kind: 'solid', label: 'Sí' },
  { from: 'n_eval', to: 'd_budget', kind: 'solid' },
  { from: 'd_budget', to: 'n_auth', kind: 'solid', label: 'Sí' },
  // Carril 1 returns
  { from: 'd_viable', to: 'n_reform', kind: 'dashed', label: 'No' },
  { from: 'n_reform', to: 'n_need', kind: 'return', path: 'M 309 162 L 205 162 L 205 112' },
  { from: 'd_budget', to: 'n_rev_budget', kind: 'dashed', label: 'No' },
  { from: 'n_rev_budget', to: 'n_eval', kind: 'return', path: 'M 668 162 L 545 162 L 545 114' },

  // Carril 1 -> Carril 2
  { from: 'n_auth', to: 'n_reqs', kind: 'cross', path: 'M 965 108 L 965 218 L 205 218 L 205 253' },

  // Carril 2 forward
  { from: 'n_reqs', to: 'n_design', kind: 'solid' },
  { from: 'n_design', to: 'd_design', kind: 'solid' },
  { from: 'd_design', to: 'n_dev', kind: 'solid', label: 'Sí' },
  { from: 'n_dev', to: 'd_reqs', kind: 'solid' },
  // Carril 2 returns
  { from: 'd_design', to: 'n_fix_proto', kind: 'dashed', label: 'No' },
  { from: 'n_fix_proto', to: 'n_design', kind: 'return', path: 'M 403 364 L 382 364 L 382 312' },
  { from: 'd_reqs', to: 'n_fix_dev', kind: 'dashed', label: 'No' },
  { from: 'n_fix_dev', to: 'n_dev', kind: 'return', path: 'M 756 364 L 738 364 L 738 312' },

  // Carril 2 -> Carril 3
  { from: 'd_reqs', to: 'n_sec', kind: 'cross', label: 'Sí (N3)', path: 'M 997 282 L 1068 282 L 1068 420 L 205 420 L 205 455' },

  // Carril 3 forward
  { from: 'n_sec', to: 'd_sec', kind: 'solid' },
  { from: 'd_sec', to: 'n_qa', kind: 'solid', label: 'Sí' },
  { from: 'n_qa', to: 'd_qa', kind: 'solid' },
  { from: 'd_qa', to: 'n_pub', kind: 'solid', label: 'Sí' },
  { from: 'n_pub', to: 'n_end', kind: 'solid', label: 'Publicar' },
  // Carril 3 returns
  { from: 'd_sec', to: 'n_fix_sec', kind: 'dashed', label: 'No' },
  { from: 'n_fix_sec', to: 'n_sec', kind: 'return', path: 'M 221 572 L 205 572 L 205 514' },
  { from: 'd_qa', to: 'n_log_bugs', kind: 'dashed', label: 'No' },
  { from: 'n_log_bugs', to: 'n_qa', kind: 'return', path: 'M 571 572 L 552 572 L 552 514' },

  // Exceptions from n_pub
  { from: 'n_pub', to: 'n_exc_reject', kind: 'exception', path: 'M 875 510 L 865 548' },
  { from: 'n_pub', to: 'n_exc_infra', kind: 'exception', path: 'M 932 510 L 1030 548' }
];

window.BUSINESS_RULES = [
  { id: 'R1', label: 'R1 · Viabilidad y presupuesto previos', key: 'r1' },
  { id: 'R2', label: 'R2 · Diseño aprobado previo a dev', key: 'r2' },
  { id: 'R3', label: 'R3 · Requisitos 100% cumplidos', key: 'r3' },
  { id: 'R4', label: 'R4 · 0 vulnerabilidades críticas', key: 'r4' },
  { id: 'R5', label: 'R5 · Pruebas QA satisfactorias', key: 'r5' }
];

window.INITIAL_DOSSIERS = [
  {
    id: 'EXP-2026-01',
    title: 'Pago QR Interoperable v4.2',
    code: 'EXP-2026-01',
    category: 'Pagos Móviles',
    currentNode: 'n_qa',
    lane: 3,
    status: 'En curso',
    ownerRole: 'Calidad / QA',
    createdAt: '2026-12-10 09:15',
    updatedAt: '2026-12-17 16:40',
    completedNodes: ['n_start', 'n_need', 'd_viable', 'n_eval', 'd_budget', 'n_auth', 'n_reqs', 'n_design', 'd_design', 'n_dev', 'd_reqs', 'n_sec', 'd_sec'],
    reworkCount: 0,
    flags: {
      viable: true,
      budgetApproved: true,
      designApproved: true,
      requirementsMet: true,
      securityApproved: true,
      qaPassed: false,
      criticalVulnerabilities: 0,
      delayHours: 0
    },
    formData: {
      n_need: { objetivo: 'Pago QR instantáneo entre bancos', segmento: 'Independientes y comercios' },
      d_viable: { impacto: 'Alto' },
      n_eval: { presupuestoUSD: '42000', roiMeses: '6' },
      d_budget: { centroCosto: 'CC-DEUNA-QR' },
      n_auth: { actaInicio: 'ACT-2026-01' },
      n_reqs: { historiasUsuario: '22', apisIntegracion: 'QR-Switch, Core-Pichincha' },
      n_design: { figmaRef: 'DeUna-QR-v4.2' },
      d_design: { scoreUsabilidad: '9' },
      n_dev: { repoTag: 'release/v4.2.0-rc2' },
      d_reqs: { coberturaReq: '100' },
      n_sec: { vulnCriticas: '0', cifrado: 'TLS 1.3 + JWT ES256' },
      d_sec: { dictamenSec: 'SEC-OK-01' },
      n_qa: { casosEjecutados: '48', tasaExitoQA: '100' }
    },
    checkData: {
      n_qa: { chk_e2e: true, chk_regresion: true }
    },
    history: [
      { ts: '2026-12-10 09:15', lane: 1, node: 'Identificar necesidad', role: 'Área solicitante', action: 'Avanzar', note: 'Demanda QR interoperable en comercios de Quito.' },
      { ts: '2026-12-11 11:20', lane: 1, node: '¿Proyecto viable?', role: 'Gerencia', action: 'Sí', note: 'Alto impacto en pagos cotidianos.' },
      { ts: '2026-12-11 15:05', lane: 1, node: '¿Presupuesto aprobado?', role: 'Gerencia', action: 'Sí', note: 'Partida CC-DEUNA-QR aprobada ($42k).' },
      { ts: '2026-12-12 10:00', lane: 2, node: '¿Diseño aprobado?', role: 'Diseño', action: 'Sí', note: 'Prototipo validado en 2 toques.' },
      { ts: '2026-12-15 17:30', lane: 2, node: '¿Cumple los requisitos?', role: 'Análisis de sistemas', action: 'Sí', note: '22/22 historias verificadas.' },
      { ts: '2026-12-17 16:40', lane: 3, node: '¿Seguridad aprobada?', role: 'Seguridad informática', action: 'Sí', note: '0 vulnerabilidades críticas.' }
    ]
  },
  {
    id: 'EXP-2026-02',
    title: 'Cobros NFC Tap-to-Pay',
    code: 'EXP-2026-02',
    category: 'Contactless',
    currentNode: 'n_fix_proto',
    lane: 2,
    status: 'En corrección',
    ownerRole: 'Diseño',
    createdAt: '2026-12-12 08:30',
    updatedAt: '2026-12-17 14:10',
    completedNodes: ['n_start', 'n_need', 'd_viable', 'n_eval', 'd_budget', 'n_auth', 'n_reqs', 'n_design'],
    reworkCount: 1,
    flags: {
      viable: true,
      budgetApproved: true,
      designApproved: false,
      requirementsMet: false,
      securityApproved: false,
      qaPassed: false,
      criticalVulnerabilities: null,
      delayHours: 0
    },
    formData: {
      n_need: { objetivo: 'Cobro sin contacto NFC desde celular', segmento: 'Profesionales independientes' },
      d_viable: { impacto: 'Alto' },
      n_eval: { presupuestoUSD: '55000', roiMeses: '9' },
      d_budget: { centroCosto: 'CC-DEUNA-NFC' },
      n_auth: { actaInicio: 'ACT-2026-02' },
      n_reqs: { historiasUsuario: '16', apisIntegracion: 'HCE-Android, Token-Vault' },
      n_design: { figmaRef: 'DeUna-NFC-v1.0' },
      n_fix_proto: { cambioUX: '' }
    },
    checkData: {},
    history: [
      { ts: '2026-12-12 08:30', lane: 1, node: 'Identificar necesidad', role: 'Área solicitante', action: 'Avanzar', note: 'Solicitado por emprendedores.' },
      { ts: '2026-12-13 10:15', lane: 1, node: '¿Presupuesto aprobado?', role: 'Gerencia', action: 'Sí', note: 'Presupuesto asignado.' },
      { ts: '2026-12-16 12:00', lane: 2, node: 'Levantar requisitos', role: 'Análisis de sistemas', action: 'Avanzar', note: 'Especificación HCE lista.' },
      { ts: '2026-12-17 14:10', lane: 2, node: '¿Diseño aprobado?', role: 'Diseño', action: 'No (Retorno)', note: 'Confirmación biométrica requiere botón más visible.' }
    ]
  },
  {
    id: 'EXP-2026-03',
    title: 'Microcrédito Express De una',
    code: 'EXP-2026-03',
    category: 'Crédito Digital',
    currentNode: 'd_budget',
    lane: 1,
    status: 'En curso',
    ownerRole: 'Gerencia',
    createdAt: '2026-12-15 11:00',
    updatedAt: '2026-12-17 11:45',
    completedNodes: ['n_start', 'n_need', 'd_viable', 'n_eval'],
    reworkCount: 0,
    flags: {
      viable: true,
      budgetApproved: false,
      designApproved: false,
      requirementsMet: false,
      securityApproved: false,
      qaPassed: false,
      criticalVulnerabilities: null,
      delayHours: 0
    },
    formData: {
      n_need: { objetivo: 'Línea rápida hasta $1,500 en app', segmento: 'Ingresos medios independientes' },
      d_viable: { impacto: 'Medio' },
      n_eval: { presupuestoUSD: '68000', roiMeses: '11' },
      d_budget: { centroCosto: 'CC-DEUNA-CRED' }
    },
    checkData: {
      d_budget: { chk_fondos: true }
    },
    history: [
      { ts: '2026-12-15 11:00', lane: 1, node: 'Identificar necesidad', role: 'Área solicitante', action: 'Avanzar', note: 'Propuesta de liquidez inmediata.' },
      { ts: '2026-12-16 09:45', lane: 1, node: '¿Proyecto viable?', role: 'Gerencia', action: 'Sí', note: 'Scoring alternativo viable.' },
      { ts: '2026-12-17 11:45', lane: 1, node: 'Evaluar alcance, costos y beneficios', role: 'Gerencia', action: 'Avanzar', note: 'ROI proyectado en 11 meses.' }
    ]
  },
  {
    id: 'EXP-2026-04',
    title: 'Billetera Base & Recargas v4.0',
    code: 'EXP-2026-04',
    category: 'Core Billetera',
    currentNode: 'n_end',
    lane: 3,
    status: 'Publicado',
    ownerRole: 'Operaciones',
    createdAt: '2026-11-28 09:00',
    updatedAt: '2026-12-09 22:15',
    completedNodes: [
      'n_start', 'n_need', 'd_viable', 'n_eval', 'd_budget', 'n_auth',
      'n_reqs', 'n_design', 'd_design', 'n_dev', 'd_reqs',
      'n_sec', 'd_sec', 'n_qa', 'd_qa', 'n_pub', 'n_end'
    ],
    reworkCount: 0,
    flags: {
      viable: true,
      budgetApproved: true,
      designApproved: true,
      requirementsMet: true,
      securityApproved: true,
      qaPassed: true,
      criticalVulnerabilities: 0,
      delayHours: 0
    },
    formData: {
      n_need: { objetivo: 'Recargas y transferencias P2P en 2 toques', segmento: 'Usuarios Quito / Nacional' },
      n_eval: { presupuestoUSD: '38000', roiMeses: '5' },
      n_sec: { vulnCriticas: '0', cifrado: 'TLS 1.3' },
      n_pub: { ventanaDespliegue: '22:00 ECT · 100% Producción' }
    },
    checkData: {},
    history: [
      { ts: '2026-11-28 09:00', lane: 1, node: 'Identificar necesidad', role: 'Área solicitante', action: 'Avanzar', note: 'Base operativa De una.' },
      { ts: '2026-11-30 16:00', lane: 1, node: 'Autorizar inicio', role: 'Gerencia', action: 'Avanzar', note: 'Acta ACT-2026-00 firmada.' },
      { ts: '2026-12-04 14:20', lane: 2, node: '¿Cumple los requisitos?', role: 'Análisis de sistemas', action: 'Sí', note: '100% historias validadas.' },
      { ts: '2026-12-07 18:10', lane: 3, node: '¿Seguridad aprobada?', role: 'Seguridad informática', action: 'Sí', note: '0 vulnerabilidades críticas.' },
      { ts: '2026-12-09 20:00', lane: 3, node: '¿Pruebas satisfactorias?', role: 'Calidad / QA', action: 'Sí', note: 'QA E2E 100% aprobado.' },
      { ts: '2026-12-09 22:15', lane: 3, node: 'Aprobar y publicar', role: 'Operaciones', action: 'Publicar', note: 'FIN: APLICACIÓN DISPONIBLE.' }
    ]
  }
];

window.INITIAL_WALLET = {
  profile: {
    name: 'Carlos Mendoza',
    age: 32,
    city: 'Quito',
    occupation: 'Profesional independiente',
    incomeTier: 'Ingresos medios',
    maritalStatus: 'Soltero',
    focus: 'Móvil, rápido y seguro'
  },
  balance: 1485.50,
  hideBalance: false,
  monthlyVolume: 2340.00,
  movements: [
    { id: 'MOV-901', title: 'Pago QR · Café La Ronda', time: 'Hoy · 18:42', amount: -6.50, type: 'QR', status: 'Completado' },
    { id: 'MOV-902', title: 'Cobro De una · Diseño Web', time: 'Hoy · 15:10', amount: 320.00, type: 'P2P', status: 'Recibido' },
    { id: 'MOV-903', title: 'Transferencia · Ana Torres', time: 'Ayer · 20:05', amount: -45.00, type: 'P2P', status: 'Completado' },
    { id: 'MOV-904', title: 'Recarga Celular · 099****412', time: '16 Dic · 11:22', amount: -12.00, type: 'Servicio', status: 'Completado' }
  ],
  alerts: [
    {
      id: 'ALT-701',
      title: 'Transferencia nocturna inusual',
      target: 'Comercio Externo · $640.00',
      time: 'Hace 4 min',
      riskScore: 86,
      channel: 'Móvil · IP nueva Quito',
      status: 'Pendiente supervisión'
    },
    {
      id: 'ALT-702',
      title: '3 intentos QR consecutivos',
      target: 'Terminal #441 · $185.00',
      time: 'Hace 19 min',
      riskScore: 68,
      channel: 'QR Interoperable',
      status: 'Pendiente supervisión'
    }
  ],
  aiRecommendations: [
    { id: 'REC-1', tag: 'UX', metric: '-28% abandono', title: 'Biometría en 1 toque en confirmación QR', applied: false },
    { id: 'REC-2', tag: 'Riesgo', metric: '-41% falsos positivos', title: 'Umbral dinámico por horario habitual (Quito)', applied: true },
    { id: 'REC-3', tag: 'Infra', metric: '99.98% SLA', title: 'Auto-escalado en picos quincena (18h-21h)', applied: false }
  ]
};

window.createDefaultState = function () {
  return {
    activeTab: 'inicio',
    activeRole: 'Calidad / QA',
    activeDossierId: 'EXP-2026-01',
    dossiers: JSON.parse(JSON.stringify(window.INITIAL_DOSSIERS)),
    wallet: JSON.parse(JSON.stringify(window.INITIAL_WALLET)),
    filters: {
      lane: 'all',
      status: 'all',
      role: 'all'
    },
    aiSegment: '7d',
    infraStressMode: false
  };
};

window.loadState = function () {
  try {
    const raw = localStorage.getItem(window.DEUNA_STORAGE_KEY);
    if (!raw) {
      const def = window.createDefaultState();
      window.saveState(def);
      return def;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.dossiers) || !parsed.wallet) {
      const def = window.createDefaultState();
      window.saveState(def);
      return def;
    }
    return parsed;
  } catch (e) {
    return window.createDefaultState();
  }
};

window.saveState = function (state) {
  try {
    localStorage.setItem(window.DEUNA_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignore storage quota errors in restricted sandboxes
  }
};
