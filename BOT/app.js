(() => {
  'use strict';

  /* ---------- Helpers ---------- */
  const ars = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const usd = (n) => 'USD ' + Number(n).toFixed(0);
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wideDesktop = window.matchMedia('(min-width: 1041px)');

  /* ---------- Choreographed section entrances (Step 9) ---------- */
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  if (reveals.length) {
    if (!('IntersectionObserver' in window) || calmMotion.matches) {
      reveals.forEach((el) => el.classList.add('is-in'));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });

      reveals.forEach((el) => revealObserver.observe(el));

      /* Safety fallback so scrolled elements never remain hidden */
      window.addEventListener('scroll', () => {
        for (const el of reveals) {
          if (el.classList.contains('is-in')) continue;
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.96) {
            el.classList.add('is-in');
            revealObserver.unobserve(el);
          }
        }
      }, { passive: true });
    }
  }

  /* ---------- Mobile navigation sheet ---------- */
  const menuOpen = document.getElementById('menu-open');
  const menuClose = document.getElementById('menu-close');
  const sheet = document.getElementById('mobile-sheet');

  const setSheet = (open) => {
    if (!sheet || !menuOpen) return;
    sheet.hidden = !open;
    menuOpen.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && menuClose) menuClose.focus();
  };

  if (menuOpen) menuOpen.addEventListener('click', () => setSheet(true));
  if (menuClose) menuClose.addEventListener('click', () => { setSheet(false); menuOpen.focus(); });
  document.querySelectorAll('[data-sheet-link]').forEach((el) => {
    el.addEventListener('click', () => setSheet(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet && !sheet.hidden) {
      setSheet(false);
      if (menuOpen) menuOpen.focus();
    }
  });

  /* ---------- Hero vertical 3-frame scroll reel + circuit drift ---------- */
  const hero = document.querySelector('.hero');
  const reelTrack = document.getElementById('hero-reel-track');
  const circuitImg = document.getElementById('circuit-parallax');
  const supportsViewTimeline = CSS.supports && CSS.supports('animation-timeline: view()');

  let scrollRaf = 0;
  const syncScrollVisuals = () => {
    scrollRaf = 0;
    if (hero && reelTrack) {
      if (!wideDesktop.matches || calmMotion.matches) {
        reelTrack.style.setProperty('--reel-y', '-150px');
      } else {
        const rect = hero.getBoundingClientRect();
        const span = Math.max(1, hero.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / span));
        const startY = -145;
        const endY = -360;
        const y = startY + (endY - startY) * progress;
        reelTrack.style.setProperty('--reel-y', `${y.toFixed(1)}px`);
      }
    }

    if (circuitImg && !supportsViewTimeline && !calmMotion.matches) {
      const box = circuitImg.parentElement.getBoundingClientRect();
      const total = window.innerHeight + box.height;
      const p = Math.min(1, Math.max(0, (window.innerHeight - box.top) / total));
      const shift = (-6 + 10 * p).toFixed(2);
      circuitImg.style.transform = `translate3d(0, ${shift}%, 0)`;
    }
  };

  const requestSync = () => {
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(syncScrollVisuals);
  };

  window.addEventListener('scroll', requestSync, { passive: true });
  window.addEventListener('resize', requestSync, { passive: true });
  syncScrollVisuals();

  /* ---------- Pinned story: 4 build stages (8 phases) ---------- */
  const stageLabels = [
    'Ingesta y persistencia WAL',
    'Fichas verificadas y búsqueda RRF',
    'Armador, volatilidad y aislamiento',
    'Telegram, WhatsApp y Panel Flask'
  ];
  const stageEls = [...document.querySelectorAll('[data-stage]')];
  const stageImgs = [...document.querySelectorAll('[data-stage-img]')];
  const treeBtns = [...document.querySelectorAll('[data-jump-stage]')];
  const stageCount = document.getElementById('phases-count');

  const activateStage = (idx) => {
    stageImgs.forEach((img, i) => img.classList.toggle('is-on', i === idx));
    treeBtns.forEach((btn, i) => {
      if (i === idx) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
    if (stageCount && stageLabels[idx]) stageCount.textContent = stageLabels[idx];
  };

  if (stageEls.length && 'IntersectionObserver' in window) {
    const stageObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const idx = Number(entry.target.dataset.stage || 0);
          activateStage(idx);
        }
      }
    }, { rootMargin: '-38% 0px -48% 0px', threshold: 0.05 });

    stageEls.forEach((el) => stageObserver.observe(el));
  }

  treeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jumpStage || 0);
      activateStage(idx);
      const target = stageEls[idx];
      if (target) target.scrollIntoView({ behavior: calmMotion.matches ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- Live Simulator (The Live Thing) ---------- */
  const SCENARIOS = {
    'pc-build': {
      query: '“armar pc gamer con ryzen 5 y 16gb ram”',
      engine: 'ARMADOR_PC_GUIADO · 32 ms',
      compat: '10/10 reglas verificadas (AM5 + DDR5 + PSU 650W)',
      compatTone: 'pos',
      usesLogistics: true,
      items: [
        { sku: 'MCC-CPU-00412', name: 'AMD Ryzen 5 8600G AM5 (iGPU Radeon 760M)', supplier: 'DistriTech', usd: 215, iva: 1.105 },
        { sku: 'MCC-MBD-00188', name: 'Mother B650M DDR5 AM5 mATX', supplier: 'MicroSur', usd: 138, iva: 1.105 },
        { sku: 'MCC-RAM-00904', name: 'Memoria 16GB DDR5 5600MHz UDIMM', supplier: 'MayoristaBA', usd: 62, iva: 1.105 },
        { sku: 'MCC-SSD-00321', name: 'SSD NVMe M.2 1TB PCIe 4.0', supplier: 'NorteComp', usd: 68, iva: 1.105 },
        { sku: 'MCC-PSU-00210', name: 'Fuente 650W 80 Plus Bronze + Gabinete mATX', supplier: 'DistriTech', usd: 112, iva: 1.21 }
      ]
    },
    'typo-roblox': {
      query: '“notbuk barata para q mi hijo juegue roblox sin q se trabe”',
      engine: 'HIBRIDO_VEC_TYPO + SEMANTICO · 38 ms',
      compat: 'Plegado rioplatense (notbuk) + arquetipo gaming inicial',
      compatTone: 'pos',
      usesLogistics: false,
      items: [
        { sku: 'MCC-NBK-00719', name: 'Notebook 15.6" Ryzen 5 7520U · 16GB · SSD 512GB', supplier: 'ImportNet', usd: 495, iva: 1.105 },
        { sku: 'MCC-NBK-00744', name: 'Notebook 15.6" Core i5-1235U · 16GB · SSD 512GB', supplier: 'MayoristaBA', usd: 530, iva: 1.105 }
      ]
    },
    'oos-rtx': {
      query: '“tenés RTX 4060 8GB en stock?”',
      engine: 'GUARDIA_SIN_STOCK · 11 ms',
      compat: 'Modelo numérico sin stock: 0 resultados (cero invención)',
      compatTone: 'warn',
      usesLogistics: false,
      items: []
    },
    'exact-sku': {
      query: '“MCC-CMP-00001”',
      engine: 'FTS5_ESTRICTO · 14 ms',
      compat: 'Coincidencia exacta por SKU sin consumo de red ni API',
      compatTone: 'pos',
      usesLogistics: false,
      items: [
        { sku: 'MCC-CMP-00001', name: 'SSD NVMe 1TB PCIe Gen4 Lectura 5000 MB/s', supplier: 'NorteComp', usd: 68, iva: 1.105 }
      ]
    }
  };

  const state = {
    scenario: 'pc-build',
    role: 'admin',
    channel: 'telegram',
    tc: 1570,
    vol: 4,
    suppliers: 4,
    cuotas: 1,
    acceptedRequote: false
  };

  const simRoot = document.getElementById('sim-root');
  const simBadges = document.getElementById('sim-badges');
  const simRoleTag = document.getElementById('sim-role-tag');
  const simQueryMeta = document.getElementById('sim-query-meta');
  const simQueryText = document.getElementById('sim-query-text');
  const simThead = document.getElementById('sim-thead');
  const simTbody = document.getElementById('sim-tbody');
  const simTotals = document.getElementById('sim-totals');
  const simAlert = document.getElementById('sim-alert');
  const simChannelNote = document.getElementById('sim-channel-note');

  const ctrlScenario = document.getElementById('ctrl-scenario');
  const ctrlTc = document.getElementById('ctrl-tc');
  const ctrlVol = document.getElementById('ctrl-vol');
  const valTc = document.getElementById('val-tc');
  const valVol = document.getElementById('val-vol');
  const simReset = document.getElementById('sim-reset');
  const ctrlMoreBtn = document.getElementById('ctrl-more-btn');

  const CUOTA_MULT = { 1: 1, 3: 1.15, 6: 1.25, 12: 1.45 };
  const UMBRAL_BLOQUEO = 10;

  const renderSim = () => {
    const sc = SCENARIOS[state.scenario];
    if (!sc || !simBadges) return;

    const isAdmin = state.role === 'admin';
    const volFactor = 1 + state.vol / 100;
    const isBlocked = sc.items.length > 0 && state.vol > UMBRAL_BLOQUEO && !state.acceptedRequote;
    const extraSuppliers = sc.usesLogistics ? Math.max(0, state.suppliers - 3) : 0;
    const logisticsCost = extraSuppliers * 3500;
    const cuotaMult = CUOTA_MULT[state.cuotas] || 1;

    valTc.textContent = ars(state.tc);
    valVol.textContent = `${state.vol >= 0 ? '+' : ''}${state.vol}%`;

    const channelLabel = state.channel === 'telegram' ? 'Telegram IPv4' : 'WhatsApp Evolution v2';
    simBadges.innerHTML =
      `<span class="ui-pill">${sc.engine}</span>` +
      `<span class="ui-pill ui-pill--${sc.compatTone}">${sc.compat}</span>` +
      `<span class="ui-pill">${channelLabel}</span>`;

    simRoleTag.textContent = isAdmin ? 'ADMIN · 11 AGENT_TOOLS' : 'REVENDEDOR · 8 RESELLER_TOOLS';
    simQueryMeta.textContent = `Consulta entrante · ${channelLabel}`;
    simQueryText.textContent = sc.query;
    simChannelNote.textContent = state.channel === 'telegram'
      ? 'Formato Markdown Telegram · HTTPX IPv4 0.0.0.0'
      : 'Formato WhatsApp (*negrita* / _cursiva_) · presencia composing 1,5 s';

    if (sc.items.length === 0) {
      simThead.innerHTML = '<tr><th>Resultado de búsqueda</th><th class="num">Stock</th></tr>';
      simTbody.innerHTML = '<tr><td><strong>RTX 4060 8GB</strong><span class="sim-sku">Regla anti-alucinación activa: no se sustituye por otra GPU.</span></td><td class="num">0</td></tr>';
      simTotals.innerHTML =
        `<div class="sim-kpi"><span class="sim-kpi-label">Resultados</span><span class="sim-kpi-val">0</span></div>` +
        `<div class="sim-kpi"><span class="sim-kpi-label">Latencia FTS5</span><span class="sim-kpi-val">11 ms</span></div>` +
        `<div class="sim-kpi"><span class="sim-kpi-label">Registro demanda</span><span class="sim-kpi-val">Guardado</span></div>`;
      simAlert.className = 'sim-alert sim-alert--zero';
      simAlert.textContent = isAdmin
        ? 'Sin stock para RTX 4060 8GB. Se registró en busquedas_sin_stock para alertar en el Radar cuando reingrese en listas mayoristas.'
        : 'En este momento no hay stock de RTX 4060 8GB. Podemos avisarte apenas vuelva a ingresar o cotizar otro modelo que nos indiques.';
      return;
    }

    if (isAdmin) {
      simThead.innerHTML = '<tr><th>Componente y mayorista</th><th class="num col-hide-sm">USD</th><th class="num col-hide-sm">Costo c/IVA</th><th class="num">L1 Transfer</th></tr>';
    } else {
      simThead.innerHTML = '<tr><th>Componente (sanitizado en Python)</th><th class="num">Precio sugerido</th></tr>';
    }

    let sumCost = 0;
    let sumL1Transfer = 0;
    let sumL2Directo = 0;
    let rowsHtml = '';

    sc.items.forEach((item) => {
      const costoArs = item.usd * state.tc * item.iva * volFactor;
      const l1Transfer = costoArs * 1.16;
      const l2Directo = costoArs * (1.10 / 0.95);
      sumCost += costoArs;
      sumL1Transfer += l1Transfer;
      sumL2Directo += l2Directo;

      if (isAdmin) {
        rowsHtml += `<tr><td><strong>${item.name}</strong><span class="sim-sku">${item.sku} · ${item.supplier} · ${usd(item.usd)}</span></td><td class="num col-hide-sm">${usd(item.usd)}</td><td class="num col-hide-sm">${ars(costoArs)}</td><td class="num">${ars(l1Transfer)}</td></tr>`;
      } else {
        rowsHtml += `<tr><td><strong>${item.name}</strong><span class="sim-sku">${item.sku} · Disponible</span></td><td class="num">${ars(l2Directo)}</td></tr>`;
      }
    });

    if (logisticsCost > 0) {
      sumCost += logisticsCost;
      sumL1Transfer += logisticsCost;
      sumL2Directo += logisticsCost;
      if (isAdmin) {
        rowsHtml += `<tr><td><strong>Logística consolidada</strong><span class="sim-sku">${state.suppliers} mayoristas (${extraSuppliers} extra × $3.500 ARS)</span></td><td class="num col-hide-sm">ARS</td><td class="num col-hide-sm">${ars(logisticsCost)}</td><td class="num">${ars(logisticsCost)}</td></tr>`;
      } else {
        rowsHtml += `<tr><td><strong>Logística de armado</strong><span class="sim-sku">Consolidación multimarca</span></td><td class="num">${ars(logisticsCost)}</td></tr>`;
      }
    }

    simTbody.innerHTML = rowsHtml;

    const finalTotal = (isAdmin ? sumL1Transfer : sumL2Directo) * cuotaMult;
    const installmentText = state.cuotas === 1
      ? ars(finalTotal)
      : `${state.cuotas} × ${ars(finalTotal / state.cuotas)}`;

    if (isAdmin) {
      simTotals.innerHTML =
        `<div class="sim-kpi"><span class="sim-kpi-label">Costo total c/IVA</span><span class="sim-kpi-val">${ars(sumCost)}</span></div>` +
        `<div class="sim-kpi"><span class="sim-kpi-label">L1 Transfer</span><span class="sim-kpi-val">${ars(sumL1Transfer)}</span></div>` +
        `<div class="sim-kpi"><span class="sim-kpi-label">${state.cuotas === 1 ? 'Contado L1' : `${state.cuotas} cuotas (+${Math.round((cuotaMult - 1) * 100)}%)`}</span><span class="sim-kpi-val">${installmentText}</span></div>`;
    } else {
      simTotals.innerHTML =
        `<div class="sim-kpi"><span class="sim-kpi-label">Total lista cliente</span><span class="sim-kpi-val">${ars(sumL2Directo)}</span></div>` +
        `<div class="sim-kpi"><span class="sim-kpi-label">${state.cuotas === 1 ? 'Pago contado' : `${state.cuotas} cuotas`}</span><span class="sim-kpi-val">${installmentText}</span></div>` +
        `<div class="sim-kpi"><span class="sim-kpi-label">Costos y mayoristas</span><span class="sim-kpi-val">Ocultos</span></div>`;
    }

    if (isBlocked) {
      simAlert.className = 'sim-alert sim-alert--locked';
      if (isAdmin) {
        simAlert.innerHTML = `<strong>BLOQUEO POR VOLATILIDAD (+${state.vol}% &gt; umbral 10%).</strong> El costo mayorista respecto a la referencia subió ${state.vol}%. El envío de pedido queda bloqueado hasta aceptar el precio recotizado. <button type="button" class="ui-action-btn ui-action-btn--primary" style="margin-left:8px" id="accept-requote">Aceptar recotizado</button>`;
      } else {
        simAlert.innerHTML = `<strong>PRESUPUESTO DESACTUALIZADO (+${state.vol}%).</strong> Uno o más artículos actualizaron su valor desde la cotización anterior. Confirmá el nuevo total para habilitar el pedido. <button type="button" class="ui-action-btn ui-action-btn--primary" style="margin-left:8px" id="accept-requote">Aceptar nuevo total</button>`;
      }
      const acceptBtn = document.getElementById('accept-requote');
      if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
          state.acceptedRequote = true;
          renderSim();
        });
      }
    } else {
      simAlert.className = 'sim-alert sim-alert--ok';
      if (state.vol > UMBRAL_BLOQUEO && state.acceptedRequote) {
        simAlert.textContent = `Recotización (+${state.vol}%) aceptada manualmente. Compuerta desbloqueada para generar pedido #PED-042 o emitir PDF 1.4.`;
      } else {
        const sign = state.vol >= 0 ? `+${state.vol}%` : `${state.vol}%`;
        simAlert.textContent = isAdmin
          ? `Variación de costo (${sign}) dentro del umbral del 10%. Pedido habilitado con las 4 listas calculadas y PDF listo.`
          : `Cotización vigente (${sign} respecto a referencia). Lista para enviar por ${channelLabel} o generar PDF con tu logo.`;
      }
    }
  };

  if (ctrlScenario) {
    ctrlScenario.addEventListener('change', (e) => {
      state.scenario = e.target.value;
      state.acceptedRequote = false;
      renderSim();
    });
  }

  if (ctrlTc) {
    ctrlTc.addEventListener('input', (e) => {
      state.tc = Number(e.target.value);
      renderSim();
    });
  }

  if (ctrlVol) {
    ctrlVol.addEventListener('input', (e) => {
      state.vol = Number(e.target.value);
      state.acceptedRequote = false;
      renderSim();
    });
  }

  const bindToggleGroup = (attr, key, parser = (v) => v) => {
    const btns = [...document.querySelectorAll(`[data-${attr}]`)];
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state[key] = parser(btn.dataset[attr]);
        state.acceptedRequote = false;
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderSim();
      });
    });
  };

  bindToggleGroup('role', 'role');
  bindToggleGroup('suppliers', 'suppliers', Number);
  bindToggleGroup('cuotas', 'cuotas', Number);
  bindToggleGroup('channel', 'channel');

  if (simReset) {
    simReset.addEventListener('click', () => {
      state.scenario = 'pc-build';
      state.role = 'admin';
      state.channel = 'telegram';
      state.tc = 1570;
      state.vol = 4;
      state.suppliers = 4;
      state.cuotas = 1;
      state.acceptedRequote = false;
      if (ctrlScenario) ctrlScenario.value = 'pc-build';
      if (ctrlTc) ctrlTc.value = '1570';
      if (ctrlVol) ctrlVol.value = '4';
      document.querySelectorAll('[data-role]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === 'admin')));
      document.querySelectorAll('[data-suppliers]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.suppliers === '4')));
      document.querySelectorAll('[data-cuotas]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cuotas === '1')));
      document.querySelectorAll('[data-channel]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.channel === 'telegram')));
      renderSim();
    });
  }

  const simControls = document.getElementById('sim-controls');
  if (ctrlMoreBtn && simControls) {
    ctrlMoreBtn.addEventListener('click', () => {
      const expanded = simControls.classList.toggle('is-expanded');
      ctrlMoreBtn.setAttribute('aria-expanded', String(expanded));
      ctrlMoreBtn.textContent = expanded ? 'Ocultar controles avanzados' : 'Mostrar 3 controles avanzados';
    });
  }

  renderSim();

  /* ---------- Interactive Specs Queue fragment (Cell 3) ---------- */
  const specStatus = document.getElementById('spec-queue-status');
  const specApprove = document.getElementById('spec-approve-btn');
  const specReject = document.getElementById('spec-reject-btn');

  if (specStatus && specApprove && specReject) {
    specApprove.addEventListener('click', () => {
      specStatus.className = 'ui-pill ui-pill--pos';
      specStatus.textContent = 'Aprobada en DB';
    });
    specReject.addEventListener('click', () => {
      specStatus.className = 'ui-pill ui-pill--neg';
      specStatus.textContent = 'Rechazada';
    });
  }

  /* ---------- Agenda tabs (Section 5: Trampas / Panel / Stack) ---------- */
  const tabs = [...document.querySelectorAll('.agenda-tab[role="tab"]')];
  const panels = [...document.querySelectorAll('.agenda-panel[role="tabpanel"]')];

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      panels.forEach((p) => { p.hidden = p.id !== targetId; });
    });
  });

  /* ---------- CTA Blank Form: Section 1 generator + Copy prompt ---------- */
  const form = document.getElementById('blueprint-form');
  const clientInput = document.getElementById('client-name');
  const promptCode = document.getElementById('generated-prompt');
  const paramList = document.getElementById('generated-params');
  const copyBtn = document.getElementById('copy-prompt-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  const derivePrefix = (raw) => {
    const clean = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').trim();
    if (!clean) return 'MCC';
    const uppers = clean.match(/[A-Z]/g);
    if (uppers && uppers.length >= 2) return uppers.slice(0, 3).join('');
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return parts.slice(0, 3).map((p) => p[0].toUpperCase()).join('');
    return clean.slice(0, 3).toUpperCase();
  };

  const deriveSlug = (raw) => {
    const clean = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    return `${clean || 'micasa'}_bot`;
  };

  let latestPromptText = '';

  const renderBlueprintConfig = () => {
    if (!clientInput || !promptCode || !paramList) return;
    const empresa = clientInput.value.trim() || 'MiCasaComputacion';
    const prefijo = derivePrefix(empresa);
    const instancia = deriveSlug(empresa);

    latestPromptText =
`Construí el proyecto completo paso a paso siguiendo exactamente BLUEPRINT_CREAR_BOT_INFORMATICA.md con los parámetros de la Sección 1:

- NOMBRE_EMPRESA: ${empresa}
- PREFIJO_SKU: ${prefijo} (ej. ${prefijo}-CMP-00001)
- INSTANCIA_WHATSAPP: ${instancia}
- EXCEL_MAESTRO: Catalogo_Unificado.xlsx
- TC_INICIAL: 1570.0
- UMBRAL_BLOQUEO_SUBA_COSTO_PCT: 10
- MAX_PROVEEDORES_SIN_LOGISTICA: 3
- COSTO_LOGISTICA_POR_PROVEEDOR: 3500`;

    promptCode.textContent = latestPromptText;

    paramList.innerHTML =
      `<div class="cta-param-row"><dt>NOMBRE_EMPRESA</dt><dd>${empresa}</dd></div>` +
      `<div class="cta-param-row"><dt>PREFIJO_SKU</dt><dd>${prefijo}-CMP-00001</dd></div>` +
      `<div class="cta-param-row"><dt>INSTANCIA_WHATSAPP</dt><dd>${instancia}</dd></div>` +
      `<div class="cta-param-row"><dt>TC_INICIAL / VOLATILIDAD</dt><dd>$1.570 ARS · 10%</dd></div>` +
      `<div class="cta-param-row"><dt>LOGÍSTICA EXTRA (&gt; 3)</dt><dd>$3.500 ARS / proveedor</dd></div>`;
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      renderBlueprintConfig();
      if (copyFeedback) copyFeedback.textContent = 'Parámetros actualizados para ' + (clientInput.value.trim() || 'MiCasaComputacion') + '.';
    });
  }

  if (clientInput) {
    clientInput.addEventListener('input', () => {
      renderBlueprintConfig();
      if (copyFeedback) copyFeedback.textContent = '';
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(latestPromptText);
        if (copyFeedback) copyFeedback.textContent = 'Prompt y Sección 1 copiados al portapapeles.';
      } catch {
        if (copyFeedback) copyFeedback.textContent = 'Seleccioná el bloque de código para copiar manualmente.';
      }
    });
  }

  renderBlueprintConfig();
})();
