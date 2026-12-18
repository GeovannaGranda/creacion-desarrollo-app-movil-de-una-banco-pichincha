/* ==========================================================================
   DE UNA · SIMULADOR OPERATIVO BPM — STATE MACHINE & VALIDATION ENGINE
   ========================================================================== */

window.BPMEngine = (function () {
  const MAIN_MILESTONES = [
    'n_need', 'd_viable', 'n_eval', 'd_budget', 'n_auth',
    'n_reqs', 'n_design', 'd_design', 'n_dev', 'd_reqs',
    'n_sec', 'd_sec', 'n_qa', 'd_qa', 'n_pub', 'n_end'
  ];

  function nowStamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function evaluateRules(dossier) {
    const f = dossier.flags || {};
    const crit = f.criticalVulnerabilities;
    const zeroCrit = crit !== null && crit !== '' && Number(crit) === 0;

    return {
      R1: Boolean(f.viable && f.budgetApproved),
      R2: Boolean(f.designApproved),
      R3: Boolean(f.requirementsMet),
      R4: Boolean(zeroCrit && f.securityApproved),
      R5: Boolean(f.qaPassed)
    };
  }

  function getProgressPercent(dossier) {
    if (dossier.status === 'Publicado' || dossier.currentNode === 'n_end') return 100;
    const completedSet = new Set(dossier.completedNodes || []);
    let hits = 0;
    for (const id of MAIN_MILESTONES) {
      if (completedSet.has(id)) hits++;
    }
    return Math.min(99, Math.round((hits / MAIN_MILESTONES.length) * 100));
  }

  function isTerminalStatus(status) {
    return (
      status === 'Publicado' ||
      status === 'Descartado' ||
      status === 'Cancelado / Aplazado' ||
      status === 'Rechazado (Autorización)'
    );
  }

  function getNodePermission(dossier, nodeId, activeRole) {
    const node = window.BPM_NODES[nodeId];
    if (!node) return { allowed: false, reason: 'Nodo inválido' };

    const isCurrent = dossier.currentNode === nodeId;
    const terminal = isTerminalStatus(dossier.status);
    const roleMatches = activeRole === node.role;

    if (terminal) {
      return {
        allowed: false,
        isCurrent,
        terminal: true,
        requiredRole: node.role,
        roleMismatch: false,
        reason: `Expediente cerrado (${dossier.status})`
      };
    }

    if (!isCurrent) {
      return {
        allowed: false,
        isCurrent: false,
        terminal: false,
        requiredRole: node.role,
        roleMismatch: !roleMatches,
        reason: `Nodo actual: ${window.BPM_NODES[dossier.currentNode]?.label || dossier.currentNode}`
      };
    }

    if (!roleMatches) {
      return {
        allowed: false,
        isCurrent: true,
        terminal: false,
        requiredRole: node.role,
        roleMismatch: true,
        reason: `Bloqueado · Rol requerido: ${node.role}`
      };
    }

    return {
      allowed: true,
      isCurrent: true,
      terminal: false,
      requiredRole: node.role,
      roleMismatch: false,
      reason: ''
    };
  }

  function validateTransition(dossier, node, payload) {
    const { actionType, formValues = {}, checkValues = {}, observation = '' } = payload;
    const errors = [];
    const rules = evaluateRules(dossier);
    const isNegativeOrReturn = (
      actionType === 'no' ||
      actionType === 'close' ||
      actionType === 'exception_reject' ||
      actionType === 'exception_infra'
    );

    if (isNegativeOrReturn) {
      if (!observation || observation.trim().length < 4) {
        errors.push('Observación obligatoria al rechazar, devolver o suspender.');
      }
      if (actionType === 'close') {
        for (const field of node.fields || []) {
          const v = formValues[field.key];
          if (field.required && (v === undefined || v === null || String(v).trim() === '')) {
            errors.push(`Campo obligatorio: ${field.label}`);
          }
        }
      }
      return errors;
    }

    // Positive / forward / retry / resume / publish validation
    for (const field of node.fields || []) {
      const v = formValues[field.key];
      if (field.required && (v === undefined || v === null || String(v).trim() === '')) {
        errors.push(`Campo obligatorio: ${field.label}`);
      } else if (field.type === 'number' && v !== undefined && String(v).trim() !== '') {
        const num = Number(v);
        if (Number.isNaN(num) || num < 0) {
          errors.push(`Valor inválido en ${field.label}`);
        }
      }
    }

    for (const chk of node.checks || []) {
      if (!checkValues[chk.key]) {
        errors.push(`Marcar verificación: ${chk.label}`);
      }
    }

    // Specific business rules
    if (node.id === 'n_auth' || node.id === 'n_reqs') {
      if (!rules.R1) errors.push('Regla 1: Requiere viabilidad y presupuesto aprobados antes de iniciar.');
    }
    if (node.id === 'n_dev') {
      if (!rules.R2) errors.push('Regla 2: Diseño UX/UI debe estar aprobado antes de desarrollar.');
    }
    if (node.id === 'n_sec') {
      if (!rules.R3) errors.push('Regla 3: Requisitos funcionales deben estar cumplidos.');
    }
    if (node.id === 'd_sec' && actionType === 'yes') {
      const crit = dossier.flags.criticalVulnerabilities;
      if (crit === null || crit === undefined || Number(crit) > 0) {
        errors.push('Regla 4: Cero vulnerabilidades críticas requeridas (actual > 0).');
      }
    }
    if (node.id === 'n_pub' && actionType === 'advance') {
      if (!rules.R1) errors.push('Regla 1 incumplida: Viabilidad/presupuesto.');
      if (!rules.R2) errors.push('Regla 2 incumplida: Diseño aprobado.');
      if (!rules.R3) errors.push('Regla 3 incumplida: Requisitos cumplidos.');
      if (!rules.R4) errors.push('Regla 4 incumplida: Cero vulnerabilidades críticas.');
      if (!rules.R5) errors.push('Regla 5 incumplida: Pruebas QA satisfactorias.');
    }

    return errors;
  }

  function applyTransition(state, dossierId, nodeId, payload) {
    const dossier = state.dossiers.find((d) => d.id === dossierId);
    const node = window.BPM_NODES[nodeId];
    if (!dossier || !node) return { ok: false, errors: ['Expediente o nodo no encontrado'] };

    const perm = getNodePermission(dossier, nodeId, state.activeRole);
    if (!perm.allowed) {
      return { ok: false, errors: [perm.reason] };
    }

    const errors = validateTransition(dossier, node, payload);
    if (errors.length > 0) {
      return { ok: false, errors };
    }

    const { actionType, formValues = {}, checkValues = {}, observation = '' } = payload;

    // Persist node form & check values
    dossier.formData = dossier.formData || {};
    dossier.checkData = dossier.checkData || {};
    dossier.formData[nodeId] = { ...formValues };
    dossier.checkData[nodeId] = { ...checkValues };

    // Sync special flags
    if (nodeId === 'n_sec' && formValues.vulnCriticas !== undefined) {
      dossier.flags.criticalVulnerabilities = Number(formValues.vulnCriticas);
    }
    if (nodeId === 'n_fix_dev' && formValues.retrasoHoras !== undefined) {
      dossier.flags.delayHours = (Number(dossier.flags.delayHours) || 0) + Number(formValues.retrasoHoras || 0);
    }

    const completed = new Set(dossier.completedNodes || ['n_start']);
    let nextNodeId = nodeId;
    let actionLabel = 'Avanzar';
    let nextStatus = 'En curso';

    if (actionType === 'advance') {
      completed.add(nodeId);
      nextNodeId = node.next;
      actionLabel = nextNodeId === 'n_end' ? 'Publicar' : 'Avanzar';
      if (nextNodeId === 'n_end') {
        completed.add('n_end');
        nextStatus = 'Publicado';
      }
    } else if (actionType === 'yes') {
      completed.add(nodeId);
      nextNodeId = node.yesTarget;
      actionLabel = 'Sí';
      if (node.ruleSet) {
        Object.assign(dossier.flags, node.ruleSet);
      }
    } else if (actionType === 'no') {
      nextNodeId = node.noTarget;
      actionLabel = 'No (Retorno)';
      nextStatus = 'En corrección';
      dossier.reworkCount = (dossier.reworkCount || 0) + 1;
      if (node.ruleSet) {
        for (const k of Object.keys(node.ruleSet)) {
          dossier.flags[k] = false;
        }
      }
    } else if (actionType === 'retry') {
      nextNodeId = node.retryTarget;
      actionLabel = 'Retornar';
      nextStatus = 'En curso';
      // Clear stale approval check on target if returning to security/qa/design
      if (nextNodeId === 'n_sec') dossier.flags.securityApproved = false;
      if (nextNodeId === 'n_qa') dossier.flags.qaPassed = false;
      if (nextNodeId === 'n_design') dossier.flags.designApproved = false;
    } else if (actionType === 'close') {
      nextNodeId = nodeId;
      actionLabel = node.closeStatus;
      nextStatus = node.closeStatus;
    } else if (actionType === 'exception_reject') {
      nextNodeId = 'n_exc_reject';
      actionLabel = 'Rechazo autorización final';
      nextStatus = 'Rechazado (Autorización)';
    } else if (actionType === 'exception_infra') {
      nextNodeId = 'n_exc_infra';
      actionLabel = 'Suspensión infraestructura';
      nextStatus = 'Suspendido (Infraestructura)';
    } else if (actionType === 'resume') {
      nextNodeId = node.resumeTarget || 'n_pub';
      actionLabel = 'Reanudar publicación';
      nextStatus = 'En curso';
    }

    const targetNode = window.BPM_NODES[nextNodeId];
    dossier.completedNodes = Array.from(completed);
    dossier.currentNode = nextNodeId;
    dossier.lane = targetNode ? targetNode.lane : dossier.lane;
    dossier.ownerRole = targetNode ? targetNode.role : dossier.ownerRole;
    dossier.status = nextStatus;
    dossier.updatedAt = nowStamp();

    dossier.history = dossier.history || [];
    dossier.history.push({
      ts: dossier.updatedAt,
      lane: node.lane,
      node: node.label,
      role: state.activeRole,
      action: actionLabel,
      note: (observation && observation.trim()) ? observation.trim() : `${node.label} completado.`
    });

    window.saveState(state);
    return { ok: true, dossier, nextNode: targetNode };
  }

  function createDossier(state, title, category, objective) {
    const num = state.dossiers.length + 1;
    const code = `EXP-2026-${String(num).padStart(2, '0')}`;
    const ts = nowStamp();
    const newDossier = {
      id: code,
      code,
      title: title.trim(),
      category: category || 'Pagos Móviles',
      currentNode: 'n_need',
      lane: 1,
      status: 'En curso',
      ownerRole: 'Área solicitante',
      createdAt: ts,
      updatedAt: ts,
      completedNodes: ['n_start'],
      reworkCount: 0,
      flags: {
        viable: false,
        budgetApproved: false,
        designApproved: false,
        requirementsMet: false,
        securityApproved: false,
        qaPassed: false,
        criticalVulnerabilities: null,
        delayHours: 0
      },
      formData: {
        n_need: { objetivo: objective.trim(), segmento: 'Clientes móviles De una' }
      },
      checkData: {},
      history: [
        {
          ts,
          lane: 1,
          node: 'Inicio',
          role: 'Área solicitante',
          action: 'Apertura',
          note: `Expediente creado: ${title.trim()}`
        }
      ]
    };
    state.dossiers.unshift(newDossier);
    state.activeDossierId = newDossier.id;
    state.activeRole = 'Área solicitante';
    window.saveState(state);
    return newDossier;
  }

  function computeKPIs(dossiers) {
    const total = dossiers.length;
    if (total === 0) {
      return {
        total: 0,
        inProgress: 0,
        reworkActive: 0,
        published: 0,
        exceptionsOrClosed: 0,
        reworkTotal: 0,
        avgProgress: 0,
        rulesComplianceRate: 0,
        byLane: { 1: 0, 2: 0, 3: 0 }
      };
    }

    let inProgress = 0;
    let reworkActive = 0;
    let published = 0;
    let exceptionsOrClosed = 0;
    let reworkTotal = 0;
    let progressSum = 0;
    let rulesPassed = 0;
    const byLane = { 1: 0, 2: 0, 3: 0 };

    for (const d of dossiers) {
      if (d.status === 'Publicado') published++;
      else if (d.status === 'En corrección') {
        inProgress++;
        reworkActive++;
      } else if (d.status === 'En curso') {
        inProgress++;
      } else {
        exceptionsOrClosed++;
      }

      reworkTotal += Number(d.reworkCount || 0);
      progressSum += getProgressPercent(d);
      byLane[d.lane] = (byLane[d.lane] || 0) + 1;

      const r = evaluateRules(d);
      const countTrue = Object.values(r).filter(Boolean).length;
      rulesPassed += countTrue;
    }

    return {
      total,
      inProgress,
      reworkActive,
      published,
      exceptionsOrClosed,
      reworkTotal,
      avgProgress: Math.round(progressSum / total),
      rulesComplianceRate: Math.round((rulesPassed / (total * 5)) * 100),
      byLane
    };
  }

  return {
    nowStamp,
    evaluateRules,
    getProgressPercent,
    isTerminalStatus,
    getNodePermission,
    validateTransition,
    applyTransition,
    createDossier,
    computeKPIs
  };
})();
