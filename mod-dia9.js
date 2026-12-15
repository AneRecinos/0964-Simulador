/* ==================== MÓDULO 10: FEEDBACK DIGITAL Y LATCHES SR / D (DÍA 9) ==================== */
let m10State = {
  type: 'sr_nor', // 'bistable', 'sr_nor', 'sr_nand', 'gated_sr', 'latch_d'
  S: 0, R: 0, EN: 1, D: 0,
  Q: 0, Qn: 1,
  forbiddenActive: false,
  raceCondition: false,
  raceWinner: 'nor1', // 'nor1' | 'nor2' | 'osc'
  history: []
};

// Estado del Cronograma Interactivo (8 intervalos t0..t7)
let m10Wave = {
  mode: 'sr_nor', // 'sr_nor', 'sr_nand', 'gated_sr', 'latch_d'
  initQ: 0,
  en: [1, 1, 1, 1, 1, 1, 1, 1],
  a:  [0, 1, 0, 0, 0, 1, 0, 0], // S o S' o D
  b:  [0, 0, 0, 1, 0, 1, 0, 0]  // R o R'
};

function renderM10All() {
  if (typeof m10SolveCurrent === 'function') m10SolveCurrent();
  renderM10Live();
  renderM10Wave();
  renderM10Meta();
  renderM10Debounce();
}

function m10SetType(t) {
  m10State.type = t;
  m10State.forbiddenActive = false;
  m10State.raceCondition = false;
  if (t === 'sr_nand') { m10State.S = 1; m10State.R = 1; m10State.Q = 0; m10State.Qn = 1; }
  else { m10State.S = 0; m10State.R = 0; m10State.EN = 1; m10State.D = 0; m10State.Q = 0; m10State.Qn = 1; }
  m10State.history = [{ step: 0, action: 'Estado inicial', q: m10State.Q, qn: m10State.Qn }];
  renderM10Live();
}

function m10ToggleIn(key) {
  m10State[key] = 1 - m10State[key];
  m10StepLogic(`Cambio ${key} → ${m10State[key]}`);
}

function m10Pulse(which) {
  if (m10State.type === 'sr_nor') {
    m10State.S = which === 'S' ? 1 : 0; m10State.R = which === 'R' ? 1 : 0;
    m10StepLogic(`Pulso ${which}=1`);
    m10State.S = 0; m10State.R = 0;
    m10StepLogic('Soltar a Hold (0,0)');
  } else if (m10State.type === 'sr_nand') {
    m10State.S = which === 'S' ? 0 : 1; m10State.R = which === 'R' ? 0 : 1;
    m10StepLogic(`Pulso ${which}'=0`);
    m10State.S = 1; m10State.R = 1;
    m10StepLogic('Soltar a Hold (1,1)');
  }
}

function m10InjectBistable(val) {
  m10State.Q = val;
  m10State.Qn = 1 - val;
  m10State.history.push({ step: m10State.history.length, action: `Perturbación externa → ${val}`, q: m10State.Q, qn: m10State.Qn });
  renderM10Live();
}

function m10StepLogic(label) {
  const t = m10State.type;
  let action = '';
  m10State.raceCondition = false;

  if (t === 'sr_nor') {
    const { S, R } = m10State;
    if (S === 1 && R === 1) {
      m10State.Q = 0; m10State.Qn = 0; m10State.forbiddenActive = true;
      action = 'PROHIBIDO (S=1, R=1 → Q=Q\'=0)';
    } else if (S === 0 && R === 0) {
      if (m10State.forbiddenActive) {
        m10State.forbiddenActive = false; m10State.raceCondition = true;
        if (m10State.raceWinner === 'nor1') { m10State.Q = 1; m10State.Qn = 0; action = 'CARRERA (11→00): gana NOR 1 → Q=1'; }
        else if (m10State.raceWinner === 'nor2') { m10State.Q = 0; m10State.Qn = 1; action = 'CARRERA (11→00): gana NOR 2 → Q=0'; }
        else { m10State.Q = '?'; m10State.Qn = '?'; action = 'CARRERA IDEAL: Oscilación 00↔11 / Metaestable'; }
      } else {
        if (m10State.Q === '?') { m10State.Q = 0; m10State.Qn = 1; }
        action = 'Hold / Retención (0,0)';
      }
    } else if (S === 1 && R === 0) {
      m10State.forbiddenActive = false; m10State.Q = 1; m10State.Qn = 0;
      action = 'SET (Q → 1)';
    } else {
      m10State.forbiddenActive = false; m10State.Q = 0; m10State.Qn = 1;
      action = 'RESET (Q → 0)';
    }
  } else if (t === 'sr_nand') {
    const S = m10State.S, R = m10State.R;
    if (S === 0 && R === 0) {
      m10State.Q = 1; m10State.Qn = 1; m10State.forbiddenActive = true;
      action = 'PROHIBIDO (S\'=0, R\'=0 → Q=Q\'=1)';
    } else if (S === 1 && R === 1) {
      if (m10State.forbiddenActive) {
        m10State.forbiddenActive = false; m10State.raceCondition = true;
        if (m10State.raceWinner === 'nor1') { m10State.Q = 1; m10State.Qn = 0; action = 'CARRERA (00→11): gana NAND 1 → Q=1'; }
        else if (m10State.raceWinner === 'nor2') { m10State.Q = 0; m10State.Qn = 1; action = 'CARRERA (00→11): gana NAND 2 → Q=0'; }
        else { m10State.Q = '?'; m10State.Qn = '?'; action = 'CARRERA IDEAL: Indeterminado'; }
      } else {
        if (m10State.Q === '?') { m10State.Q = 0; m10State.Qn = 1; }
        action = 'Hold / Reposo (1,1)';
      }
    } else if (S === 0 && R === 1) {
      m10State.forbiddenActive = false; m10State.Q = 1; m10State.Qn = 0;
      action = 'SET activo en bajo (S\'=0 → Q=1)';
    } else {
      m10State.forbiddenActive = false; m10State.Q = 0; m10State.Qn = 1;
      action = 'RESET activo en bajo (R\'=0 → Q=0)';
    }
  } else if (t === 'gated_sr') {
    const { EN, S, R } = m10State;
    if (EN === 0) {
      if (m10State.forbiddenActive) {
        m10State.forbiddenActive = false; m10State.raceCondition = true;
        m10State.Q = m10State.raceWinner === 'nor1' ? 1 : (m10State.raceWinner === 'nor2' ? 0 : '?');
        m10State.Qn = m10State.Q === '?' ? '?' : 1 - m10State.Q;
        action = 'CARRERA al bajar EN→0 con S=R=1';
      } else {
        action = 'Opaco / Aislado (EN=0 → Hold)';
      }
    } else {
      if (S === 1 && R === 1) { m10State.Q = 1; m10State.Qn = 1; m10State.forbiddenActive = true; action = 'PROHIBIDO (EN=1, S=1, R=1)'; }
      else if (S === 0 && R === 0) { m10State.forbiddenActive = false; action = 'Transparente — Hold'; }
      else if (S === 1 && R === 0) { m10State.forbiddenActive = false; m10State.Q = 1; m10State.Qn = 0; action = 'Transparente — SET (Q=1)'; }
      else { m10State.forbiddenActive = false; m10State.Q = 0; m10State.Qn = 1; action = 'Transparente — RESET (Q=0)'; }
    }
  } else if (t === 'latch_d') {
    const { EN, D } = m10State;
    if (EN === 0) action = 'Opaco / Dato congelado (EN=0)';
    else { m10State.Q = D; m10State.Qn = 1 - D; action = `Transparente (EN=1 → Q copia D=${D})`; }
  }

  m10State.history.push({ step: m10State.history.length, action: `${label} ⇒ ${action}`, q: m10State.Q, qn: m10State.Qn });
  if (m10State.history.length > 8) m10State.history.shift();
  renderM10Live();
}

function renderM10Live() {
  const t = m10State.type;
  const isLight = document.documentElement.classList.contains('light');
  const cHigh = '#10b981', cWarn = '#ef4444', cLow = isLight ? '#94a3b8' : '#64748b';
  const cCard = isLight ? '#f8fafc' : '#1a2542', cText = isLight ? '#0f172a' : '#eef2ff';
  const wireCol = v => v === '?' ? '#f59e0b' : (v === 1 ? cHigh : cLow);

  // Controles según tipo
  let ctrlHtml = '';
  if (t === 'bistable') {
    ctrlHtml = `
      <div class="pill-row">
        <button class="btn btn-sm" onclick="m10InjectBistable(0)">Forzar bucle a 0</button>
        <button class="btn btn-sm btn-primary" onclick="m10InjectBistable(1)">Forzar bucle a 1</button>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-top:6px;">Sin entradas externas S/R, el par de inversores sostiene indefinidamente el último estado.</div>`;
  } else if (t === 'sr_nor' || t === 'sr_nand') {
    const isNand = t === 'sr_nand';
    const lblS = isNand ? "S'" : "S", lblR = isNand ? "R'" : "R";
    ctrlHtml = `
      <div class="pill-row">
        <button class="btn ${m10State.S?'btn-primary':''}" onclick="m10ToggleIn('S')">${lblS} = ${m10State.S}</button>
        <button class="btn ${m10State.R?'btn-primary':''}" onclick="m10ToggleIn('R')">${lblR} = ${m10State.R}</button>
        <button class="btn btn-sm btn-accent" onclick="m10Pulse('S')">Pulso momentáneo SET</button>
        <button class="btn btn-sm btn-danger" onclick="m10Pulse('R')">Pulso momentáneo RESET</button>
        <select onchange="m10State.raceWinner=this.value" style="width:auto;padding:5px 8px;font-size:12px;" title="Simular asimetría física t_pd al salir del estado prohibido">
          <option value="nor1" ${m10State.raceWinner==='nor1'?'selected':''}>Silicio real: gana rama Q (t_pd menor)</option>
          <option value="nor2" ${m10State.raceWinner==='nor2'?'selected':''}>Silicio real: gana rama Q'</option>
          <option value="osc" ${m10State.raceWinner==='osc'?'selected':''}>Compuertas idénticas (oscila / ?)</option>
        </select>
      </div>`;
  } else if (t === 'gated_sr') {
    ctrlHtml = `
      <div class="pill-row">
        <button class="btn ${m10State.EN?'btn-accent':''}" onclick="m10ToggleIn('EN')">EN (Enable) = ${m10State.EN}</button>
        <button class="btn ${m10State.S?'btn-primary':''}" onclick="m10ToggleIn('S')">S = ${m10State.S}</button>
        <button class="btn ${m10State.R?'btn-primary':''}" onclick="m10ToggleIn('R')">R = ${m10State.R}</button>
      </div>`;
  } else {
    ctrlHtml = `
      <div class="pill-row">
        <button class="btn ${m10State.EN?'btn-accent':''}" onclick="m10ToggleIn('EN')">EN (Enable) = ${m10State.EN}</button>
        <button class="btn ${m10State.D?'btn-primary':''}" onclick="m10ToggleIn('D')">D (Dato) = ${m10State.D}</button>
      </div>`;
  }
  document.getElementById('m10Controls').innerHTML = ctrlHtml;

  // Dibujar SVG esquemático con lazo cruzado real
  let svg = `<svg width="560" height="230" viewBox="0 0 560 230" style="display:block;min-width:540px;">`;
  const qCol = wireCol(m10State.Q), qnCol = wireCol(m10State.Qn);

  if (t === 'bistable') {
    svg += `
      <path d="M 160 65 L 380 65" stroke="${qnCol}" stroke-width="3" fill="none" />
      <path d="M 380 65 L 380 165 L 120 165 L 120 110 L 140 110" stroke="${qnCol}" stroke-width="2.5" fill="none" />
      <path d="M 380 165 L 470 165" stroke="${qCol}" stroke-width="3" fill="none" />
      <path d="M 320 165 L 470 165" stroke="${qCol}" stroke-width="3" fill="none" />
      <path d="M 420 165 L 420 205 L 80 205 L 80 65 L 140 65" stroke="${qCol}" stroke-width="2.5" fill="none" />
      ${drawGateShape('NOT', 210, 65, cCard, qnCol, cText)}
      ${drawGateShape('NOT', 280, 165, cCard, qCol, cText)}
      <text x="310" y="55" font-size="13" font-family="monospace" font-weight="700" fill="${qnCol}">Q'=${m10State.Qn}</text>
      <text x="480" y="170" font-size="14" font-family="monospace" font-weight="700" fill="${qCol}">Q=${m10State.Q}</text>
    `;
  } else {
    const isNandCore = (t === 'sr_nand' || t === 'gated_sr' || t === 'latch_d');
    const coreOp = isNandCore ? 'NAND' : 'NOR';
    const topLabel = t === 'sr_nor' ? `R=${m10State.R}` : (t === 'sr_nand' ? `S'=${m10State.S}` : (t === 'gated_sr' ? `S=${m10State.S}` : `D=${m10State.D}`));
    const botLabel = t === 'sr_nor' ? `S=${m10State.S}` : (t === 'sr_nand' ? `R'=${m10State.R}` : (t === 'gated_sr' ? `R=${m10State.R}` : `D'=${1-m10State.D}`));
    const topInVal = (t === 'sr_nor') ? m10State.R : (t === 'sr_nand' ? m10State.S : ((t === 'gated_sr' ? (m10State.EN & m10State.S) : (m10State.EN & m10State.D)) ? 0 : 1));
    const botInVal = (t === 'sr_nor') ? m10State.S : (t === 'sr_nand' ? m10State.R : ((t === 'gated_sr' ? (m10State.EN & m10State.R) : (m10State.EN & (1 - m10State.D))) ? 0 : 1));

    const gateTopX = (t === 'gated_sr' || t === 'latch_d') ? 320 : 250;
    const gateBotX = gateTopX;

    if (t === 'gated_sr' || t === 'latch_d') {
      const enCol = wireCol(m10State.EN);
      const rawA = t === 'gated_sr' ? m10State.S : m10State.D;
      const rawB = t === 'gated_sr' ? m10State.R : (1 - m10State.D);
      svg += `<line x1="25" y1="45" x2="114" y2="45" stroke="${wireCol(rawA)}" stroke-width="3" />`;
      svg += `<line x1="25" y1="185" x2="114" y2="185" stroke="${wireCol(rawB)}" stroke-width="3" />`;
      svg += `<line x1="55" y1="115" x2="90" y2="115" stroke="${enCol}" stroke-width="3" />`;
      svg += `<path d="M 90 65 L 90 165 L 114 165 M 90 65 L 114 65" stroke="${enCol}" stroke-width="2.5" fill="none" />`;
      svg += `<text x="14" y="120" font-size="12" font-family="monospace" font-weight="700" fill="${enCol}">EN=${m10State.EN}</text>`;
      svg += drawGateShape('NAND', 140, 55, cCard, wireCol(topInVal), cText);
      svg += drawGateShape('NAND', 140, 175, cCard, wireCol(botInVal), cText);
      svg += `<line x1="172" y1="55" x2="${gateTopX-26}" y2="55" stroke="${wireCol(topInVal)}" stroke-width="3" />`;
      svg += `<line x1="172" y1="175" x2="${gateBotX-26}" y2="175" stroke="${wireCol(botInVal)}" stroke-width="3" />`;
      svg += `<text x="195" y="45" font-size="12" font-family="monospace" fill="${wireCol(topInVal)}">S'=${topInVal}</text>`;
      svg += `<text x="195" y="195" font-size="12" font-family="monospace" fill="${wireCol(botInVal)}">R'=${botInVal}</text>`;
    } else {
      svg += `<line x1="55" y1="55" x2="${gateTopX-26}" y2="55" stroke="${wireCol(topInVal)}" stroke-width="3" />`;
      svg += `<line x1="55" y1="175" x2="${gateBotX-26}" y2="175" stroke="${wireCol(botInVal)}" stroke-width="3" />`;
    }

    svg += `<text x="12" y="50" font-size="13" font-family="monospace" font-weight="700" fill="${cText}">${topLabel}</text>`;
    svg += `<text x="12" y="190" font-size="13" font-family="monospace" font-weight="700" fill="${cText}">${botLabel}</text>`;

    // Cables cruzados de realimentación (Q <-> Q')
    const outX = gateTopX + 34, crossLeft = gateTopX - 42;
    svg += `<line x1="${outX}" y1="65" x2="480" y2="65" stroke="${qCol}" stroke-width="3" />`;
    svg += `<line x1="${outX}" y1="165" x2="480" y2="165" stroke="${qnCol}" stroke-width="3" />`;
    svg += `<path d="M ${outX+25} 65 L ${outX+25} 98 L ${crossLeft} 135 L ${crossLeft} 155 L ${gateBotX-26} 155" stroke="${qCol}" stroke-width="2.4" fill="none" />`;
    svg += `<path d="M ${outX+45} 165 L ${outX+45} 135 L ${crossLeft} 98 L ${crossLeft} 75 L ${gateTopX-26} 75" stroke="${qnCol}" stroke-width="2.4" fill="none" />`;

    svg += drawGateShape(coreOp, gateTopX, 65, cCard, qCol, cText);
    svg += drawGateShape(coreOp, gateBotX, 165, cCard, qnCol, cText);

    svg += `<circle cx="498" cy="65" r="18" fill="${m10State.Q===1?'rgba(16,185,129,0.22)':cCard}" stroke="${qCol}" stroke-width="2.5" />`;
    svg += `<text x="498" y="70" text-anchor="middle" font-size="13" font-family="monospace" font-weight="700" fill="${qCol}">Q=${m10State.Q}</text>`;
    svg += `<circle cx="498" cy="165" r="18" fill="${m10State.Qn===1?'rgba(16,185,129,0.22)':cCard}" stroke="${qnCol}" stroke-width="2.5" />`;
    svg += `<text x="498" y="170" text-anchor="middle" font-size="13" font-family="monospace" font-weight="700" fill="${qnCol}">Q'=${m10State.Qn}</text>`;
  }
  svg += '</svg>';
  document.getElementById('m10SvgWrap').innerHTML = svg;

  // Alerta de estado
  let statusHtml = '';
  if (m10State.forbiddenActive) {
    statusHtml = `<div class="alert alert-danger"><strong>ESTADO PROHIBIDO ACTIVO:</strong> Q = Q' = ${m10State.Q}. Al soltar ambas entradas al estado Hold se disparará una <strong>condición de carrera</strong>.</div>`;
  } else if (m10State.raceCondition) {
    statusHtml = `<div class="alert alert-warn"><strong>¡CONDICIÓN DE CARRERA DETECTADA!</strong> Al salir del estado prohibido hacia Hold, el resultado (Q=${m10State.Q}) depende de qué compuerta sea picosegundos más rápida.</div>`;
  } else {
    statusHtml = `<div class="alert alert-ok"><strong>Estado estable:</strong> Q = <strong class="mono">${m10State.Q}</strong>, Q' = <strong class="mono">${m10State.Qn}</strong> (Complementarios ✓).</div>`;
  }
  document.getElementById('m10StatusBox').innerHTML = statusHtml;

  // Historial reciente
  document.getElementById('m10HistoryOut').innerHTML = '<div class="table-wrap"><table><thead><tr><th>Paso</th><th>Evento</th><th>Q</th><th>Q\'</th></tr></thead><tbody>' +
    m10State.history.slice().reverse().map(h => `<tr><td class="mono">${h.step}</td><td>${esc(h.action)}</td><td class="mono"><strong>${h.q}</strong></td><td class="mono">${h.qn}</td></tr>`).join('') + '</tbody></table></div>';
}

/* ===== SUBTAB 2: CRONOGRAMA DINÁMICO EDITABLE ===== */
function m10WavePreset(mode, initQ, enArr, aArr, bArr) {
  m10Wave.mode = mode;
  m10Wave.initQ = initQ;
  m10Wave.en = enArr.slice();
  m10Wave.a = aArr.slice();
  m10Wave.b = bArr.slice();
  setVal('m10WaveMode', mode);
  setVal('m10WaveInitQ', initQ);
  renderM10Wave();
}

function m10ToggleWaveCell(row, tIdx) {
  m10Wave[row][tIdx] = 1 - m10Wave[row][tIdx];
  renderM10Wave();
}

function simulateWave() {
  const mode = document.getElementById('m10WaveMode').value;
  m10Wave.mode = mode;
  let Q = parseInt(document.getElementById('m10WaveInitQ').value) || 0;
  let Qn = 1 - Q;
  let prevForbidden = false;
  const trace = [];

  for (let t = 0; t < 8; t++) {
    const en = m10Wave.en[t], a = m10Wave.a[t], b = m10Wave.b[t];
    let state = '', kind = 'ok';
    if (mode === 'sr_nor') {
      if (a === 1 && b === 1) { Q = 0; Qn = 0; prevForbidden = true; state = 'PROHIBIDO (0,0)'; kind = 'bad'; }
      else if (a === 0 && b === 0) {
        if (prevForbidden) { prevForbidden = false; Q = '?'; Qn = '?'; state = 'CARRERA (?)'; kind = 'race'; }
        else { if (Q === '?') { Q = 0; Qn = 1; } state = `Hold (Q=${Q})`; }
      } else if (a === 1 && b === 0) { prevForbidden = false; Q = 1; Qn = 0; state = 'SET (Q→1)'; }
      else { prevForbidden = false; Q = 0; Qn = 1; state = 'RESET (Q→0)'; }
    } else if (mode === 'sr_nand') {
      if (a === 0 && b === 0) { Q = 1; Qn = 1; prevForbidden = true; state = 'PROHIBIDO (1,1)'; kind = 'bad'; }
      else if (a === 1 && b === 1) {
        if (prevForbidden) { prevForbidden = false; Q = '?'; Qn = '?'; state = 'CARRERA (?)'; kind = 'race'; }
        else { if (Q === '?') { Q = 0; Qn = 1; } state = `Hold (Q=${Q})`; }
      } else if (a === 0 && b === 1) { prevForbidden = false; Q = 1; Qn = 0; state = 'SET (S\'=0)'; }
      else { prevForbidden = false; Q = 0; Qn = 1; state = 'RESET (R\'=0)'; }
    } else if (mode === 'gated_sr') {
      if (en === 0) {
        if (prevForbidden) { prevForbidden = false; Q = '?'; Qn = '?'; state = 'CARRERA (EN→0)'; kind = 'race'; }
        else state = `Opaco (Hold Q=${Q})`;
      } else {
        if (a === 1 && b === 1) { Q = 1; Qn = 1; prevForbidden = true; state = 'PROHIBIDO'; kind = 'bad'; }
        else if (a === 0 && b === 0) { prevForbidden = false; state = `Transp. Hold (${Q})`; }
        else if (a === 1 && b === 0) { prevForbidden = false; Q = 1; Qn = 0; state = 'Transp. SET'; }
        else { prevForbidden = false; Q = 0; Qn = 1; state = 'Transp. RESET'; }
      }
    } else { // latch_d
      if (en === 0) state = `Opaco (Hold Q=${Q})`;
      else { Q = a; Qn = 1 - a; state = `Transp. D=${a}`; }
    }
    trace.push({ t, en, a, b, Q, Qn, state, kind });
  }
  return trace;
}

function renderM10Wave() {
  const trace = simulateWave();
  const mode = m10Wave.mode;
  const hasEn = (mode === 'gated_sr' || mode === 'latch_d');
  const hasB = (mode !== 'latch_d');
  const lblA = mode === 'sr_nand' ? "S'" : (mode === 'latch_d' ? 'D' : 'S');
  const lblB = mode === 'sr_nand' ? "R'" : 'R';

  // Editor por clic
  let edHtml = '<div class="table-wrap"><table><thead><tr><th>Señal</th>';
  for (let t = 0; t < 8; t++) edHtml += `<th class="mono" style="text-align:center">t<sub>${t}</sub></th>`;
  edHtml += '</tr></thead><tbody>';
  if (hasEn) {
    edHtml += '<tr><td><strong>EN</strong></td>' + m10Wave.en.map((v, i) => `<td style="text-align:center"><button class="btn btn-sm mono ${v?'btn-accent':''}" onclick="m10ToggleWaveCell('en',${i})">${v}</button></td>`).join('') + '</tr>';
  }
  edHtml += `<tr><td><strong>${lblA}</strong></td>` + m10Wave.a.map((v, i) => `<td style="text-align:center"><button class="btn btn-sm mono ${v?'btn-primary':''}" onclick="m10ToggleWaveCell('a',${i})">${v}</button></td>`).join('') + '</tr>';
  if (hasB) {
    edHtml += `<tr><td><strong>${lblB}</strong></td>` + m10Wave.b.map((v, i) => `<td style="text-align:center"><button class="btn btn-sm mono ${v?'btn-danger':''}" onclick="m10ToggleWaveCell('b',${i})">${v}</button></td>`).join('') + '</tr>';
  }
  edHtml += '<tr><td><strong>Estado</strong></td>' + trace.map(tr => `<td style="text-align:center;font-size:12px;"><span class="tag ${tr.kind==='bad'?'tag-red':(tr.kind==='race'?'tag-amber':'tag-green')}">${tr.state}</span></td>`).join('') + '</tr>';
  edHtml += '</tbody></table></div>';
  document.getElementById('m10WaveEditor').innerHTML = edHtml;

  // Dibujar Diagrama de Tiempo SVG profesional
  const isLight = document.documentElement.classList.contains('light');
  const cText = isLight ? '#0f172a' : '#eef2ff', cGrid = isLight ? '#cbd5e1' : '#273459';
  const signals = [];
  if (hasEn) signals.push({ label: 'EN', vals: trace.map(x => x.en), col: '#a855f7' });
  signals.push({ label: lblA, vals: trace.map(x => x.a), col: '#3b82f6' });
  if (hasB) signals.push({ label: lblB, vals: trace.map(x => x.b), col: '#ef4444' });
  signals.push({ label: 'Q', vals: trace.map(x => x.Q), col: '#10b981' });
  signals.push({ label: "Q'", vals: trace.map(x => x.Qn), col: '#94a3b8' });

  const leftPad = 62, slotW = 68, rowH = 52, topPad = 24;
  const svgW = leftPad + 8 * slotW + 20, svgH = topPad + signals.length * rowH + 26;
  let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="display:block;min-width:${svgW}px;">`;

  // Fondos de estado por intervalo (Prohibido / Carrera)
  trace.forEach((tr, i) => {
    const x = leftPad + i * slotW;
    if (tr.kind === 'bad') svg += `<rect x="${x}" y="${topPad}" width="${slotW}" height="${signals.length*rowH}" fill="rgba(239,68,68,0.14)" />`;
    if (tr.kind === 'race') svg += `<rect x="${x}" y="${topPad}" width="${slotW}" height="${signals.length*rowH}" fill="rgba(245,158,11,0.16)" />`;
    svg += `<line x1="${x}" y1="${topPad}" x2="${x}" y2="${topPad+signals.length*rowH}" stroke="${cGrid}" stroke-dasharray="4,4" />`;
    svg += `<text x="${x + slotW/2}" y="${topPad + signals.length*rowH + 18}" text-anchor="middle" font-size="12" font-family="monospace" fill="${cText}">t${i}</text>`;
  });
  svg += `<line x1="${leftPad+8*slotW}" y1="${topPad}" x2="${leftPad+8*slotW}" y2="${topPad+signals.length*rowH}" stroke="${cGrid}" stroke-dasharray="4,4" />`;

  signals.forEach((sig, rIdx) => {
    const yBase = topPad + rIdx * rowH, yHi = yBase + 10, yLo = yBase + 38, yMid = yBase + 24;
    svg += `<text x="10" y="${yMid+4}" font-size="13" font-family="monospace" font-weight="700" fill="${sig.col}">${sig.label}</text>`;
    let d = '';
    sig.vals.forEach((v, i) => {
      const x1 = leftPad + i * slotW, x2 = x1 + slotW;
      const y = v === '?' ? yMid : (v === 1 ? yHi : yLo);
      if (i === 0) d += `M ${x1} ${y} L ${x2} ${y}`;
      else {
        const prevY = sig.vals[i-1] === '?' ? yMid : (sig.vals[i-1] === 1 ? yHi : yLo);
        if (prevY !== y) d += ` L ${x1} ${y}`;
        d += ` L ${x2} ${y}`;
      }
      if (v === '?') svg += `<text x="${x1+slotW/2}" y="${yMid-5}" text-anchor="middle" font-size="12" font-weight="700" font-family="monospace" fill="#f59e0b">? Meta</text>`;
    });
    svg += `<path d="${d}" fill="none" stroke="${sig.col}" stroke-width="2.8" />`;
  });
  svg += '</svg>';
  document.getElementById('m10WaveSvg').innerHTML = svg;
}

/* ===== SUBTAB 3: METAESTABILIDAD Y DEBOUNCER ===== */
function renderM10Meta() {
  const skew = parseInt(document.getElementById('m10MetaSlider').value) || 0; // -10 a +10 ns respecto al flanco EN->0
  const violates = Math.abs(skew) <= 2;
  const ballX = violates ? 220 + skew * 6 : (skew < 0 ? 110 : 330);
  const ballY = violates ? 84 + Math.abs(skew) * 2 : 146;
  const isLight = document.documentElement.classList.contains('light');
  const cText = isLight ? '#0f172a' : '#eef2ff', cCurve = isLight ? '#1e293b' : '#94a3b8';

  const svg = `<svg width="440" height="190" viewBox="0 0 440 190" style="display:block;max-width:100%;">
    <path d="M 45 20 Q 95 190 155 130 Q 220 65 285 130 Q 345 190 395 20" fill="none" stroke="${cCurve}" stroke-width="3.5" />
    <circle cx="${ballX}" cy="${ballY}" r="12" fill="${violates?'#ef4444':(skew<0?'#3b82f6':'#10b981')}" />
    <text x="108" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="#3b82f6">Estable Q=0</text>
    <text x="332" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="#10b981">Estable Q=1</text>
    <text x="220" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="#ef4444">${violates?'⚠ ZONA METAESTABLE':'✓ Fuera de ventana crítica'}</text>
  </svg>`;

  document.getElementById('m10MetaOut').innerHTML = `
    <div class="grid-2">
      <div>${svg}</div>
      <div>
        <div class="${violates?'alert alert-danger':'alert alert-ok'}">
          ${violates
            ? `<strong>¡VIOLACIÓN DE t_su / t_h! (Δ = ${skew} ns):</strong> D cambió dentro de la ventana prohibida [−2 ns, +2 ns] al cerrar EN. La esfera queda atrapada en voltaje intermedio (1.5–2.5 V) un tiempo impredecible.`
            : `<strong>Margen seguro (Δ = ${skew} ns):</strong> Se respeta el tiempo de establecimiento (t_su) y retención (t_h). El Latch cae limpio al pozo estable (${skew<0?'Q=0':'Q=1'}).`}
        </div>
        <div class="step-item"><strong>Mitigación en hardware real:</strong> Usar sincronizadores de dos etapas (2 Flip-Flops en cascada) para señales externas asíncronas.</div>
      </div>
    </div>`;
}

let bounceCountRaw = 0, bounceCountClean = 0;
function triggerBounceSim() {
  bounceCountRaw += 7; // promedio 7 rebotes mecánicos en 10 ms
  bounceCountClean += 1; // Latch SR' solo cambia 1 vez
  renderM10Debounce(true);
}
function resetBounceSim() { bounceCountRaw = 0; bounceCountClean = 0; renderM10Debounce(false); }

function renderM10Debounce(pulsed = false) {
  const isLight = document.documentElement.classList.contains('light');
  const cText = isLight ? '#0f172a' : '#eef2ff';
  // Onda cruda con rebotes vs onda limpia del Latch SR'
  const rawPts = [1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1];
  const cleanPts = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
  const drawWave = (pts, yOff, col) => {
    let d = '';
    pts.forEach((v, i) => {
      const x1 = 70 + i * 22, x2 = x1 + 22, y = v ? yOff + 8 : yOff + 34;
      d += (i === 0 ? `M ${x1} ${y} L ${x2} ${y}` : (pts[i-1] !== v ? ` L ${x1} ${y}` : '') + ` L ${x2} ${y}`);
    });
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" />`;
  };
  const svg = `<svg width="510" height="125" viewBox="0 0 510 125" style="display:block;min-width:480px;">
    <text x="8" y="34" font-size="12" font-family="monospace" font-weight="700" fill="#ef4444">Sin filtro</text>
    ${drawWave(rawPts, 10, '#ef4444')}
    <text x="8" y="92" font-size="12" font-family="monospace" font-weight="700" fill="#10b981">Latch SR'</text>
    ${drawWave(cleanPts, 68, '#10b981')}
  </svg>`;

  document.getElementById('m10DebounceOut').innerHTML = `
    <div class="grid-2" style="margin-bottom:10px;">
      <div class="stat-box"><div class="stat-label">Pulsos falsos contados SIN Debouncer</div><div class="stat-value" style="color:var(--danger)">${bounceCountRaw} pulsos</div></div>
      <div class="stat-box"><div class="stat-label">Pulsos limpios CON Latch SR' (74LS279)</div><div class="stat-value" style="color:var(--accent)">${bounceCountClean} pulso(s) exacto(s)</div></div>
    </div>
    <div style="overflow-x:auto;">${svg}</div>
    <div class="step-item" style="margin-top:8px;"><strong>¿Por qué funciona?</strong> En el primer milisegundo que A toca GND (<code>S'=0</code>), Q salta a <code>1</code>. Durante los rebotes en el aire (<code>S'=1, R'=1</code>), el Latch entra en <strong>HOLD</strong> y jamás oscila.</div>`;
}


/* ==================== RESOLVEDOR DE PROBLEMAS PASO A PASO (DÍA 9) ==================== */
function m10RenderSolverFields() {
  const mode = document.getElementById('m10SolverMode').value;
  document.getElementById('m10FieldsSequence').classList.toggle('hidden', mode !== 'sequence');
  document.getElementById('m10FieldsDerivation').classList.toggle('hidden', mode !== 'derivation');
  document.getElementById('m10FieldsDebouncer').classList.toggle('hidden', mode !== 'debouncer');
  document.getElementById('m10FieldsTiming').classList.toggle('hidden', mode !== 'timing');
  m10SolveCurrent();
}

function m10SolvePreset(key) {
  if (key === 'seq_t9_1') {
    setVal('m10SolverMode', 'sequence'); m10RenderSolverFields();
    setVal('m10SolLatchType', 'sr_nor'); setVal('m10SolInitQ', '0');
    setVal('m10SolSeq', '10 -> 00 -> 01 -> 00 -> 11 -> 00');
  } else if (key === 'seq_nand') {
    setVal('m10SolverMode', 'sequence'); m10RenderSolverFields();
    setVal('m10SolLatchType', 'sr_nand'); setVal('m10SolInitQ', '0');
    setVal('m10SolSeq', '01 -> 11 -> 10 -> 11 -> 00 -> 11');
  } else if (key === 'seq_gated') {
    setVal('m10SolverMode', 'sequence'); m10RenderSolverFields();
    setVal('m10SolLatchType', 'gated_sr'); setVal('m10SolInitQ', '0');
    setVal('m10SolSeq', '110 -> 001 -> 101 -> 010 -> 111 -> 000');
  } else if (key === 'deriv_d') {
    setVal('m10SolverMode', 'derivation'); m10RenderSolverFields();
    setVal('m10SolDerivTopic', 'latch_d');
  } else if (key === 'debouncer') {
    setVal('m10SolverMode', 'debouncer'); m10RenderSolverFields();
    setVal('m10DebMs', '10'); setVal('m10DebVcc', '5'); setVal('m10DebR', '10');
  } else if (key === 'meta') {
    setVal('m10SolverMode', 'timing'); m10RenderSolverFields();
    setVal('m10TimTsu', '4'); setVal('m10TimTh', '2'); setVal('m10TimDelta', '-1');
  }
  m10SolveCurrent();
}

function m10InterpretQuery() {
  const raw = document.getElementById('m10QueryText').value.trim();
  if (!raw) return;
  const low = raw.toLowerCase();

  // Detectar si pregunta por debouncer / antirrebote
  if (/debounc|rebote|antirrebote|pull-?up|74ls279|pulsador|bot[oó]n/.test(low) && !/->/.test(low)) {
    setVal('m10SolverMode', 'debouncer'); m10RenderSolverFields();
    const msM = low.match(/(\d+(?:\.\d+)?)\s*ms/); if (msM) setVal('m10DebMs', msM[1]);
    const vM = low.match(/(\d+(?:\.\d+)?)\s*v\b/); if (vM) setVal('m10DebVcc', vM[1]);
    const rM = low.match(/(\d+(?:\.\d+)?)\s*k/); if (rM) setVal('m10DebR', rM[1]);
    m10SolveCurrent();
    return;
  }

  // Detectar si pregunta por metaestabilidad / setup / hold
  if (/metaestab|t_?su|t_?h|setup|hold|establecimiento|retenci[oó]n/.test(low)) {
    setVal('m10SolverMode', 'timing'); m10RenderSolverFields();
    const suM = low.match(/t_?su\s*=?\s*(\d+(?:\.\d+)?)/); if (suM) setVal('m10TimTsu', suM[1]);
    const thM = low.match(/t_?h\s*=?\s*(\d+(?:\.\d+)?)/); if (thM) setVal('m10TimTh', thM[1]);
    const antesM = low.match(/(\d+(?:\.\d+)?)\s*ns\s*antes/);
    const despM = low.match(/(\d+(?:\.\d+)?)\s*ns\s*despu[eé]s/);
    if (antesM) setVal('m10TimDelta', -parseFloat(antesM[1]));
    else if (despM) setVal('m10TimDelta', parseFloat(despM[1]));
    m10SolveCurrent();
    return;
  }

  // Detectar si pregunta por derivación teórica / Latch D sin prohibición / biestable
  if (/deriv|s\s*[*·]\s*r\s*=\s*0|prohibici[oó]n|inversores|combinacional|no recuerda/.test(low) && !/[01]{2,}/.test(low)) {
    setVal('m10SolverMode', 'derivation'); m10RenderSolverFields();
    if (/latch\s*d|s\s*[*·]\s*r/.test(low)) setVal('m10SolDerivTopic', 'latch_d');
    else if (/nand.*nor|nor.*nand|compar/.test(low)) setVal('m10SolDerivTopic', 'nor_vs_nand');
    else if (/carrera|race|11/.test(low)) setVal('m10SolDerivTopic', 'race');
    else setVal('m10SolDerivTopic', 'bistable');
    m10SolveCurrent();
    return;
  }

  // Por defecto: analizar secuencia de bits en el enunciado
  setVal('m10SolverMode', 'sequence'); m10RenderSolverFields();
  if (/gated|habilit|en\s*=/.test(low)) setVal('m10SolLatchType', 'gated_sr');
  else if (/latch\s*d|74ls75/.test(low)) setVal('m10SolLatchType', 'latch_d');
  else if (/nand|sr'|s'r'|74ls279/.test(low)) setVal('m10SolLatchType', 'sr_nand');
  else setVal('m10SolLatchType', 'sr_nor');

  const qM = low.match(/q\s*(?:inicial|0|\(0\))?\s*=\s*([01])/);
  if (qM) setVal('m10SolInitQ', qM[1]);

  const bitTokens = raw.match(/\b[01]{2,3}\b/g);
  if (bitTokens && bitTokens.length >= 1) {
    if (bitTokens[0].length === 3 && !/gated/.test(low)) setVal('m10SolLatchType', 'gated_sr');
    setVal('m10SolSeq', bitTokens.join(' -> '));
  }
  m10SolveCurrent();
}

function m10SolveCurrent() {
  const mode = document.getElementById('m10SolverMode').value;
  const out = document.getElementById('m10SolverOut');
  if (!out) return;
  if (mode === 'sequence') out.innerHTML = m10SolveSequence();
  else if (mode === 'derivation') out.innerHTML = m10SolveDerivation();
  else if (mode === 'debouncer') out.innerHTML = m10SolveDebouncer();
  else out.innerHTML = m10SolveTiming();
}

function m10ParseSeqTokens(str, expectedLen) {
  const clean = str.replace(/→/g, '->').replace(/[,;|]+/g, '->');
  const rawTokens = clean.split('->').map(s => s.trim().replace(/[^01]/g, '')).filter(Boolean);
  if (!rawTokens.length) throw new Error('Ingresa al menos una combinación binaria (ej. 10 -> 00 -> 01).');
  return rawTokens.map((tok, i) => {
    if (tok.length !== expectedLen) {
      throw new Error(`El paso #${i + 1} ("${tok}") tiene ${tok.length} bit(s), pero este circuito espera ${expectedLen} bit(s).`);
    }
    return tok.split('').map(Number);
  });
}

function m10SolveSequence() {
  const type = document.getElementById('m10SolLatchType').value;
  let Q = parseInt(document.getElementById('m10SolInitQ').value) || 0;
  let Qn = 1 - Q;
  const seqRaw = document.getElementById('m10SolSeq').value;
  const expLen = type === 'gated_sr' ? 3 : 2;

  let tokens;
  try {
    tokens = m10ParseSeqTokens(seqRaw, expLen);
  } catch (e) {
    return `<div class="alert alert-danger">${esc(e.message)}</div>`;
  }

  let theoryHtml = '';
  if (type === 'sr_nor') {
    theoryHtml = `
      <div class="step-item"><strong>1. Ecuaciones físicas del Latch SR (NOR):</strong>
      <span class="mono">Q = (R + Q')'</span> y <span class="mono">Q' = (S + Q)'</span>.<br>
      <em>Regla clave:</em> En una compuerta NOR, cualquier <strong>1</strong> en la entrada fuerza su salida a <strong>0</strong>. La señal <code>R</code> llega a la NOR de <code>Q</code> (Reset) y <code>S</code> llega a la NOR de <code>Q'</code> (Set). Hold = <code>00</code>; Prohibido = <code>11</code>.</div>`;
  } else if (type === 'sr_nand') {
    theoryHtml = `
      <div class="step-item"><strong>1. Ecuaciones físicas del Latch SR' (NAND / 74LS279):</strong>
      <span class="mono">Q = (S' · Q')'</span> y <span class="mono">Q' = (R' · Q)'</span>.<br>
      <em>Regla clave:</em> En una compuerta NAND, cualquier <strong>0</strong> en la entrada fuerza su salida a <strong>1</strong>. Activo en bajo: <code>S'=0</code> hace Set, <code>R'=0</code> hace Reset, Hold = <code>11</code> y Prohibido = <code>00</code>.</div>`;
  } else if (type === 'gated_sr') {
    theoryHtml = `
      <div class="step-item"><strong>1. Arquitectura de 2 etapas del Gated SR Latch (EN, S, R):</strong>
      Etapa de paso: <span class="mono">S' = (S · EN)'</span> y <span class="mono">R' = (R · EN)'</span>. Núcleo SR': <span class="mono">Q = (S'·Q')'</span>.<br>
      <em>Regla clave:</em> Si <code>EN = 0</code>, ambas NAND entregan <code>S'=1, R'=1</code> aislando el núcleo en <strong>HOLD (opaco)</strong>. Si <code>EN = 1</code>, es <strong>transparente</strong> y responde a <code>S, R</code>.</div>`;
  } else {
    theoryHtml = `
      <div class="step-item"><strong>1. Ecuaciones del Latch D Transparente (EN, D):</strong>
      Al conectar <span class="mono">S = D</span> y <span class="mono">R = D'</span>, se cumple <span class="mono">S·R = D·D' = 0</span> (sin estado prohibido).<br>
      <em>Regla clave:</em> Si <code>EN = 0</code> congela el dato previo (<strong>Hold</strong>). Si <code>EN = 1</code>, es transparente: <span class="mono">Q(t+1) = D</span>.</div>`;
  }

  let prevForbidden = false;
  const stepBlocks = [];
  const summaryRows = [];
  const raceSteps = [];

  tokens.forEach((bits, idx) => {
    const tNum = idx + 1;
    const prevQ = Q, prevQn = Qn;
    let inDesc = '', calcDesc = '', stateBadge = '', isRace = false, isForb = false;

    if (type === 'sr_nor') {
      const [S, R] = bits;
      inDesc = `S = ${S}, R = ${R}`;
      if (S === 1 && R === 1) {
        Q = 0; Qn = 0; prevForbidden = true; isForb = true;
        stateBadge = '<span class="tag tag-red">PROHIBIDO</span>';
        calcDesc = `Como R=1 → NOR 1 calcula <span class="mono">Q = (1 + ${prevQn})' = 0</span>. Como S=1 → NOR 2 calcula <span class="mono">Q' = (1 + ${prevQ})' = 0</span>. Ambas salidas quedan en 0 (<span class="mono">Q = Q' = 0</span>), violando el complemento.`;
      } else if (S === 0 && R === 0) {
        if (prevForbidden) {
          prevForbidden = false; isRace = true; raceSteps.push(`t${tNum}`);
          Q = '?'; Qn = '?';
          stateBadge = '<span class="tag tag-amber">CONDICIÓN DE CARRERA</span>';
          calcDesc = `<strong>¡Peligro físico!</strong> Veníamos del estado prohibido (<span class="mono">Q=0, Q'=0</span>) y ambas entradas pasan a <span class="mono">0, 0</span> simultáneamente. Ambas NOR intentan subir a 1 al mismo tiempo (<span class="mono">(0+0)'=1</span>). En silicio real gana la compuerta con menor retardo <span class="mono">t_pd</span>, dejando <span class="mono">Q</span> en un valor <strong>no determinista (?)</strong>.`;
        } else {
          stateBadge = '<span class="tag tag-blue">HOLD (Memoria)</span>';
          calcDesc = `Con S=0 y R=0: NOR 1 evalúa <span class="mono">Q = (0 + ${prevQn})' = ${prevQ}</span> y NOR 2 evalúa <span class="mono">Q' = (0 + ${prevQ})' = ${prevQn}</span>. El lazo de realimentación mantiene intacto el bit previo.`;
        }
      } else if (S === 1 && R === 0) {
        prevForbidden = false; Q = 1; Qn = 0;
        stateBadge = '<span class="tag tag-green">SET (Q → 1)</span>';
        calcDesc = `S=1 entra a NOR 2 → fuerza <span class="mono">Q' = (1 + ${prevQ})' = 0</span>. Ese 0 realimenta a NOR 1 junto con R=0 → <span class="mono">Q = (0 + 0)' = 1</span>. El lazo se estabiliza en <span class="mono">Q = 1, Q' = 0</span>.`;
      } else {
        prevForbidden = false; Q = 0; Qn = 1;
        stateBadge = '<span class="tag tag-purple">RESET (Q → 0)</span>';
        calcDesc = `R=1 entra a NOR 1 → fuerza <span class="mono">Q = (1 + ${prevQn})' = 0</span>. Ese 0 realimenta a NOR 2 junto con S=0 → <span class="mono">Q' = (0 + 0)' = 1</span>. El lazo se estabiliza en <span class="mono">Q = 0, Q' = 1</span>.`;
      }
    } else if (type === 'sr_nand') {
      const [Sn, Rn] = bits;
      inDesc = `S' = ${Sn}, R' = ${Rn}`;
      if (Sn === 0 && Rn === 0) {
        Q = 1; Qn = 1; prevForbidden = true; isForb = true;
        stateBadge = '<span class="tag tag-red">PROHIBIDO</span>';
        calcDesc = `En NAND, un 0 fuerza salida a 1: <span class="mono">Q = (0 · ${prevQn})' = 1</span> y <span class="mono">Q' = (0 · ${prevQ})' = 1</span>. Ambas salidas valen 1 simultáneamente.`;
      } else if (Sn === 1 && Rn === 1) {
        if (prevForbidden) {
          prevForbidden = false; isRace = true; raceSteps.push(`t${tNum}`);
          Q = '?'; Qn = '?';
          stateBadge = '<span class="tag tag-amber">CONDICIÓN DE CARRERA</span>';
          calcDesc = `Venimos de <span class="mono">(0,0)</span> con <span class="mono">Q=Q'=1</span> y liberamos hacia reposo <span class="mono">(1,1)</span>. Ambas NAND reciben (1,1) e intentan bajar a 0 al mismo tiempo → carrera no determinista.`;
        } else {
          stateBadge = '<span class="tag tag-blue">HOLD (Reposo)</span>';
          calcDesc = `Con S'=1, R'=1: <span class="mono">Q = (1 · ${prevQn})' = ${prevQ}</span> y <span class="mono">Q' = (1 · ${prevQ})' = ${prevQn}</span>. Se retiene el estado previo.`;
        }
      } else if (Sn === 0 && Rn === 1) {
        prevForbidden = false; Q = 1; Qn = 0;
        stateBadge = "<span class=\"tag tag-green\">SET (S'=0)</span>";
        calcDesc = `S'=0 entra a NAND 1 → fuerza <span class="mono">Q = (0 · ${prevQn})' = 1</span>. Este 1 va a NAND 2 con R'=1 → <span class="mono">Q' = (1 · 1)' = 0</span>.`;
      } else {
        prevForbidden = false; Q = 0; Qn = 1;
        stateBadge = "<span class=\"tag tag-purple\">RESET (R'=0)</span>";
        calcDesc = `R'=0 entra a NAND 2 → fuerza <span class="mono">Q' = (0 · ${prevQ})' = 1</span>. Este 1 va a NAND 1 con S'=1 → <span class="mono">Q = (1 · 1)' = 0</span>.`;
      }
    } else if (type === 'gated_sr') {
      const [EN, S, R] = bits;
      const Sn = (EN & S) ? 0 : 1, Rn = (EN & R) ? 0 : 1;
      inDesc = `EN = ${EN}, S = ${S}, R = ${R} → (Paso NAND: S'=${Sn}, R'=${Rn})`;
      if (EN === 0) {
        if (prevForbidden) {
          prevForbidden = false; isRace = true; raceSteps.push(`t${tNum}`);
          Q = '?'; Qn = '?';
          stateBadge = '<span class="tag tag-amber">CARRERA (EN→0)</span>';
          calcDesc = `Al bajar <code>EN: 1 → 0</code> mientras estábamos en prohibido, las salidas internas pasan juntas de <span class="mono">(0,0) → (1,1)</span> generando una carrera no determinista.`;
        } else {
          stateBadge = '<span class="tag tag-blue">OPACO (Hold)</span>';
          calcDesc = `Como EN=0: <span class="mono">S'=(${S}·0)'=1</span> y <span class="mono">R'=(${R}·0)'=1</span>. El núcleo SR' queda aislado y conserva <span class="mono">Q = ${prevQ}</span>.`;
        }
      } else {
        if (S === 1 && R === 1) {
          Q = 1; Qn = 1; prevForbidden = true; isForb = true;
          stateBadge = '<span class="tag tag-red">PROHIBIDO</span>';
          calcDesc = `Con EN=1, S=1, R=1 → <span class="mono">S'=0</span> y <span class="mono">R'=0</span>. El núcleo SR' entra en estado prohibido (<span class="mono">Q = Q' = 1</span>).`;
        } else if (S === 0 && R === 0) {
          prevForbidden = false; stateBadge = '<span class="tag tag-blue">Transp. HOLD</span>';
          calcDesc = `EN=1, S=0, R=0 → <span class="mono">S'=1, R'=1</span>. Se conserva <span class="mono">Q = ${prevQ}</span>.`;
        } else if (S === 1 && R === 0) {
          prevForbidden = false; Q = 1; Qn = 0; stateBadge = '<span class="tag tag-green">Transp. SET</span>';
          calcDesc = `EN=1, S=1, R=0 → <span class="mono">S'=0, R'=1</span>. Fuerza <span class="mono">Q = 1, Q' = 0</span>.`;
        } else {
          prevForbidden = false; Q = 0; Qn = 1; stateBadge = '<span class="tag tag-purple">Transp. RESET</span>';
          calcDesc = `EN=1, S=0, R=1 → <span class="mono">S'=1, R'=0</span>. Fuerza <span class="mono">Q = 0, Q' = 1</span>.`;
        }
      }
    } else {
      const [EN, D] = bits;
      inDesc = `EN = ${EN}, D = ${D}`;
      if (EN === 0) {
        stateBadge = '<span class="tag tag-blue">OPACO (Hold)</span>';
        calcDesc = `EN=0 bloquea las compuertas de entrada (<span class="mono">S'=1, R'=1</span>). Aunque D=${D}, el dato permanece congelado en <span class="mono">Q = ${prevQ}</span>.`;
      } else {
        Q = D; Qn = 1 - D;
        stateBadge = `<span class="tag tag-green">TRANSPARENTE (Q=${D})</span>`;
        calcDesc = `EN=1 habilita el paso: <span class="mono">S = D = ${D}</span> y <span class="mono">R = D' = ${1-D}</span> → <span class="mono">S'=${1-D}, R'=${D}</span> → la salida copia inmediatamente <span class="mono">Q = ${Q}, Q' = ${Qn}</span>.`;
      }
    }

    stepBlocks.push(`
      <div class="step-item" style="border-left-color:${isForb?'var(--danger)':(isRace?'var(--warn)':'var(--primary)')}">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
          <strong>Paso t<sub>${tNum}</sub>: <span class="mono">${inDesc}</span></strong>
          ${stateBadge}
        </div>
        <div style="font-size:13px;">${calcDesc}</div>
        <div class="mono" style="font-size:12px;margin-top:4px;color:var(--muted);">Resultado en t<sub>${tNum}</sub>: <strong>Q = ${Q}</strong>, <strong>Q' = ${Qn}</strong></div>
      </div>`);
    summaryRows.push(`<tr><td class="mono">t<sub>${tNum}</sub></td><td class="mono">${bits.join('')}</td><td>${stateBadge}</td><td class="mono"><strong>${Q}</strong></td><td class="mono">${Qn}</td></tr>`);
  });

  const raceAlert = raceSteps.length
    ? `<div class="alert alert-warn"><strong>Resumen de Carrera:</strong> Se detectó condición de carrera en <strong>${raceSteps.join(', ')}</strong> al abandonar el estado prohibido simultáneamente hacia Hold.</div>`
    : `<div class="alert alert-ok"><strong>Secuencia limpia:</strong> No se produjo ninguna condición de carrera en la transición analizada.</div>`;

  return `
    <div class="card">
      <div class="card-title">
        <span>Procedimiento Completo Paso a Paso</span>
        <button class="btn btn-sm btn-primary" onclick="m10LoadSeqToWave()">Ver esta secuencia en Cronograma SVG →</button>
      </div>
      ${theoryHtml}
      ${raceAlert}
      <div style="margin-top:10px;">${stepBlocks.join('')}</div>
      <div class="card-title" style="margin-top:14px;"><span>Tabla Resumen de Evolución</span></div>
      <div class="table-wrap"><table><thead><tr><th>Instante</th><th>Entrada</th><th>Acción</th><th>Q(t+1)</th><th>Q'(t+1)</th></tr></thead><tbody>${summaryRows.join('')}</tbody></table></div>
    </div>`;
}

function m10LoadSeqToWave() {
  const type = document.getElementById('m10SolLatchType').value;
  const initQ = parseInt(document.getElementById('m10SolInitQ').value) || 0;
  const seqRaw = document.getElementById('m10SolSeq').value;
  const expLen = type === 'gated_sr' ? 3 : 2;
  try {
    const toks = m10ParseSeqTokens(seqRaw, expLen);
    const en = [], a = [], b = [];
    for (let i = 0; i < 8; i++) {
      const bits = toks[Math.min(i, toks.length - 1)];
      if (type === 'gated_sr') { en.push(bits[0]); a.push(bits[1]); b.push(bits[2]); }
      else if (type === 'latch_d') { en.push(bits[0]); a.push(bits[1]); b.push(0); }
      else { en.push(1); a.push(bits[0]); b.push(bits[1]); }
    }
    m10WavePreset(type, initQ, en, a, b);
    const btn = document.querySelectorAll('#mod10 .subtab-btn')[2];
    switchSubtab('mod10', 'm10-wave', btn);
  } catch (e) { /* ignore */ }
}

function m10SolveDerivation() {
  const topic = document.getElementById('m10SolDerivTopic').value;
  const testD = parseInt(document.getElementById('m10SolDerivD').value) || 1;
  if (topic === 'latch_d') {
    return `<div class="card">
      <div class="card-title"><span>Derivación Completa del Latch D sin Estado Prohibido (Tarea 9 #3)</span></div>
      <div class="step-item"><strong>Paso 1 — Conexión de entradas complementarias:</strong> Partimos de un Gated SR Latch con entradas <code>S</code>, <code>R</code> y habilitación <code>EN</code>. Conectamos directamente <span class="mono">S = D</span> y mediante un inversor (NOT) conectamos <span class="mono">R = D'</span>.</div>
      <div class="step-item"><strong>Paso 2 — Demostración algebraica de eliminación del estado prohibido:</strong><br>
      En un Latch SR habilitado, la condición prohibida ocurre únicamente cuando <span class="mono">S · R = 1</span> (ambas entradas en 1 al mismo tiempo).<br>
      Sustituyendo nuestras conexiones: <span class="mono">S · R = D · D'</span>.<br>
      Por la <strong>Ley de Complemento del Álgebra de Boole</strong> (<span class="mono">X · X' = 0</span>), se cumple para todo valor de D:<br>
      <span class="mono" style="font-size:15px;color:var(--accent)">S · R = D · D' = 0 siempre ✓</span> (Es físicamente imposible que S=1 y R=1 a la vez).</div>
      <div class="step-item"><strong>Paso 3 — Ecuaciones con compuertas NAND (4 NAND + 1 inversor, o 5 NAND):</strong><br>
      • Inversor: <span class="mono">D' = (D · D)'</span><br>
      • Compuerta de paso 1: <span class="mono">S' = (D · EN)'</span><br>
      • Compuerta de paso 2: <span class="mono">R' = (D' · EN)'</span> (o usando retroalimentación <span class="mono">R' = (S' · EN)'</span>)<br>
      • Núcleo cruzado: <span class="mono">Q = (S' · Q')'</span> y <span class="mono">Q' = (R' · Q)'</span>.</div>
      <div class="step-item"><strong>Paso 4 — Comprobación numérica con tu caso (D = ${testD}):</strong><br>
      • Cuando <code>EN = 1, D = ${testD}</code>: <span class="mono">S' = (${testD}·1)' = ${1-testD}</span> y <span class="mono">R' = (${1-testD}·1)' = ${testD}</span> → El núcleo SR' recibe (${1-testD}, ${testD}) y fija <span class="mono">Q = ${testD}, Q' = ${1-testD}</span>.<br>
      • Cuando <code>EN = 0</code>: <span class="mono">S' = (${testD}·0)' = 1</span> y <span class="mono">R' = (${1-testD}·0)' = 1</span> → El núcleo recibe (1, 1) y retiene <span class="mono">Q = ${testD}</span>.</div>
    </div>`;
  }
  if (topic === 'nor_vs_nand') {
    return `<div class="card">
      <div class="card-title"><span>Comparativa Formal NOR vs. NAND y Truco de Examen</span></div>
      <div class="step-item"><strong>1. Nivel activo:</strong> El Latch NOR se activa con <strong>1</strong> (<span class="mono">(A+1)' = 0</span>), por eso su reposo/Hold es <code>00</code> y su prohibido es <code>11</code>. El Latch NAND se activa con <strong>0</strong> (<span class="mono">(A·0)' = 1</span>), por eso su reposo/Hold es <code>11</code> y su prohibido es <code>00</code>.</div>
      <div class="step-item"><strong>2. Truco de examen si invierten S y R en el dibujo:</strong> Sigue siempre la ecuación de la salida <code>Q</code>: en un Latch NOR, la entrada que llega a la compuerta que saca <code>Q</code> siempre es <strong>Reset</strong> (porque un 1 ahí fuerza Q=0). En un Latch NAND, la entrada que llega a la compuerta que saca <code>Q</code> siempre es <strong>Set'</strong> (porque un 0 ahí fuerza Q=1).</div>
    </div>`;
  }
  if (topic === 'race') {
    return `<div class="card">
      <div class="card-title"><span>Origen Físico del Estado Prohibido y Condición de Carrera</span></div>
      <div class="step-item"><strong>1. Durante S=1, R=1 (en NOR):</strong> Ambas compuertas sacan <code>0</code> sin importar la realimentación (<span class="mono">Q=0, Q'=0</span>). El problema NO es solo que viole <span class="mono">Q ≠ Q'</span>, sino lo que pasa al soltar.</div>
      <div class="step-item"><strong>2. Transición 11 → 00:</strong> Al caer S y R a 0 al mismo instante, ambas NOR ven <code>(0,0)</code> y comienzan a subir su voltaje hacia <code>1</code>.</div>
      <div class="step-item"><strong>3. Asimetría del silicio:</strong> Si NOR 1 tiene un retardo <span class="mono">t_pd</span> picosegundos menor, llega primero a <code>Q=1</code>, bloqueando a NOR 2 en <code>Q'=0</code>. Si NOR 2 es más rápida, queda en <code>Q=0, Q'=1</code>. Si fuesen ideales idénticas, oscilarían <code>00 ↔ 11</code>. Por eso el estado final es <strong>no determinista</strong>.</div>
    </div>`;
  }
  return `<div class="card">
    <div class="card-title"><span>De Combinacional (U1) a Biestable (U2): Cómo nace 1 bit de Memoria</span></div>
    <div class="step-item"><strong>1. Límite de Unidad 1:</strong> En circuitos acíclicos <span class="mono">Y(t) = f(X(t))</span>; si sueltas el botón (X vuelve a 0), la salida se apaga inmediatamente.</div>
    <div class="step-item"><strong>2. Lazo de realimentación positiva:</strong> Conectando la salida de Inversor 1 a la entrada de Inversor 2 y regresando <code>Q</code> a la entrada de Inversor 1, creamos dos puntos estables: <span class="mono">0 → 1 → 0</span> y <span class="mono">1 → 0 → 1</span>.</div>
    <div class="step-item"><strong>3. Agregando control externo:</strong> Cambiando los inversores por compuertas NOR de 2 entradas (donde una entrada libre en 0 actúa como inversor) nacen las terminales <code>S</code> y <code>R</code> para escribir y borrar el bit.</div>
  </div>`;
}

function m10SolveDebouncer() {
  const ms = parseFloat(document.getElementById('m10DebMs').value) || 10;
  const vcc = parseFloat(document.getElementById('m10DebVcc').value) || 5;
  const rK = parseFloat(document.getElementById('m10DebR').value) || 10;
  const contact = document.getElementById('m10DebContact').value;
  const iMa = (vcc / rK).toFixed(2);
  const isA = contact === 'A';

  return `<div class="card">
    <div class="card-title"><span>Solución Completa: Circuito Debouncer Antirrebote con 74LS279 (Tarea 9 #4)</span></div>
    <div class="grid-3" style="margin-bottom:12px;">
      <div class="stat-box"><div class="stat-label">Corriente por Pull-Up al cerrar</div><div class="stat-value">${iMa} mA</div><div style="font-size:12px;color:var(--muted)">I = ${vcc}V / ${rK}kΩ</div></div>
      <div class="stat-box"><div class="stat-label">Duración del rebote filtrada</div><div class="stat-value">${ms} ms</div><div style="font-size:12px;color:var(--muted)">0 pulsos falsos en Q</div></div>
      <div class="stat-box"><div class="stat-label">Salida Final tras presionar ${contact}</div><div class="stat-value" style="color:var(--accent)">Q = ${isA ? '1' : '0'} limpio</div></div>
    </div>
    <div class="step-item"><strong>1. Topología del circuito:</strong> Se usa un interruptor SPDT con el polo común a <strong>GND (0 V)</strong>. El contacto A se conecta al pin <span class="mono">S'</span> y a <span class="mono">VCC (+${vcc} V)</span> mediante una resistencia pull-up de <span class="mono">${rK} kΩ</span>; el contacto B se conecta igual a <span class="mono">R'</span> con otra pull-up de <span class="mono">${rK} kΩ</span>.</div>
    <div class="step-item"><strong>2. Primer impacto (t ≈ 0 ms):</strong> Al mover la lámina hacia el contacto ${contact}, en el primer microsegundo de contacto eléctrico, ${isA ? "S' baja a 0 mientras R' sigue en 1 (por su pull-up)" : "R' baja a 0 mientras S' sigue en 1"}. La compuerta NAND fuerza inmediatamente <span class="mono">Q = ${isA ? '1' : '0'}</span>.</div>
    <div class="step-item"><strong>3. Qué ocurre durante los ${ms} ms de rebote mecánico:</strong> La lámina rebota separándose de ${contact} sin llegar nunca hasta el contacto opuesto. Mientras está en el aire, ambas resistencias pull-up mantienen <span class="mono">S' = 1</span> y <span class="mono">R' = 1</span>. Como <code>(1, 1)</code> es el estado <strong>HOLD</strong> del Latch NAND, la salida <code>Q</code> permanece congelada en <strong>${isA ? '1' : '0'}</strong> ignorando todos los rebotes.</div>
    <div class="step-item"><strong>4. Garantía contra estado prohibido:</strong> Mecánicamente es imposible que el polo toque A y B al mismo tiempo, por lo que <span class="mono">(S'=0, R'=0)</span> jamás ocurre.</div>
  </div>`;
}

function m10SolveTiming() {
  const tsu = parseFloat(document.getElementById('m10TimTsu').value) || 4;
  const th = parseFloat(document.getElementById('m10TimTh').value) || 2;
  const delta = parseFloat(document.getElementById('m10TimDelta').value) || 0;
  const dTrans = document.getElementById('m10TimD').value;
  const violates = (delta > -tsu && delta < th);
  const margin = delta <= -tsu ? (-tsu - delta).toFixed(1) : (delta >= th ? (delta - th).toFixed(1) : '0');

  return `<div class="card">
    <div class="card-title"><span>Análisis de Ventana Crítica (t_su, t_h) y Metaestabilidad</span></div>
    <div class="${violates ? 'alert alert-danger' : 'alert alert-ok'}">
      ${violates
        ? `<strong>¡VIOLACIÓN DE TIEMPO DETECTADA → RIESGO DE METAESTABILIDAD!</strong> El cambio ocurre en <span class="mono">Δt = ${delta} ns</span>, dentro de la ventana prohibida <span class="mono">(−${tsu} ns, +${th} ns)</span>.`
        : `<strong>DISEÑO VÁLIDO (Sin metaestabilidad):</strong> El cambio en <span class="mono">Δt = ${delta} ns</span> cae fuera de la ventana prohibida <span class="mono">(−${tsu} ns, +${th} ns)</span> con margen de <strong>${margin} ns</strong>.`}
    </div>
    <div class="step-item"><strong>1. Definición de la ventana crítica respecto al cierre EN (1 → 0 en t = 0):</strong><br>
      • Antes de cerrar EN: D debe estar estable al menos <span class="mono">t_su = ${tsu} ns</span> → límite izquierdo en <span class="mono">−${tsu} ns</span>.<br>
      • Después de cerrar EN: D debe mantenerse estable al menos <span class="mono">t_h = ${th} ns</span> → límite derecho en <span class="mono">+${th} ns</span>.<br>
      • <strong>Ventana prohibida total:</strong> ancho de <span class="mono">${tsu + th} ns</span> en el intervalo <span class="mono">(−${tsu} ns, +${th} ns)</span>.</div>
    <div class="step-item"><strong>2. Evaluación de tu caso (Δt = ${delta} ns):</strong><br>
      ${delta <= -tsu
        ? `Como <span class="mono">${delta} ≤ −${tsu}</span>, el dato D (${dTrans}) llegó ${Math.abs(delta)} ns antes del cierre, superando el requisito t_su = ${tsu} ns. El Latch captura limpiamente el <strong>dato nuevo (${dTrans === '1' ? '1' : '0'})</strong>.`
        : (delta >= th
          ? `Como <span class="mono">${delta} ≥ +${th}</span>, el dato cambió ${delta} ns después de cerrar EN, respetando t_h = ${th} ns. El Latch retiene limpiamente el <strong>dato anterior (${dTrans === '1' ? '0' : '1'})</strong>.`
          : `El cambio ocurre dentro de la ventana crítica. El lazo de realimentación no alcanza a saturarse antes de aislarse, quedando en la cima de la colina de energía (voltaje intermedio ~1.5–2.5 V) durante un tiempo indeterminado antes de caer aleatoriamente a 0 ó 1.`)}</div>
  </div>`;
}
