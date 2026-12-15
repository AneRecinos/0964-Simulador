/* ==================== MÓDULO 8: ARITMÉTICA MSI, CLA, ALU Y MUX/DEMUX (DÍAS 5–6) ==================== */
let m8Ha = { a: 0, b: 1, cin: 1 };
let m8MuxIns = ['0','1','0','1','1','0','1','0'];

function m8Init() {
  renderM8HaFa();
  calcM8AddSub();
  calcM8Cla();
  calcM8Alu();
  renderM8Mux();
  calcM8MuxSynth();
  calcM8Demux();
}

function toggleM8Bit(k) { m8Ha[k] = 1 - m8Ha[k]; renderM8HaFa(); }
function renderM8HaFa() {
  const { a, b, cin } = m8Ha;
  const haS = a ^ b, haC = a & b;
  const faS = a ^ b ^ cin, faC = (a & b) | (cin & (a ^ b));
  document.getElementById('m8HaFaOut').innerHTML = `
    <div class="pill-row" style="margin-bottom:12px;">
      <button class="btn ${a?'btn-primary':''}" onclick="toggleM8Bit('a')">A = ${a}</button>
      <button class="btn ${b?'btn-primary':''}" onclick="toggleM8Bit('b')">B = ${b}</button>
      <button class="btn ${cin?'btn-primary':''}" onclick="toggleM8Bit('cin')">C_in = ${cin} (solo FA)</button>
    </div>
    <div class="grid-2">
      <div class="stat-box">
        <div class="stat-label">Medio Sumador (HA: A + B)</div>
        <div class="stat-value">S = ${haS}, C = ${haC}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">S = A ⊕ B = ${a}⊕${b} • C = A·B = ${a}·${b}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Sumador Completo (FA: A + B + C_in)</div>
        <div class="stat-value" style="color:var(--accent)">S = ${faS}, C_out = ${faC} (${faC}${faS}₂ = ${faC*2+faS}₁₀)</div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;">HA1: S₁=${haS}, C₁=${haC} | HA2: S=${faS}, C₂=${cin & haS} | OR: C_out=${faC}</div>
      </div>
    </div>`;
}

function m8AddSubPreset(a, b, m) { setVal('m8AsA', a); setVal('m8AsB', b); setVal('m8AsM', m); calcM8AddSub(); }
function calcM8AddSub() {
  const aVal = Math.max(-8, Math.min(7, parseInt(document.getElementById('m8AsA').value) || 0));
  const bVal = Math.max(-8, Math.min(7, parseInt(document.getElementById('m8AsB').value) || 0));
  const M = parseInt(document.getElementById('m8AsM').value) || 0;
  const to4 = v => ((v < 0 ? 16 + v : v) & 0xF).toString(2).padStart(4, '0');
  const aBits = to4(aVal), bBits = to4(bVal);
  const bXor = bBits.split('').map(bit => Number(bit) ^ M);
  const carries = [M, 0, 0, 0, 0];
  const sBits = [0, 0, 0, 0];
  for (let i = 3; i >= 0; i--) {
    const cIn = carries[3 - i];
    const sum = Number(aBits[i]) + bXor[i] + cIn;
    sBits[i] = sum & 1;
    carries[4 - i] = sum >> 1;
  }
  const sStr = sBits.join('');
  const c4 = carries[4], c3 = carries[3], V = c4 ^ c3, Z = sStr === '0000' ? 1 : 0;
  const sSigned = parseInt(sStr, 2) - (sBits[0] ? 16 : 0);

  document.getElementById('m8AsOut').innerHTML = `
    <div class="${V ? 'alert alert-danger' : 'alert alert-ok'}">
      <strong>Resultado 4 bits:</strong> <span class="mono">${sStr}₂ = ${sSigned}₁₀</span> |
      <strong>C₄ = ${c4}</strong>, <strong>C₃ = ${c3}</strong> → <strong>Overflow V = ${c4} ⊕ ${c3} = ${V}</strong> |
      <strong>Zero Z = ${Z}</strong>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Etapa FA</th><th>A_i</th><th>B_i</th><th>B_i ⊕ M (M=${M})</th><th>C_in</th><th>S_i</th><th>C_out</th></tr></thead>
      <tbody>
        ${[0,1,2,3].map(bitIdx => {
          const i = 3 - bitIdx;
          return `<tr><td class="mono">FA${bitIdx}</td><td class="mono">${aBits[i]}</td><td class="mono">${bBits[i]}</td><td class="mono"><strong>${bXor[i]}</strong></td><td class="mono">${carries[bitIdx]}</td><td class="mono" style="color:var(--accent);font-weight:700">${sBits[i]}</td><td class="mono">${carries[bitIdx+1]}</td></tr>`;
        }).join('')}
      </tbody>
    </table></div>`;
}

function calcM8Cla() {
  const n = parseInt(document.getElementById('m8ClaBits').value) || 16;
  const tpd = Math.max(0.5, parseFloat(document.getElementById('m8ClaTpd').value) || 2);
  const aStr = (document.getElementById('m8ClaA').value.replace(/[^01]/g,'') || '0101').padStart(4,'0').slice(-4);
  const bStr = (document.getElementById('m8ClaB').value.replace(/[^01]/g,'') || '0011').padStart(4,'0').slice(-4);
  const c0 = parseInt(document.getElementById('m8ClaC0').value) || 0;

  const G = [], P = [], C = [c0];
  for (let i = 0; i < 4; i++) {
    const ai = Number(aStr[3 - i]), bi = Number(bStr[3 - i]);
    G[i] = ai & bi; P[i] = ai ^ bi;
    C[i + 1] = G[i] | (P[i] & C[i]);
  }
  const rippleLevels = 2 * n, rippleNs = rippleLevels * tpd;
  const claLevels = n <= 4 ? 4 : (n <= 16 ? 6 : 8);
  const claNs = claLevels * tpd;

  document.getElementById('m8ClaOut').innerHTML = `
    <div class="grid-2" style="margin-bottom:10px;">
      <div class="stat-box"><div class="stat-label">Retardo Ripple-Carry (${n} bits)</div><div class="stat-value" style="color:var(--danger)">${rippleLevels} niveles = ${rippleNs} ns</div></div>
      <div class="stat-box"><div class="stat-label">Retardo Carry Look-Ahead (${n} bits)</div><div class="stat-value" style="color:var(--accent)">${claLevels} niveles = ${claNs} ns (${(rippleNs/claNs).toFixed(1)}× más rápido)</div></div>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Bit i</th><th>A_i, B_i</th><th>G_i = A_i·B_i</th><th>P_i = A_i⊕B_i</th><th>Acarreo C_{i+1} = G_i + P_i·C_i</th></tr></thead><tbody>
      ${[0,1,2,3].map(i => `<tr><td class="mono">${i}</td><td class="mono">${aStr[3-i]}, ${bStr[3-i]}</td><td class="mono">${G[i]}</td><td class="mono">${P[i]}</td><td class="mono"><strong>C<sub>${i+1}</sub> = ${C[i+1]}</strong></td></tr>`).join('')}
    </tbody></table></div>`;
}

function calcM8Alu() {
  const aStr = (document.getElementById('m8AluA').value.replace(/[^01]/g,'') || '0110').padStart(4,'0').slice(-4);
  const bStr = (document.getElementById('m8AluB').value.replace(/[^01]/g,'') || '0011').padStart(4,'0').slice(-4);
  const sel = document.getElementById('m8AluSel').value;
  const a = parseInt(aStr, 2), b = parseInt(bStr, 2);
  let res = 0, c4 = 0, v = 0, desc = '';
  if (sel === '00') {
    const raw = a + b; res = raw & 0xF; c4 = raw >> 4;
    const c3 = (((a & 7) + (b & 7)) >> 3) & 1; v = c4 ^ c3; desc = 'Suma: A + B';
  } else if (sel === '01') {
    const bComp = (~b) & 0xF; const raw = a + bComp + 1; res = raw & 0xF; c4 = raw >> 4;
    const c3 = (((a & 7) + (bComp & 7) + 1) >> 3) & 1; v = c4 ^ c3; desc = 'Resta: A + B\' + 1';
  } else if (sel === '10') {
    res = a & b; desc = 'AND bit a bit (A · B)';
  } else {
    res = a ^ b; desc = 'XOR bit a bit (A ⊕ B)';
  }
  const rStr = res.toString(2).padStart(4, '0');
  const sSigned = res - (res & 8 ? 16 : 0);
  document.getElementById('m8AluOut').innerHTML = `
    <div class="alert alert-ok"><strong>${desc}</strong> → Salida ALU: <strong class="mono" style="font-size:16px;">${rStr}₂</strong> (Sin signo: ${res}, C₂: ${sSigned}) ${(sel==='00'||sel==='01')?`• C₄=${c4} • Overflow V=${v}`:''}</div>`;
}

function toggleM8MuxIn(i) { m8MuxIns[i] = m8MuxIns[i] === '1' ? '0' : '1'; renderM8Mux(); }
function renderM8Mux() {
  const size = parseInt(document.getElementById('m8MuxSize').value) || 4;
  const E = parseInt(document.getElementById('m8MuxEn').value);
  const s2 = size === 8 ? parseInt(document.getElementById('m8MuxS2').value) : 0;
  const s1 = parseInt(document.getElementById('m8MuxS1').value);
  const s0 = parseInt(document.getElementById('m8MuxS0').value);
  document.getElementById('m8MuxS2Wrap').classList.toggle('hidden', size !== 8);
  const selIdx = (s2 << 2) | (s1 << 1) | s0;
  const y = E === 0 ? '0' : m8MuxIns[selIdx];

  document.getElementById('m8MuxInsBar').innerHTML = Array.from({ length: size }, (_, i) => {
    const active = E === 1 && i === selIdx;
    return `<button class="btn btn-sm mono ${active?'btn-primary':''}" onclick="toggleM8MuxIn(${i})">I<sub>${i}</sub>=${m8MuxIns[i]}</button>`;
  }).join('');

  document.getElementById('m8MuxOut').innerHTML = E === 0
    ? `<div class="alert alert-warn">Enable E = 0 → MUX deshabilitado: Salida <strong>Y = 0</strong>.</div>`
    : `<div class="alert alert-ok">Selector = <span class="mono">${size===8?s2:''}${s1}${s0}₂ (${selIdx})</span> → Canal elegido: <strong>I<sub>${selIdx}</sub></strong> → Salida <strong class="mono" style="font-size:17px;">Y = ${y}</strong></div>`;
}

function calcM8MuxSynth() {
  const n = parseInt(document.getElementById('m8MuxSynthN').value) || 3;
  const type = document.getElementById('m8MuxSynthType').value;
  const raw = document.getElementById('m8MuxSynthList').value;
  const out = document.getElementById('m8MuxSynthOut');
  try {
    const total = 1 << n;
    const idxs = raw.split(/[\s,;]+/).filter(Boolean).map(x => {
      const v = parseInt(x, 10); if (isNaN(v) || v < 0 || v >= total) throw new Error(`Índice "${x}" fuera de [0, ${total - 1}].`); return v;
    });
    const table = new Array(total).fill(type === 'pos' ? 1 : 0);
    idxs.forEach(i => table[i] = type === 'pos' ? 0 : 1);

    const vars = ['A','B','C','D'].slice(0, n);
    const resVar = vars[n - 1];
    const selVars = vars.slice(0, n - 1);
    const pairs = total / 2;
    const rows = [];
    const muxConns = [];

    for (let k = 0; k < pairs; k++) {
      const f0 = table[2 * k], f1 = table[2 * k + 1];
      let conn = '';
      if (f0 === 0 && f1 === 0) conn = '0 (GND)';
      else if (f0 === 1 && f1 === 1) conn = '1 (VCC)';
      else if (f0 === 0 && f1 === 1) conn = resVar;
      else conn = resVar + "'";
      muxConns.push({ k, selBits: k.toString(2).padStart(n - 1, '0'), f0, f1, conn });
      rows.push(`<tr><td class="mono">${k.toString(2).padStart(n - 1, '0')}</td><td class="mono">I<sub>${k}</sub></td><td class="mono">[${f0}, ${f1}]</td><td class="mono"><strong style="color:var(--accent)">I<sub>${k}</sub> = ${conn}</strong></td></tr>`);
    }

    out.innerHTML = `
      <div class="alert alert-ok">MUX requerido: <strong>MUX ${pairs}:1</strong> con selectores <strong>${selVars.join(', ')}</strong> y variable residual <strong>${resVar}</strong> (¡0 compuertas AND/OR!).</div>
      <div class="table-wrap"><table><thead><tr><th>${selVars.join('')}</th><th>Pin MUX</th><th>Par [f(${resVar}=0), f(${resVar}=1)]</th><th>Conexión Exacta</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  } catch (e) { out.innerHTML = `<div class="alert alert-danger">${esc(e.message)}</div>`; }
}

function calcM8Demux() {
  const din = document.getElementById('m8DemuxDin').value;
  const s1 = parseInt(document.getElementById('m8DemuxS1').value);
  const s0 = parseInt(document.getElementById('m8DemuxS0').value);
  const target = (s1 << 1) | s0;
  document.getElementById('m8DemuxOut').innerHTML = `<div class="grid-4">${[0,1,2,3].map(i => `<div class="stat-box" style="${i===target?'border-color:var(--accent);background:var(--accent-soft);':''}"><div class="stat-label">Salida Y<sub>${i}</sub></div><div class="stat-value">${i===target ? din : '0'}</div></div>`).join('')}</div>`;
}

/* ==================== MÓDULO 9: DECODIFICADORES, 7-SEG, PRIORIDAD Y COMPARADORES (DÍA 7) ==================== */
const SEG7_TABLE = [
  [1,1,1,1,1,1,0], // 0
  [0,1,1,0,0,0,0], // 1
  [1,1,0,1,1,0,1], // 2
  [1,1,1,1,0,0,1], // 3
  [0,1,1,0,0,1,1], // 4
  [1,0,1,1,0,1,1], // 5
  [1,0,1,1,1,1,1], // 6
  [1,1,1,0,0,0,0], // 7
  [1,1,1,1,1,1,1], // 8
  [1,1,1,1,0,1,1]  // 9
];
let m9PrioIns = [0, 1, 0, 1]; // I3, I2, I1, I0 (index 0 = I3)

function m9Init() {
  calcM9Decoder();
  setM9SegDigit(5);
  renderM9Prio();
  calcM9Comp();
}

function calcM9Decoder() {
  const en = parseInt(document.getElementById('m9DecEn').value);
  const activeLow = document.getElementById('m9DecPol').value === 'low';
  const a2 = parseInt(document.getElementById('m9DecA2').value);
  const a1 = parseInt(document.getElementById('m9DecA1').value);
  const a0 = parseInt(document.getElementById('m9DecA0').value);
  const idx = (a2 << 2) | (a1 << 1) | a0;
  document.getElementById('m9DecOut').innerHTML = `<div class="grid-4">${Array.from({length:8}, (_, i) => {
    const isHit = en === 1 && i === idx;
    const val = activeLow ? (isHit ? 0 : 1) : (isHit ? 1 : 0);
    return `<div class="stat-box" style="${isHit?'border-color:var(--accent);background:var(--accent-soft);':''}"><div class="stat-label">${activeLow?`Y<sub>${i}</sub>' (m<sub>${i}</sub>')`:`Y<sub>${i}</sub> (m<sub>${i}</sub>)`}</div><div class="stat-value">${val}</div></div>`;
  }).join('')}</div>`;
}

function setM9SegDigit(d) {
  const b = d.toString(2).padStart(4, '0');
  setVal('m9SegD', b[0]); setVal('m9SegC', b[1]); setVal('m9SegB', b[2]); setVal('m9SegA', b[3]);
  renderM9Seg();
}

function renderM9Seg() {
  const D = parseInt(document.getElementById('m9SegD').value);
  const C = parseInt(document.getElementById('m9SegC').value);
  const B = parseInt(document.getElementById('m9SegB').value);
  const A = parseInt(document.getElementById('m9SegA').value);
  const mode = document.getElementById('m9SegChip').value; // '48' (CC activo 1) o '47' (AC activo 0)
  const lt = parseInt(document.getElementById('m9SegLT').value); // 0=test
  const bi = parseInt(document.getElementById('m9SegBI').value); // 0=blank
  const rbi = parseInt(document.getElementById('m9SegRBI').value); // 0=suprime 0

  const bcdVal = (D << 3) | (C << 2) | (B << 1) | A;
  let onSegs = [0,0,0,0,0,0,0];
  let status = '';
  if (bi === 0) { onSegs = [0,0,0,0,0,0,0]; status = 'BI = 0 → Display apagado (Blanking)'; }
  else if (lt === 0) { onSegs = [1,1,1,1,1,1,1]; status = 'LT = 0 → Lamp Test (todos encendidos = 8)'; }
  else if (bcdVal === 0 && rbi === 0) { onSegs = [0,0,0,0,0,0,0]; status = 'RBI = 0 con BCD = 0 → Cero a la izquierda suprimido'; }
  else if (bcdVal <= 9) { onSegs = SEG7_TABLE[bcdVal]; status = `Dígito BCD válido: ${bcdVal}`; }
  else { onSegs = [0,0,0,0,0,0,0]; status = `Código ${bcdVal} (10–15): Don't Care / Inválido en BCD`; }

  const pinLogic = onSegs.map(s => mode === '47' ? 1 - s : s);
  const names = ['a','b','c','d','e','f','g'];
  const cOn = '#ef4444', cOff = 'rgba(148,163,184,0.18)';
  const svg = `<svg width="130" height="200" viewBox="0 0 130 200" style="display:block;margin:auto;">
    <rect x="26" y="14" width="78" height="14" rx="6" fill="${onSegs[0]?cOn:cOff}" />
    <rect x="100" y="28" width="14" height="66" rx="6" fill="${onSegs[1]?cOn:cOff}" />
    <rect x="100" y="106" width="14" height="66" rx="6" fill="${onSegs[2]?cOn:cOff}" />
    <rect x="26" y="172" width="78" height="14" rx="6" fill="${onSegs[3]?cOn:cOff}" />
    <rect x="16" y="106" width="14" height="66" rx="6" fill="${onSegs[4]?cOn:cOff}" />
    <rect x="16" y="28" width="14" height="66" rx="6" fill="${onSegs[5]?cOn:cOff}" />
    <rect x="26" y="93" width="78" height="14" rx="6" fill="${onSegs[6]?cOn:cOff}" />
  </svg>`;

  document.getElementById('m9SegOut').innerHTML = `
    <div class="grid-2">
      <div style="text-align:center;">${svg}<div style="font-size:12px;color:var(--muted);margin-top:6px;">${status}</div></div>
      <div>
        <div class="alert alert-info">Chip: <strong>${mode==='47'?'74LS47 (Ánodo Común: 0 enciende)':'74LS48 (Cátodo Común: 1 enciende)'}</strong></div>
        <div class="table-wrap"><table><thead><tr><th>Seg</th>${names.map(n=>`<th class="mono" style="text-align:center">${n}</th>`).join('')}</tr></thead>
        <tbody><tr><td><strong>LED</strong></td>${onSegs.map(s=>`<td class="mono" style="text-align:center">${s?'💡':'—'}</td>`).join('')}</tr>
        <tr><td><strong>Pin</strong></td>${pinLogic.map(p=>`<td class="mono" style="text-align:center;font-weight:700">${p}</td>`).join('')}</tr></tbody></table></div>
      </div>
    </div>`;
}

function toggleM9Prio(idx) { m9PrioIns[idx] = 1 - m9PrioIns[idx]; renderM9Prio(); }
function renderM9Prio() {
  const M = parseInt(document.getElementById('m9PrioMask').value);
  const effI3 = M === 1 ? 0 : m9PrioIns[0];
  const [ , I2, I1, I0 ] = m9PrioIns;
  const Y1 = effI3 | I2;
  const Y0 = effI3 | ((1 - I2) & I1);
  const V = effI3 | I2 | I1 | I0;
  const winner = effI3 ? 'I₃' : (I2 ? 'I₂' : (I1 ? 'I₁' : (I0 ? 'I₀' : 'Ninguna')));

  document.getElementById('m9PrioBtns').innerHTML = [3,2,1,0].map((num, idx) => {
    const masked = num === 3 && M === 1;
    return `<button class="btn ${m9PrioIns[idx]&&!masked?'btn-primary':''}" onclick="toggleM9Prio(${idx})">I<sub>${num}</sub> = ${m9PrioIns[idx]}${masked?' (Bloq. M)':''}</button>`;
  }).join('');
  document.getElementById('m9PrioOut').innerHTML = `
    <div class="alert ${V?'alert-ok':'alert-warn'}">Prioridad ganadora: <strong>${winner}</strong> → Salida: <strong class="mono">Y₁Y₀ = ${Y1}${Y0}₂</strong> • Validez <strong>V = ${V}</strong></div>
    <div class="step-item"><strong>Ecuaciones:</strong> <span class="mono">Y₁ = I₃${M?'·M\'':''} + I₂ = ${Y1}</span> | <span class="mono">Y₀ = I₃${M?'·M\'':''} + I₂'·I₁ = ${Y0}</span> | <span class="mono">V = ${V}</span></div>`;
}

function calcM9Comp() {
  const aStr = (document.getElementById('m9CompA').value.replace(/[^01]/g,'') || '01011001').padStart(8,'0').slice(-8);
  const bStr = (document.getElementById('m9CompB').value.replace(/[^01]/g,'') || '01010110').padStart(8,'0').slice(-8);
  const aLo = parseInt(aStr.slice(4), 2), bLo = parseInt(bStr.slice(4), 2);
  const aHi = parseInt(aStr.slice(0, 4), 2), bHi = parseInt(bStr.slice(0, 4), 2);

  const loGt = aLo > bLo ? 1 : 0, loLt = aLo < bLo ? 1 : 0, loEq = aLo === bLo ? 1 : 0;
  const hiGt = (aHi > bHi) || (aHi === bHi && loGt) ? 1 : 0;
  const hiLt = (aHi < bHi) || (aHi === bHi && loLt) ? 1 : 0;
  const hiEq = (aHi === bHi && loEq) ? 1 : 0;

  const xBits = [];
  for (let i = 0; i < 8; i++) xBits.push(aStr[i] === bStr[i] ? 1 : 0);

  const aDec = parseInt(aStr, 2), bDec = parseInt(bStr, 2);
  const rMin = parseInt(document.getElementById('m9RangeMin').value) || 40;
  const rMax = parseInt(document.getElementById('m9RangeMax').value) || 120;
  const inRange = (aDec >= rMin && aDec <= rMax) ? 1 : 0;

  document.getElementById('m9CompOut').innerHTML = `
    <div class="alert alert-ok">Comparación 8 bits: <strong>A (${aDec}₁₀) ${hiGt?'>':(hiLt?'<':'=')} B (${bDec}₁₀)</strong> → (A&gt;B)=${hiGt}, (A=B)=${hiEq}, (A&lt;B)=${hiLt}</div>
    <div class="grid-2">
      <div class="step-item"><strong>Etapa 1 — 74LS85 #1 (Nibble Bajo A₃..A₀ vs B₃..B₀):</strong><br><span class="mono">${aStr.slice(4)} (${aLo}) vs ${bStr.slice(4)} (${bLo})</span><br>Desempate enviado arriba: <span class="mono">(A&gt;B)=${loGt}, (A=B)=${loEq}, (A&lt;B)=${loLt}</span></div>
      <div class="step-item"><strong>Etapa 2 — 74LS85 #2 (Nibble Alto A₇..A₄ vs B₇..B₄):</strong><br><span class="mono">${aStr.slice(0,4)} (${aHi}) vs ${bStr.slice(0,4)} (${bHi})</span><br>Igualdad por bit x₇..x₀: <span class="mono">${xBits.join('')}</span></div>
    </div>
    <div class="alert ${inRange?'alert-ok':'alert-warn'}" style="margin-top:10px;">Detector de Rango [${rMin}, ${rMax}] sobre A = ${aDec}: <strong>R = ${inRange}</strong> (${inRange?'Dentro del rango ✓':'Fuera de rango'})</div>`;
}
