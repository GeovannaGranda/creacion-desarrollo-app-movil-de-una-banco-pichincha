/* ==========================================================================
   DE UNA · SIMULADOR OPERATIVO BPM — UI & INTERACTIONS
   ========================================================================== */

(function () {
  let state = window.loadState();
  let selectedNodeId = null;
  let lastValidationErrors = [];
  let aiReplyText = 'Listo. Consulta métricas, bloqueos BPM o alertas.';

  const $ = (id) => document.getElementById(id);

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveDossier() {
    let found = state.dossiers.find((d) => d.id === state.activeDossierId);
    if (!found && state.dossiers.length > 0) {
      found = state.dossiers[0];
      state.activeDossierId = found.id;
    }
    return found;
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function statusChipClass(status) {
    if (status === 'Publicado') return 'chip-green';
    if (status === 'En corrección') return 'chip-yellow';
    if (status.includes('Rechazado') || status.includes('Suspendido') || status.includes('Cancelado') || status.includes('Descartado')) {
      return 'chip-red';
    }
    return 'chip-blue';
  }

  function laneChipClass(lane) {
    if (lane === 1) return 'chip-blue';
    if (lane === 2) return 'chip-purple';
    return 'chip-green';
  }

  /* ========================================================================
     HEADER & NAVIGATION SYNC
     ======================================================================== */
  function syncHeaderAndNav() {
    const roleSelect = $('roleSelect');
    roleSelect.innerHTML = window.BPM_ROLES.map(
      (r) => `<option value="${esc(r.id)}" ${r.id === state.activeRole ? 'selected' : ''}>${esc(r.id)}</option>`
    ).join('');

    const dossierSelect = $('dossierSelect');
    dossierSelect.innerHTML = state.dossiers.map(
      (d) => `<option value="${esc(d.id)}" ${d.id === state.activeDossierId ? 'selected' : ''}>${esc(d.code)} · ${esc(d.title)}</option>`
    ).join('');

    const active = getActiveDossier();
    $('navBadgeLane').textContent = active ? `N${active.lane}` : '-';
    $('navBadgeExp').textContent = String(state.dossiers.length);

    const pendingAlerts = state.wallet.alerts.filter((a) => a.status === 'Pendiente supervisión').length;
    const alertBadge = $('navBadgeAlerts');
    alertBadge.textContent = String(pendingAlerts);
    alertBadge.classList.toggle('hidden', pendingAlerts === 0);

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
    });
  }

  /* ========================================================================
     TAB 1: INICIO (CLON DE UNA)
     ======================================================================== */
  function renderInicio() {
    const w = state.wallet;
    const p = w.profile;
    const kpis = window.BPMEngine.computeKPIs(state.dossiers);
    const pendingAlerts = w.alerts.filter((a) => a.status === 'Pendiente supervisión').length;
    const balStr = w.hideBalance ? '$ ••••' : `$${w.balance.toFixed(2)}`;

    return `
      <div class="mobile-stage">
        <section class="card hero-wallet">
          <div class="wallet-top">
            <div>
              <div class="wallet-user">Hola, ${esc(p.name)}</div>
              <span class="chip chip-yellow" style="margin-top:4px;">Cuenta De una · Activa</span>
            </div>
            <button id="btnToggleBal" class="btn-eye" type="button">${w.hideBalance ? 'Mostrar' : 'Ocultar'}</button>
          </div>

          <div class="wallet-balance-row">
            <div class="wallet-balance">${balStr}</div>
          </div>

          <div class="wallet-metrics">
            <div class="wallet-metric-box">
              <div class="wallet-metric-label">Flujo mes</div>
              <div class="wallet-metric-val">$${w.monthlyVolume.toFixed(0)}</div>
            </div>
            <div class="wallet-metric-box">
              <div class="wallet-metric-label">Exp. BPM</div>
              <div class="wallet-metric-val">${kpis.inProgress} activos</div>
            </div>
            <div class="wallet-metric-box">
              <div class="wallet-metric-label">Alertas IA</div>
              <div class="wallet-metric-val">${pendingAlerts} pend.</div>
            </div>
          </div>
        </section>

        <section class="quick-actions">
          <button class="qa-btn" id="qaPay" type="button">
            <span class="qa-icon" style="background:#FFDD00;color:#14375F;">$</span>
            <span class="qa-label">Pagar / Transferir</span>
          </button>

          <button class="qa-btn" id="qaAlerts" type="button">
            ${pendingAlerts > 0 ? `<span class="qa-badge">${pendingAlerts}</span>` : ''}
            <span class="qa-icon" style="background:#FADCD7;color:#B91C1C;">!</span>
            <span class="qa-label">Alertas en vivo</span>
          </button>

          <button class="qa-btn" id="qaDossiers" type="button">
            <span class="qa-icon" style="background:#E1EEFA;color:#14375F;">${kpis.total}</span>
            <span class="qa-label">Expedientes</span>
          </button>

          <button class="qa-btn" id="qaBpm" type="button">
            <span class="qa-icon" style="background:#EFE8F7;color:#5B2B82;">◈</span>
            <span class="qa-label">Simulador BPM</span>
          </button>
        </section>

        <section class="card">
          <div class="card-header">
            <div class="card-title">Perfil digital · Usuario</div>
            <span class="chip chip-purple">Segmento clave</span>
          </div>
          <div class="chips-wrap">
            <span class="chip chip-blue">${esc(p.name)} · ${p.age} años</span>
            <span class="chip chip-gray">${esc(p.city)}</span>
            <span class="chip chip-gray">${esc(p.occupation)}</span>
            <span class="chip chip-green">${esc(p.incomeTier)}</span>
            <span class="chip chip-gray">${esc(p.maritalStatus)}</span>
            <span class="chip chip-yellow">${esc(p.focus)}</span>
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <div class="card-title">Movimientos recientes</div>
            <button id="btnQuickPayLink" class="btn btn-deuna btn-sm" type="button">+ Nuevo pago</button>
          </div>
          <div class="mov-list">
            ${w.movements.slice(0, 6).map((m) => `
              <div class="mov-item">
                <div class="mov-left">
                  <div class="mov-tag">${esc(m.type)}</div>
                  <div>
                    <div class="mov-title">${esc(m.title)}</div>
                    <div class="mov-time">${esc(m.time)} · ${esc(m.status)}</div>
                  </div>
                </div>
                <div class="mov-amount ${m.amount >= 0 ? 'mov-pos' : 'mov-neg'}">
                  ${m.amount >= 0 ? '+' : '-'}$${Math.abs(m.amount).toFixed(2)}
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     TAB 2: SIMULADOR BPM (3 CARRILES TIKZ)
     ======================================================================== */
  function getNodeColors(dossier, node) {
    const isCurrent = dossier.currentNode === node.id;
    const isCompleted = (dossier.completedNodes || []).includes(node.id);

    if (node.type === 'start') return { fill: '#14375F', stroke: '#0D2542', text: '#FFFFFF' };
    if (node.type === 'end') return { fill: '#D9EFDC', stroke: '#15803D', text: '#14532D' };
    if (node.type === 'exception') return { fill: '#FADCD7', stroke: '#B91C1C', text: '#7F1D1D' };
    if (node.type === 'rework') {
      return isCurrent
        ? { fill: '#FFF3CD', stroke: '#B45309', text: '#78350F' }
        : { fill: '#FFF8E1', stroke: '#D97706', text: '#78350F' };
    }
    if (node.type === 'decision') {
      if (isCurrent) return { fill: '#FFF3CD', stroke: '#14375F', text: '#14375F' };
      if (isCompleted) return { fill: '#D9EFDC', stroke: '#15803D', text: '#14532D' };
      return { fill: '#FFF3CD', stroke: '#B45309', text: '#78350F' };
    }
    // standard task
    if (isCurrent) return { fill: '#E1EEFA', stroke: '#14375F', text: '#0D2542' };
    if (isCompleted) return { fill: '#D9EFDC', stroke: '#15803D', text: '#14532D' };
    return { fill: '#F0F3F6', stroke: '#64748B', text: '#1E293B' };
  }

  function wrapSvgLabel(text, maxChars) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      if ((line + ' ' + w).trim().length <= maxChars) {
        line = (line + ' ' + w).trim();
      } else {
        if (line) lines.push(line);
        line = w;
      }
    }
    if (line) lines.push(line);
    return lines.slice(0, 3);
  }

  function buildTikzSvg(dossier, focusNodeId) {
    const lanesSvg = window.BPM_LANES.map((l) => `
      <g>
        <rect x="8" y="${l.y}" width="1174" height="${l.h}" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
        <rect x="8" y="${l.y}" width="36" height="${l.h}" rx="8" fill="#14375F"/>
        <text x="26" y="${l.y + l.h / 2}" fill="#FFFFFF" font-size="11" font-weight="800" text-anchor="middle" transform="rotate(-90 26 ${l.y + l.h / 2})">${esc(l.name)}</text>
      </g>
    `).join('');

    const edgesSvg = window.BPM_EDGES.map((e) => {
      const from = window.BPM_NODES[e.from];
      const to = window.BPM_NODES[e.to];
      let d = e.path;
      if (!d && from && to) {
        if (e.kind === 'dashed') {
          d = `M ${from.x} ${from.y + from.h / 2} L ${to.x} ${to.y - to.h / 2}`;
        } else {
          d = `M ${from.x + from.w / 2} ${from.y} L ${to.x - to.w / 2} ${to.y}`;
        }
      }
      const isReturn = e.kind === 'dashed' || e.kind === 'return';
      const isExc = e.kind === 'exception';
      const stroke = isExc ? '#B91C1C' : isReturn ? '#B45309' : '#14375F';
      const dash = (isReturn || isExc) ? 'stroke-dasharray="5 4"' : '';
      const marker = isExc ? 'url(#arr-red)' : isReturn ? 'url(#arr-warn)' : 'url(#arr-navy)';

      let labelSvg = '';
      if (e.label && from && to) {
        const lx = e.kind === 'cross' ? 1020 : (from.x + to.x) / 2;
        const ly = e.kind === 'cross' ? 274 : (e.kind === 'dashed' ? (from.y + to.y) / 2 : from.y - 8);
        labelSvg = `
          <rect x="${lx - 18}" y="${ly - 10}" width="36" height="15" rx="4" fill="#FFFFFF" stroke="${stroke}" stroke-width="0.7"/>
          <text x="${lx}" y="${ly + 1}" font-size="9.5" font-weight="800" fill="${stroke}" text-anchor="middle">${esc(e.label)}</text>
        `;
      }

      return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.7" ${dash} marker-end="${marker}"/>${labelSvg}`;
    }).join('');

    const nodesSvg = Object.values(window.BPM_NODES).map((n) => {
      const c = getNodeColors(dossier, n);
      const isCurrent = dossier.currentNode === n.id;
      const isSel = focusNodeId === n.id;
      const isDone = (dossier.completedNodes || []).includes(n.id);
      const cls = `tikz-node ${isCurrent ? 'node-current' : ''} ${isSel ? 'node-selected' : ''}`;

      let shape = '';
      let ring = '';
      if (n.type === 'start') {
        shape = `<ellipse class="node-shape ${isCurrent ? 'pulse-active' : ''}" cx="${n.x}" cy="${n.y}" rx="${n.w / 2}" ry="${n.h / 2}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.8"/>`;
        ring = `<ellipse class="node-ring" cx="${n.x}" cy="${n.y}" rx="${n.w / 2 + 5}" ry="${n.h / 2 + 5}"/>`;
      } else if (n.type === 'decision') {
        const hw = n.w / 2;
        const hh = n.h / 2;
        const pts = `${n.x},${n.y - hh} ${n.x + hw},${n.y} ${n.x},${n.y + hh} ${n.x - hw},${n.y}`;
        const rPts = `${n.x},${n.y - hh - 5} ${n.x + hw + 5},${n.y} ${n.x},${n.y + hh + 5} ${n.x - hw - 5},${n.y}`;
        shape = `<polygon class="node-shape ${isCurrent ? 'pulse-active' : ''}" points="${pts}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.8"/>`;
        ring = `<polygon class="node-ring" points="${rPts}"/>`;
      } else {
        const rx = n.type === 'end' ? 14 : 7;
        shape = `<rect class="node-shape ${isCurrent ? 'pulse-active' : ''}" x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="${rx}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.8"/>`;
        ring = `<rect class="node-ring" x="${n.x - n.w / 2 - 4}" y="${n.y - n.h / 2 - 4}" width="${n.w + 8}" height="${n.h + 8}" rx="${rx + 2}"/>`;
      }

      const lines = wrapSvgLabel(n.label, n.type === 'decision' ? 14 : 19);
      const startY = n.y - ((lines.length - 1) * 6);
      const textSvg = lines.map((ln, idx) =>
        `<text x="${n.x}" y="${startY + idx * 12}" font-size="9.5" font-weight="800" fill="${c.text}" text-anchor="middle">${esc(ln)}</text>`
      ).join('');

      const roleY = n.type === 'decision' ? (n.y - n.h / 2 - 7) : (n.y + n.h / 2 + 14);
      const roleTag = (n.type !== 'start' && n.type !== 'end')
        ? `<text x="${n.x}" y="${roleY}" font-size="8" font-weight="700" fill="#64748B" text-anchor="middle">${esc(n.role)}</text>`
        : '';

      const doneBadge = (isDone && !isCurrent && n.type !== 'start')
        ? `<circle cx="${n.x + n.w / 2 - 4}" cy="${n.y - n.h / 2 + 4}" r="7" fill="#15803D"/><text x="${n.x + n.w / 2 - 4}" y="${n.y - n.h / 2 + 7}" font-size="9" font-weight="900" fill="#fff" text-anchor="middle">✓</text>`
        : '';

      return `<g class="${cls}" data-node="${esc(n.id)}">${ring}${shape}${textSvg}${roleTag}${doneBadge}</g>`;
    }).join('');

    return `
      <svg class="tikz-svg" viewBox="0 0 1190 630" role="img" aria-label="Diagrama BPM 3 carriles De una">
        <defs>
          <marker id="arr-navy" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 z" fill="#14375F"/>
          </marker>
          <marker id="arr-warn" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 z" fill="#B45309"/>
          </marker>
          <marker id="arr-red" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 z" fill="#B91C1C"/>
          </marker>
        </defs>
        ${lanesSvg}
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    `;
  }

  function renderNodeInspector(dossier, nodeId) {
    const node = window.BPM_NODES[nodeId] || window.BPM_NODES[dossier.currentNode];
    const perm = window.BPMEngine.getNodePermission(dossier, node.id, state.activeRole);
    const savedForm = (dossier.formData && dossier.formData[node.id]) || {};
    const savedChecks = (dossier.checkData && dossier.checkData[node.id]) || {};
    const isTerminal = window.BPMEngine.isTerminalStatus(dossier.status);
    const disabledAttr = !perm.allowed ? 'disabled' : '';

    const fieldsHtml = (node.fields || []).map((f) => {
      const val = savedForm[f.key] ?? '';
      if (f.type === 'select') {
        return `
          <div class="field-group">
            <label for="fld_${esc(f.key)}">${esc(f.label)} ${f.required ? '*' : ''}</label>
            <select id="fld_${esc(f.key)}" data-field="${esc(f.key)}" ${disabledAttr}>
              <option value="">Seleccionar...</option>
              ${f.options.map((o) => `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
            </select>
          </div>
        `;
      }
      return `
        <div class="field-group">
          <label for="fld_${esc(f.key)}">${esc(f.label)} ${f.required ? '*' : ''}</label>
          <input id="fld_${esc(f.key)}" type="${esc(f.type)}" data-field="${esc(f.key)}" value="${esc(val)}" placeholder="${esc(f.placeholder || '')}" ${disabledAttr} />
        </div>
      `;
    }).join('');

    const checksHtml = (node.checks || []).map((c) => `
      <label class="check-row">
        <input type="checkbox" data-check="${esc(c.key)}" ${savedChecks[c.key] ? 'checked' : ''} ${disabledAttr} />
        <span>${esc(c.label)}</span>
      </label>
    `).join('');

    let actionsHtml = '';
    if (perm.allowed) {
      if (node.type === 'task') {
        actionsHtml = `
          <button class="btn btn-primary" data-bpm-action="advance" type="button">
            ${node.id === 'n_pub' ? 'Aprobar y Publicar' : 'Completar y Avanzar'}
          </button>
        `;
        if (node.exceptions && node.exceptions.length) {
          actionsHtml += `
            <div class="action-grid" style="margin-top:4px;">
              <button class="btn btn-danger btn-sm" data-bpm-action="exception_reject" type="button">Rechazo final</button>
              <button class="btn btn-warn btn-sm" data-bpm-action="exception_infra" type="button">Falla infra</button>
            </div>
          `;
        }
      } else if (node.type === 'decision') {
        actionsHtml = `
          <div class="action-grid">
            <button class="btn btn-success" data-bpm-action="yes" type="button">Sí · Aprobar</button>
            <button class="btn btn-danger" data-bpm-action="no" type="button">No · Devolver</button>
          </div>
        `;
      } else if (node.type === 'rework') {
        actionsHtml = `
          <div class="action-grid">
            <button class="btn btn-primary" data-bpm-action="retry" type="button">Retornar a flujo</button>
            ${node.closeStatus ? `<button class="btn btn-danger" data-bpm-action="close" type="button">${esc(node.closeStatus)}</button>` : ''}
          </div>
        `;
      } else if (node.type === 'exception' && node.resumeTarget) {
        actionsHtml = `
          <button class="btn btn-success" data-bpm-action="resume" type="button">Restaurar y Reanudar</button>
        `;
      }
    }

    const errorsHtml = lastValidationErrors.length
      ? `<div class="error-box">${lastValidationErrors.map((e) => `• ${esc(e)}`).join('<br/>')}</div>`
      : '';

    return `
      <div class="card inspector-card">
        <div class="card-header">
          <div class="card-title">${esc(node.label)}</div>
          <span class="chip ${laneChipClass(node.lane)}">Carril ${node.lane}</span>
        </div>

        <div class="inspector-section">
          <div class="chips-wrap">
            <span class="chip chip-blue">Rol requerido: ${esc(node.role)}</span>
            <span class="chip ${perm.isCurrent ? 'chip-green' : 'chip-gray'}">${perm.isCurrent ? 'Nodo activo' : 'Vista lectura'}</span>
          </div>

          ${!perm.allowed ? `
            <div class="lock-banner">
              <span>🔒 ${esc(perm.reason)}</span>
              ${perm.roleMismatch && perm.isCurrent && !isTerminal ? `
                <button id="btnSwitchRequiredRole" class="btn btn-ghost btn-sm" data-role="${esc(perm.requiredRole)}" type="button">
                  Cambiar rol a ${esc(perm.requiredRole)}
                </button>
              ` : ''}
            </div>
          ` : ''}

          ${fieldsHtml}
          ${checksHtml}

          ${perm.allowed ? `
            <div class="field-group">
              <label for="fld_observation">Observación (obligatoria al devolver/rechazar)</label>
              <textarea id="fld_observation" rows="2" placeholder="Detalle de decisión o ajuste..."></textarea>
            </div>
          ` : ''}

          ${errorsHtml}
          ${actionsHtml}
        </div>
      </div>
    `;
  }

  function renderBpm() {
    const dossier = getActiveDossier();
    if (!dossier) return '<div class="card">Sin expedientes activos.</div>';

    const focusNodeId = selectedNodeId && window.BPM_NODES[selectedNodeId] ? selectedNodeId : dossier.currentNode;
    const rules = window.BPMEngine.evaluateRules(dossier);
    const pct = window.BPMEngine.getProgressPercent(dossier);

    return `
      <section class="card bpm-header-strip">
        <div class="chips-wrap">
          <span class="chip chip-purple">${esc(dossier.code)} · ${esc(dossier.title)}</span>
          <span class="chip ${statusChipClass(dossier.status)}">${esc(dossier.status)}</span>
          <span class="chip chip-gray">Avance ${pct}%</span>
          <span class="chip ${dossier.reworkCount > 0 ? 'chip-yellow' : 'chip-gray'}">Retornos: ${dossier.reworkCount}</span>
        </div>

        <div class="rules-bar">
          ${window.BUSINESS_RULES.map((r) => {
            const ok = rules[r.id];
            return `<span class="chip ${ok ? 'chip-green' : 'chip-gray'}">${ok ? '✓' : '○'} ${esc(r.id)}</span>`;
          }).join('')}
        </div>
      </section>

      <div class="bpm-workspace">
        <section class="card canvas-card">
          <div class="canvas-toolbar">
            <div class="chips-wrap">
              <span class="chip chip-blue">■ Proceso</span>
              <span class="chip chip-yellow">◆ Decisión / Retorno</span>
              <span class="chip chip-green">■ Aprobado / Fin</span>
              <span class="chip chip-red">■ Excepción</span>
            </div>
            <button id="btnFocusCurrent" class="btn btn-ghost btn-sm" type="button">Ir a nodo activo</button>
          </div>
          <div class="svg-scroll">
            ${buildTikzSvg(dossier, focusNodeId)}
          </div>
        </section>

        ${renderNodeInspector(dossier, focusNodeId)}
      </div>
    `;
  }

  /* ========================================================================
     TAB 3: SEGUIMIENTO & KPIs
     ======================================================================== */
  function renderSeguimiento() {
    const kpis = window.BPMEngine.computeKPIs(state.dossiers);
    const f = state.filters;

    const filtered = state.dossiers.filter((d) => {
      if (f.lane !== 'all' && String(d.lane) !== f.lane) return false;
      if (f.status !== 'all' && d.status !== f.status) return false;
      if (f.role !== 'all' && d.ownerRole !== f.role) return false;
      return true;
    });

    const statuses = Array.from(new Set(state.dossiers.map((d) => d.status)));
    const active = getActiveDossier();

    return `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Expedientes</div>
          <div class="kpi-value">${kpis.total}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Avance promedio</div>
          <div class="kpi-value">${kpis.avgProgress}%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Publicados</div>
          <div class="kpi-value">${kpis.published}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Cumpl. 5 reglas</div>
          <div class="kpi-value">${kpis.rulesComplianceRate}%</div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div class="card-title">Expedientes BPM</div>
          <div class="filter-bar">
            <select id="fltLane" aria-label="Filtrar por nivel">
              <option value="all" ${f.lane === 'all' ? 'selected' : ''}>Todos niveles</option>
              <option value="1" ${f.lane === '1' ? 'selected' : ''}>Nivel 1 · Estratégico</option>
              <option value="2" ${f.lane === '2' ? 'selected' : ''}>Nivel 2 · Táctico</option>
              <option value="3" ${f.lane === '3' ? 'selected' : ''}>Nivel 3 · Operativo</option>
            </select>
            <select id="fltStatus" aria-label="Filtrar por estado">
              <option value="all" ${f.status === 'all' ? 'selected' : ''}>Todos estados</option>
              ${statuses.map((st) => `<option value="${esc(st)}" ${f.status === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}
            </select>
            <select id="fltRole" aria-label="Filtrar por rol">
              <option value="all" ${f.role === 'all' ? 'selected' : ''}>Todos roles</option>
              ${window.BPM_ROLES.map((r) => `<option value="${esc(r.id)}" ${f.role === r.id ? 'selected' : ''}>${esc(r.id)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="dossier-list">
          ${filtered.length === 0 ? '<div class="chip chip-gray">Sin resultados para los filtros</div>' : filtered.map((d) => {
            const pct = window.BPMEngine.getProgressPercent(d);
            const nodeLabel = window.BPM_NODES[d.currentNode]?.label || d.currentNode;
            return `
              <article class="dossier-card ${d.id === state.activeDossierId ? 'active' : ''}" data-select-dossier="${esc(d.id)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:0.86rem;color:var(--navy);">${esc(d.code)} · ${esc(d.title)}</strong>
                  <span class="chip ${statusChipClass(d.status)}">${esc(d.status)}</span>
                </div>
                <div class="chips-wrap">
                  <span class="chip ${laneChipClass(d.lane)}">N${d.lane}</span>
                  <span class="chip chip-gray">${esc(d.ownerRole)}</span>
                  <span class="chip chip-blue">${esc(nodeLabel)}</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;color:var(--text-muted);font-weight:700;">
                  <span>Avance: ${pct}% · Retornos: ${d.reworkCount}</span>
                  <button class="btn btn-primary btn-sm" data-open-bpm="${esc(d.id)}" type="button">Abrir BPM</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div class="card-title">Historial cronológico · ${esc(active ? active.code : '')}</div>
          <span class="chip chip-gray">${active ? active.history.length : 0} eventos</span>
        </div>
        <div class="timeline-list">
          ${active ? [...active.history].reverse().map((h) => `
            <div class="timeline-row">
              <span class="chip ${laneChipClass(h.lane)}">N${h.lane}</span>
              <div>
                <strong>${esc(h.node)}</strong> · <span style="color:var(--navy);font-weight:700;">${esc(h.action)}</span>
                <div style="color:var(--text-muted);font-size:0.73rem;">${esc(h.role)} — ${esc(h.note)}</div>
              </div>
              <span style="font-size:0.71rem;color:var(--text-muted);font-weight:700;">${esc(h.ts)}</span>
            </div>
          `).join('') : ''}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     TAB 4: IA & BIG DATA
     ======================================================================== */
  function renderIA() {
    const seg = state.aiSegment || '7d';
    const kpis = window.BPMEngine.computeKPIs(state.dossiers);
    const active = getActiveDossier();

    const usageMap = {
      '7d': [
        { label: 'Pago QR', pct: 84 },
        { label: 'P2P Celular', pct: 68 },
        { label: 'Recargas', pct: 43 },
        { label: 'Cobro Link', pct: 31 }
      ],
      '30d': [
        { label: 'Pago QR', pct: 79 },
        { label: 'P2P Celular', pct: 72 },
        { label: 'Recargas', pct: 49 },
        { label: 'Cobro Link', pct: 37 }
      ],
      'quincena': [
        { label: 'Pago QR', pct: 91 },
        { label: 'P2P Celular', pct: 86 },
        { label: 'Recargas', pct: 55 },
        { label: 'Cobro Link', pct: 44 }
      ]
    };

    const bars = usageMap[seg] || usageMap['7d'];
    const sla = state.infraStressMode ? '98.40%' : '99.96%';
    const latency = state.infraStressMode ? '640 ms' : '142 ms';
    const failureRisk = Math.min(95, 14 + kpis.reworkTotal * 12 + (state.infraStressMode ? 48 : 0));

    return `
      <div class="ai-grid">
        <section class="card">
          <div class="card-header">
            <div class="card-title">Patrones de uso &amp; Funciones top</div>
            <div class="chips-wrap">
              <button class="chip ${seg === '7d' ? 'chip-blue' : 'chip-gray'}" data-ai-seg="7d" type="button" style="cursor:pointer;">7d</button>
              <button class="chip ${seg === '30d' ? 'chip-blue' : 'chip-gray'}" data-ai-seg="30d" type="button" style="cursor:pointer;">30d</button>
              <button class="chip ${seg === 'quincena' ? 'chip-blue' : 'chip-gray'}" data-ai-seg="quincena" type="button" style="cursor:pointer;">Quincena</button>
            </div>
          </div>
          <div class="bar-chart">
            ${bars.map((b) => `
              <div class="bar-row">
                <span>${esc(b.label)}</span>
                <div class="bar-bg"><div class="bar-val" style="width:${b.pct}%"></div></div>
                <span>${b.pct}%</span>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <div class="card-title">Rendimiento &amp; Predicción de fallas</div>
            <button id="btnToggleStress" class="btn btn-sm ${state.infraStressMode ? 'btn-danger' : 'btn-ghost'}" type="button">
              ${state.infraStressMode ? 'Pico activo' : 'Simular pico'}
            </button>
          </div>
          <div class="chips-wrap" style="margin-bottom:10px;">
            <span class="chip ${state.infraStressMode ? 'chip-red' : 'chip-green'}">SLA: ${sla}</span>
            <span class="chip ${state.infraStressMode ? 'chip-yellow' : 'chip-blue'}">Latencia: ${latency}</span>
            <span class="chip ${failureRisk > 50 ? 'chip-red' : 'chip-green'}">Riesgo falla: ${failureRisk}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${failureRisk}%;background:${failureRisk > 50 ? '#B91C1C' : '#15803D'}"></div></div>
          <div style="margin-top:10px;display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted);font-weight:700;">
            <span>Retornos BPM acumulados: ${kpis.reworkTotal}</span>
            <span>Exp. en Nivel 3: ${kpis.byLane[3] || 0}</span>
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <div class="card-title">Operaciones inusuales · Supervisión</div>
            <span class="chip chip-yellow">Control humano</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${state.wallet.alerts.map((a) => `
              <div class="alert-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:0.82rem;">${esc(a.title)}</strong>
                  <span class="chip ${a.status === 'Pendiente supervisión' ? 'chip-red' : a.status === 'Aprobada' ? 'chip-green' : 'chip-gray'}">
                    Riesgo ${a.riskScore} · ${esc(a.status)}
                  </span>
                </div>
                <div style="font-size:0.74rem;color:var(--text-muted);font-weight:600;">${esc(a.target)} · ${esc(a.channel)} · ${esc(a.time)}</div>
                ${a.status === 'Pendiente supervisión' ? `
                  <div class="action-grid">
                    <button class="btn btn-success btn-sm" data-alert-action="approve" data-alert-id="${esc(a.id)}" type="button">Aprobar</button>
                    <button class="btn btn-danger btn-sm" data-alert-action="block" data-alert-id="${esc(a.id)}" type="button">Bloquear</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <div class="card-title">Asistente virtual &amp; Recomendaciones</div>
            <span class="chip chip-purple">IA Operativa</span>
          </div>
          <div class="chat-box">
            <div class="chat-reply">${esc(aiReplyText)}</div>
            <div class="chips-wrap">
              <button class="chip chip-blue" data-ai-q="estado" type="button" style="cursor:pointer;">Estado ${esc(active ? active.code : '')}</button>
              <button class="chip chip-blue" data-ai-q="cuello" type="button" style="cursor:pointer;">Cuello de botella</button>
              <button class="chip chip-blue" data-ai-q="reglas" type="button" style="cursor:pointer;">Reglas publicación</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
              ${state.wallet.aiRecommendations.map((rec) => `
                <div class="mov-item" style="padding:8px 10px;">
                  <div>
                    <span class="chip chip-purple">${esc(rec.tag)} · ${esc(rec.metric)}</span>
                    <div style="font-size:0.78rem;font-weight:700;margin-top:4px;">${esc(rec.title)}</div>
                  </div>
                  <button class="btn btn-sm ${rec.applied ? 'btn-success' : 'btn-ghost'}" data-rec-id="${esc(rec.id)}" type="button">
                    ${rec.applied ? 'Aplicada' : 'Aplicar'}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     MODALS (NUEVO EXPEDIENTE & PAGAR/TRANSFERIR)
     ======================================================================== */
  function openModal(html) {
    $('modalContainer').innerHTML = html;
    $('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    $('modalBackdrop').classList.add('hidden');
    $('modalContainer').innerHTML = '';
  }

  function openNewDossierModal() {
    openModal(`
      <div class="card-header" style="margin-bottom:4px;">
        <div class="card-title">Nuevo expediente BPM</div>
        <button id="btnCloseModal" class="btn btn-ghost btn-sm" type="button">✕</button>
      </div>
      <div class="field-group">
        <label for="newTitle">Nombre iniciativa *</label>
        <input id="newTitle" type="text" placeholder="Ej. Split de pagos entre amigos" />
      </div>
      <div class="field-group">
        <label for="newCat">Categoría</label>
        <select id="newCat">
          <option value="Pagos Móviles">Pagos Móviles</option>
          <option value="Seguridad & Biometría">Seguridad &amp; Biometría</option>
          <option value="Contactless">Contactless</option>
          <option value="Crédito Digital">Crédito Digital</option>
        </select>
      </div>
      <div class="field-group">
        <label for="newObj">Objetivo funcional *</label>
        <input id="newObj" type="text" placeholder="Ej. Dividir cuenta QR en 2 toques" />
      </div>
      <div id="modalErr" class="error-box hidden"></div>
      <div class="action-grid">
        <button id="btnCancelModal" class="btn btn-ghost" type="button">Cancelar</button>
        <button id="btnCreateDossier" class="btn btn-primary" type="button">Crear en Nivel 1</button>
      </div>
    `);

    $('btnCloseModal').onclick = closeModal;
    $('btnCancelModal').onclick = closeModal;
    $('btnCreateDossier').onclick = () => {
      const title = $('newTitle').value.trim();
      const cat = $('newCat').value;
      const obj = $('newObj').value.trim();
      if (!title || !obj) {
        $('modalErr').textContent = 'Completa nombre y objetivo funcional.';
        $('modalErr').classList.remove('hidden');
        return;
      }
      const created = window.BPMEngine.createDossier(state, title, cat, obj);
      selectedNodeId = created.currentNode;
      lastValidationErrors = [];
      state.activeTab = 'bpm';
      closeModal();
      render();
      showToast(`Expediente ${created.code} creado`);
    };
  }

  function openPayModal() {
    openModal(`
      <div class="card-header" style="margin-bottom:4px;">
        <div class="card-title">Pagar / Transferir · De una</div>
        <button id="btnCloseModal" class="btn btn-ghost btn-sm" type="button">✕</button>
      </div>
      <div class="chips-wrap">
        <span class="chip chip-blue">Disponible: $${state.wallet.balance.toFixed(2)}</span>
        <span class="chip chip-purple">Carlos Mendoza · Quito</span>
      </div>
      <div class="field-group">
        <label for="payType">Canal</label>
        <select id="payType">
          <option value="QR">Pago QR</option>
          <option value="P2P">Transferencia De una</option>
          <option value="Servicio">Recarga / Servicio</option>
        </select>
      </div>
      <div class="field-group">
        <label for="payDest">Destinatario / Comercio *</label>
        <input id="payDest" type="text" placeholder="Ej. Supermaxi Quito" />
      </div>
      <div class="field-group">
        <label for="payAmount">Monto (USD) *</label>
        <input id="payAmount" type="number" step="0.01" min="0.50" placeholder="25.00" />
      </div>
      <div id="modalErr" class="error-box hidden"></div>
      <div class="action-grid">
        <button id="btnCancelModal" class="btn btn-ghost" type="button">Cancelar</button>
        <button id="btnConfirmPay" class="btn btn-deuna" type="button">Confirmar pago</button>
      </div>
    `);

    $('btnCloseModal').onclick = closeModal;
    $('btnCancelModal').onclick = closeModal;
    $('btnConfirmPay').onclick = () => {
      const type = $('payType').value;
      const dest = $('payDest').value.trim();
      const amount = Number($('payAmount').value);
      if (!dest || Number.isNaN(amount) || amount <= 0) {
        $('modalErr').textContent = 'Ingresa destinatario y monto válido.';
        $('modalErr').classList.remove('hidden');
        return;
      }
      if (amount > state.wallet.balance) {
        $('modalErr').textContent = 'Saldo insuficiente.';
        $('modalErr').classList.remove('hidden');
        return;
      }

      state.wallet.balance = Number((state.wallet.balance - amount).toFixed(2));
      state.wallet.monthlyVolume = Number((state.wallet.monthlyVolume + amount).toFixed(2));
      const stamp = window.BPMEngine.nowStamp().slice(11);
      state.wallet.movements.unshift({
        id: `MOV-${Date.now().toString().slice(-4)}`,
        title: `${type === 'QR' ? 'Pago QR' : type} · ${dest}`,
        time: `Hoy · ${stamp}`,
        amount: -amount,
        type,
        status: amount >= 400 ? 'En revisión IA' : 'Completado'
      });

      if (amount >= 400) {
        state.wallet.alerts.unshift({
          id: `ALT-${Date.now().toString().slice(-3)}`,
          title: 'Monto alto fuera de rango',
          target: `${dest} · $${amount.toFixed(2)}`,
          time: 'Ahora',
          riskScore: 82,
          channel: `${type} · App móvil`,
          status: 'Pendiente supervisión'
        });
      }

      window.saveState(state);
      closeModal();
      render();
      showToast(amount >= 400 ? 'Pago enviado con alerta IA para supervisión' : `Pago $${amount.toFixed(2)} completado`);
    };
  }

  /* ========================================================================
     EVENT BINDING & RENDER LOOP
     ======================================================================== */
  function attachMainEvents() {
    if (state.activeTab === 'inicio') {
      $('btnToggleBal').onclick = () => {
        state.wallet.hideBalance = !state.wallet.hideBalance;
        window.saveState(state);
        render();
      };
      $('qaPay').onclick = openPayModal;
      $('btnQuickPayLink').onclick = openPayModal;
      $('qaAlerts').onclick = () => {
        state.activeTab = 'ia';
        window.saveState(state);
        render();
      };
      $('qaDossiers').onclick = () => {
        state.activeTab = 'seguimiento';
        window.saveState(state);
        render();
      };
      $('qaBpm').onclick = () => {
        state.activeTab = 'bpm';
        selectedNodeId = getActiveDossier()?.currentNode || null;
        window.saveState(state);
        render();
      };
    }

    if (state.activeTab === 'bpm') {
      const dossier = getActiveDossier();
      document.querySelectorAll('.tikz-node').forEach((g) => {
        g.onclick = () => {
          selectedNodeId = g.dataset.node;
          lastValidationErrors = [];
          render();
        };
      });

      const btnFocus = $('btnFocusCurrent');
      if (btnFocus) {
        btnFocus.onclick = () => {
          selectedNodeId = dossier.currentNode;
          lastValidationErrors = [];
          render();
        };
      }

      const btnSwitchRole = $('btnSwitchRequiredRole');
      if (btnSwitchRole) {
        btnSwitchRole.onclick = () => {
          state.activeRole = btnSwitchRole.dataset.role;
          lastValidationErrors = [];
          window.saveState(state);
          render();
          showToast(`Rol activo: ${state.activeRole}`);
        };
      }

      document.querySelectorAll('[data-bpm-action]').forEach((btn) => {
        btn.onclick = () => {
          const actionType = btn.dataset.bpmAction;
          const nodeId = selectedNodeId && window.BPM_NODES[selectedNodeId] ? selectedNodeId : dossier.currentNode;
          const formValues = {};
          const checkValues = {};

          document.querySelectorAll('[data-field]').forEach((inp) => {
            formValues[inp.dataset.field] = inp.value;
          });
          document.querySelectorAll('[data-check]').forEach((chk) => {
            checkValues[chk.dataset.check] = chk.checked;
          });
          const obsEl = $('fld_observation');
          const observation = obsEl ? obsEl.value : '';

          const res = window.BPMEngine.applyTransition(state, dossier.id, nodeId, {
            actionType,
            formValues,
            checkValues,
            observation
          });

          if (!res.ok) {
            lastValidationErrors = res.errors;
            render();
            return;
          }

          lastValidationErrors = [];
          selectedNodeId = res.dossier.currentNode;
          render();
          showToast(`Avanzado a: ${res.nextNode ? res.nextNode.label : res.dossier.status}`);
        };
      });
    }

    if (state.activeTab === 'seguimiento') {
      $('fltLane').onchange = (e) => { state.filters.lane = e.target.value; window.saveState(state); render(); };
      $('fltStatus').onchange = (e) => { state.filters.status = e.target.value; window.saveState(state); render(); };
      $('fltRole').onchange = (e) => { state.filters.role = e.target.value; window.saveState(state); render(); };

      document.querySelectorAll('[data-select-dossier]').forEach((card) => {
        card.onclick = (e) => {
          if (e.target.closest('[data-open-bpm]')) return;
          state.activeDossierId = card.dataset.selectDossier;
          window.saveState(state);
          render();
        };
      });

      document.querySelectorAll('[data-open-bpm]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.openBpm;
          state.activeDossierId = id;
          const d = getActiveDossier();
          selectedNodeId = d ? d.currentNode : null;
          lastValidationErrors = [];
          state.activeTab = 'bpm';
          window.saveState(state);
          render();
        };
      });
    }

    if (state.activeTab === 'ia') {
      document.querySelectorAll('[data-ai-seg]').forEach((btn) => {
        btn.onclick = () => {
          state.aiSegment = btn.dataset.aiSeg;
          window.saveState(state);
          render();
        };
      });

      $('btnToggleStress').onclick = () => {
        state.infraStressMode = !state.infraStressMode;
        window.saveState(state);
        render();
        showToast(state.infraStressMode ? 'Simulación de pico activada' : 'Carga normal restaurada');
      };

      document.querySelectorAll('[data-alert-action]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.alertId;
          const act = btn.dataset.alertAction;
          const al = state.wallet.alerts.find((a) => a.id === id);
          if (al) {
            al.status = act === 'approve' ? 'Aprobada' : 'Bloqueada';
            window.saveState(state);
            render();
            showToast(`Alerta ${al.status}`);
          }
        };
      });

      document.querySelectorAll('[data-ai-q]').forEach((btn) => {
        btn.onclick = () => {
          const q = btn.dataset.aiQ;
          const active = getActiveDossier();
          const kpis = window.BPMEngine.computeKPIs(state.dossiers);
          if (q === 'estado' && active) {
            const nodeName = window.BPM_NODES[active.currentNode]?.label || active.currentNode;
            aiReplyText = `${active.code}: ${active.status} en "${nodeName}" (Carril ${active.lane}, rol ${active.ownerRole}).`;
          } else if (q === 'cuello') {
            aiReplyText = `Carril con más carga: N1=${kpis.byLane[1]}, N2=${kpis.byLane[2]}, N3=${kpis.byLane[3]}. Retornos totales: ${kpis.reworkTotal}.`;
          } else if (q === 'reglas') {
            const r = active ? window.BPMEngine.evaluateRules(active) : {};
            const pending = Object.entries(r).filter(([, v]) => !v).map(([k]) => k);
            aiReplyText = pending.length ? `${active.code} pendiente reglas: ${pending.join(', ')}.` : `${active.code} cumple las 5 reglas para publicar.`;
          }
          render();
        };
      });

      document.querySelectorAll('[data-rec-id]').forEach((btn) => {
        btn.onclick = () => {
          const rec = state.wallet.aiRecommendations.find((r) => r.id === btn.dataset.recId);
          if (rec) {
            rec.applied = !rec.applied;
            window.saveState(state);
            render();
            showToast(rec.applied ? 'Recomendación aplicada' : 'Recomendación desactivada');
          }
        };
      });
    }
  }

  function render() {
    syncHeaderAndNav();
    const main = $('mainContent');
    if (state.activeTab === 'inicio') main.innerHTML = renderInicio();
    else if (state.activeTab === 'bpm') main.innerHTML = renderBpm();
    else if (state.activeTab === 'seguimiento') main.innerHTML = renderSeguimiento();
    else main.innerHTML = renderIA();
    attachMainEvents();
  }

  /* ========================================================================
     GLOBAL CONTROLS
     ======================================================================== */
  $('roleSelect').onchange = (e) => {
    state.activeRole = e.target.value;
    lastValidationErrors = [];
    window.saveState(state);
    render();
    showToast(`Rol activo: ${state.activeRole}`);
  };

  $('dossierSelect').onchange = (e) => {
    state.activeDossierId = e.target.value;
    const d = getActiveDossier();
    selectedNodeId = d ? d.currentNode : null;
    lastValidationErrors = [];
    window.saveState(state);
    render();
  };

  $('btnNewDossier').onclick = openNewDossierModal;

  $('btnResetDemo').onclick = () => {
    state = window.createDefaultState();
    window.saveState(state);
    selectedNodeId = getActiveDossier()?.currentNode || null;
    lastValidationErrors = [];
    render();
    showToast('Demo restablecida en localStorage');
  };

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.onclick = () => {
      state.activeTab = btn.dataset.tab;
      if (state.activeTab === 'bpm') {
        selectedNodeId = getActiveDossier()?.currentNode || null;
      }
      lastValidationErrors = [];
      window.saveState(state);
      render();
    };
  });

  $('modalBackdrop').onclick = (e) => {
    if (e.target === $('modalBackdrop')) closeModal();
  };

  render();
})();
