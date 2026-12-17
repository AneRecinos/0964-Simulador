/* ==================== UTILIDADES Y NAVEGACIÓN GLOBAL ==================== */
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function setVal(id, v) { document.getElementById(id).value = v; }
function esc(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

function toggleTheme() {
  const html = document.documentElement;
  const btn = document.getElementById('themeBtn');
  if (html.classList.contains('dark')) {
    html.classList.remove('dark'); html.classList.add('light'); btn.textContent = '🌙 Cambiar a Oscuro';
  } else {
    html.classList.remove('light'); html.classList.add('dark'); btn.textContent = '☀️ Cambiar a Claro';
  }
  if (!document.getElementById('mod6').classList.contains('hidden')) { buildCircuit(); renderGateDemo(); }
  if (!document.getElementById('mod10').classList.contains('hidden') && typeof renderM10All === 'function') { renderM10All(); }
}

const MODULE_META = {
  mod1: ['Módulo 1: Bases Numéricas y Conversiones', 'Convierte cualquier número entero o fraccionario entre bases 2 a 36 con expansión polinomial, divisiones y agrupamiento.'],
  mod2: ['Módulo 2: Complementos en Base r y (r − 1)', 'Calcula complementos exactos respetando ceros iniciales y finales en cualquier base (2 a 16).'],
  mod3: ['Módulo 3: Aritmética con Signo y Detección de Overflow', 'Ejecuta sumas y restas en C₂, C₁ y Signo-Magnitud observando acarreos bit a bit y desbordamiento.'],
  mod4: ['Módulo 4: Códigos Digitales (BCD, Exceso-3, Gray, ASCII)', 'Codifica, valida tramas, suma con corrección +6, resta en Exceso-3, calcula Gray, Hamming y paridad.'],
  mod5: ['Módulo 5: Tablas de Verdad Paso a Paso y Álgebra de Boole', 'Ingresa cualquier operación lógica para obtener su tabla de verdad completa con columnas intermedias, SOP/POS, Dual y De Morgan.'],
  mod6: ['Módulo 6: Simulador de Compuertas y Síntesis NAND / NOR', 'Visualiza y prueba en vivo cualquier función lógica sintetizada en compuertas estándar, 100% NAND o 100% NOR.'],
  mod7: ['Módulo 7: Mapas de Karnaugh (2–5 Variables) y Quine-McCluskey', 'Resuelve paso a paso con lazos de colores sobre el mapa, condiciones Don\'t Care (X), EPIs, método tabular y riesgos estáticos.'],
  mod8: ['Módulo 8: Sumadores, CLA, ALU y MUX / DEMUX (Días 5–6)', 'Medio Sumador, Sumador Completo, Sumador-Restador con Overflow, Carry Look-Ahead, Slice ALU y Síntesis sin compuertas con MUX.'],
  mod9: ['Módulo 9: Decodificadores, 7-Segmentos, Prioridad y Comparadores (Día 7)', 'Decodificadores 74LS138, Display 7 Segmentos (74LS47/48), Codificador de Prioridad y Comparador 74LS85 en cascada de 8 bits.'],
  mod10: ['Módulo 10: Feedback Digital, Latches SR/D y Metaestabilidad (Día 9)', 'Simulador en vivo de realimentación biestable, Latches SR (NOR/NAND), Gated SR, Latch D, cronograma editable, metaestabilidad y debouncer.'],
  mod11: ['Módulo 11: Flip-Flops y Diagramas de Tiempo (Día 10)', 'Analiza FF tipo D, JK y T, preset/clear asíncronos, flancos activos, cronogramas y restricciones t_su, t_h y t_cq.'],
  mod12: ['Módulo 12: Diagramas de Estado y FSM Mealy/Moore (Día 11)', 'Modela detectores de secuencia con solapamiento, compara Mealy y Moore, genera tablas, diagramas y códigos de estado.']
};

function switchModule(id) {
  document.querySelectorAll('.mod-section').forEach(s => s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.mod === id));
  document.getElementById('headerTitle').textContent = MODULE_META[id][0];
  document.getElementById('headerDesc').textContent = MODULE_META[id][1];
  if (id === 'mod6') { buildCircuit(); renderGateDemo(); renderAssocDemo(); }
  if (id === 'mod7') { m7Solve(); }
  if (id === 'mod8' && typeof m8Init === 'function') { m8Init(); }
  if (id === 'mod9' && typeof m9Init === 'function') { m9Init(); }
  if (id === 'mod10' && typeof renderM10All === 'function') { renderM10All(); }
  if (id === 'mod11' && typeof m11Init === 'function') { m11Init(); }
  if (id === 'mod12' && typeof m12Init === 'function') { m12Init(); }
}

function switchSubtab(modId, subId, btn) {
  document.querySelectorAll('#' + modId + ' .subtab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const cls = modId.replace('mod', 'm') + '-sub';
  document.querySelectorAll('#' + modId + ' .' + cls).forEach(el => el.classList.add('hidden'));
  document.getElementById(subId).classList.remove('hidden');
  if (subId === 'm6-synth') buildCircuit();
  if (subId === 'm6-gates') { renderGateDemo(); renderAssocDemo(); }
  if (modId === 'mod10' && typeof renderM10All === 'function') { renderM10All(); }
  if (modId === 'mod11' && typeof m11Init === 'function') { m11Init(); }
  if (modId === 'mod12' && typeof m12Init === 'function') { m12Init(); }
}

/* ==================== MÓDULO 1: CONVERSIONES ==================== */
function parseInBase(str, base) {
  let clean = str.trim().toUpperCase().replace(/,/g, '.').replace(/\s+/g, '');
  if (!clean) throw new Error('Ingresa un número.');
  let sign = 1n;
  if (clean.startsWith('-')) { sign = -1n; clean = clean.slice(1); }
  else if (clean.startsWith('+')) { clean = clean.slice(1); }
  const parts = clean.split('.');
  if (parts.length > 2) throw new Error('El número tiene más de un punto decimal.');
  const intStr = parts[0] || '0', fracStr = parts[1] || '';
  const b = BigInt(base);
  for (const ch of intStr + fracStr) {
    const d = DIGITS.indexOf(ch);
    if (d === -1 || d >= base) throw new Error(`El símbolo "${ch}" no es válido en base ${base}.`);
  }
  let intVal = 0n;
  for (const ch of intStr) intVal = intVal * b + BigInt(DIGITS.indexOf(ch));
  let fracNum = 0n, fracDen = 1n;
  for (const ch of fracStr) { fracNum = fracNum * b + BigInt(DIGITS.indexOf(ch)); fracDen *= b; }
  return { sign, intStr, fracStr, intVal, fracNum, fracDen };
}

function rationalToDecStr(num, den, maxDigits = 10) {
  const intP = num / den;
  let rem = num % den;
  if (rem === 0n) return intP.toString();
  let frac = '';
  for (let i = 0; i < maxDigits && rem !== 0n; i++) { rem *= 10n; frac += (rem / den).toString(); rem %= den; }
  return intP.toString() + '.' + frac;
}

function rationalToBase(sign, intVal, fracNum, fracDen, baseOut, prec) {
  const b = BigInt(baseOut);
  const divSteps = [];
  let q = intVal;
  if (q === 0n) divSteps.push({ dividend: '0', quotient: '0', rem: '0', sym: '0' });
  else {
    while (q > 0n) {
      const rem = q % b, nextQ = q / b;
      divSteps.push({ dividend: q.toString(), quotient: nextQ.toString(), rem: rem.toString(), sym: DIGITS[Number(rem)] });
      q = nextQ;
    }
  }
  const intOut = divSteps.map(s => s.sym).reverse().join('');
  const mulSteps = [];
  let curNum = fracNum, fracOut = '', exact = (curNum === 0n), periodic = false;
  const seen = new Map();
  if (curNum > 0n) {
    for (let i = 0; i < prec; i++) {
      if (curNum === 0n) { exact = true; break; }
      if (seen.has(curNum.toString())) periodic = true;
      seen.set(curNum.toString(), i);
      const prod = curNum * b, dig = prod / fracDen, nextRem = prod % fracDen, sym = DIGITS[Number(dig)];
      mulSteps.push({ before: rationalToDecStr(curNum, fracDen, 8), mult: baseOut, prod: rationalToDecStr(prod, fracDen, 8), intDigit: sym, rem: rationalToDecStr(nextRem, fracDen, 8) });
      fracOut += sym; curNum = nextRem;
      if (curNum === 0n) { exact = true; break; }
    }
  }
  return { str: (sign < 0n ? '-' : '') + intOut + (fracOut ? '.' + fracOut : ''), intOut, fracOut, divSteps, mulSteps, exact, periodic };
}

function m1Preset(val, bIn, bOut) { setVal('m1Input', val); setVal('m1BaseIn', bIn); setVal('m1BaseOut', bOut); calcM1(); }

function calcM1() {
  const errBox = document.getElementById('m1Error');
  const raw = document.getElementById('m1Input').value;
  const bIn = Math.min(36, Math.max(2, parseInt(document.getElementById('m1BaseIn').value) || 10));
  const bOut = Math.min(36, Math.max(2, parseInt(document.getElementById('m1BaseOut').value) || 2));
  const prec = Math.min(16, Math.max(1, parseInt(document.getElementById('m1Prec').value) || 6));
  document.getElementById('m1PolyBase').textContent = bIn;
  document.getElementById('m1DivBase').textContent = bOut;

  try {
    const parsed = parseInBase(raw, bIn);
    errBox.classList.add('hidden');
    const resTarget = rationalToBase(parsed.sign, parsed.intVal, parsed.fracNum, parsed.fracDen, bOut, prec);
    const resBin = rationalToBase(parsed.sign, parsed.intVal, parsed.fracNum, parsed.fracDen, 2, prec * 2);
    const resOct = rationalToBase(parsed.sign, parsed.intVal, parsed.fracNum, parsed.fracDen, 8, prec);
    const resHex = rationalToBase(parsed.sign, parsed.intVal, parsed.fracNum, parsed.fracDen, 16, prec);
    const resDec = rationalToBase(parsed.sign, parsed.intVal, parsed.fracNum, parsed.fracDen, 10, 12);

    document.getElementById('m1ResTarget').textContent = resTarget.str + '₍' + bOut + '₎';
    document.getElementById('m1ResBin').textContent = resBin.str + '₂';
    document.getElementById('m1ResOct').textContent = resOct.str + '₈';
    document.getElementById('m1ResHex').textContent = resHex.str + '₁₆';

    const terms = [], rows = [], nInt = parsed.intStr.length;
    for (let i = 0; i < nInt; i++) {
      const ch = parsed.intStr[i], d = DIGITS.indexOf(ch), exp = nInt - 1 - i;
      const weight = BigInt(bIn) ** BigInt(exp), prod = BigInt(d) * weight;
      terms.push(`${d}·${bIn}<sup>${exp}</sup>`);
      const role = exp === nInt - 1 ? '<span class="tag tag-blue">MSD/MSB</span>' : (exp === 0 && !parsed.fracStr ? '<span class="tag tag-purple">LSD/LSB</span>' : '');
      rows.push(`<tr><td class="mono">${ch} (${d})</td><td class="mono">${bIn}<sup>${exp}</sup> = ${weight}</td><td class="mono">${prod}</td><td>${role}</td></tr>`);
    }
    for (let j = 0; j < parsed.fracStr.length; j++) {
      const ch = parsed.fracStr[j], d = DIGITS.indexOf(ch), exp = -(j + 1);
      const den = BigInt(bIn) ** BigInt(j + 1);
      terms.push(`${d}·${bIn}<sup>${exp}</sup>`);
      rows.push(`<tr><td class="mono">${ch} (${d})</td><td class="mono">${bIn}<sup>${exp}</sup> = 1/${den}</td><td class="mono">${rationalToDecStr(BigInt(d), den, 10)}</td><td>Fracción</td></tr>`);
    }
    document.getElementById('m1PolyOut').innerHTML = `<div class="mono" style="font-size:13px;margin-bottom:10px;word-break:break-word;">${parsed.sign < 0n ? '−(' : ''}${terms.join(' + ')}${parsed.sign < 0n ? ')' : ''} = <strong>${resDec.str}₁₀</strong></div><div class="table-wrap"><table><thead><tr><th>Dígito</th><th>Peso (rⁱ)</th><th>Aporte en Base 10</th><th>Posición</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;

    let divHtml = '<div style="font-size:13px;margin-bottom:8px;"><strong>Parte Entera (÷ ' + bOut + '):</strong> leer residuos de abajo hacia arriba ↑</div>';
    divHtml += '<div class="table-wrap" style="margin-bottom:12px;"><table><thead><tr><th>División</th><th>Cociente</th><th>Residuo</th><th>Orden</th></tr></thead><tbody>';
    resTarget.divSteps.forEach((s, idx) => {
      const tag = idx === 0 ? 'LSB (último)' : (idx === resTarget.divSteps.length - 1 ? 'MSB (primero)' : '');
      divHtml += `<tr><td class="mono">${s.dividend} ÷ ${bOut}</td><td class="mono">${s.quotient}</td><td class="mono"><strong>${s.rem}</strong> (${s.sym})</td><td><span style="font-size:12px;color:var(--muted)">${tag}</span></td></tr>`;
    });
    divHtml += '</tbody></table></div>';
    if (parsed.fracNum > 0n) {
      divHtml += '<div style="font-size:13px;margin-bottom:8px;"><strong>Parte Fraccionaria (× ' + bOut + '):</strong> leer enteros de arriba hacia abajo ↓</div>';
      divHtml += '<div class="table-wrap"><table><thead><tr><th>Fracción</th><th>× ' + bOut + '</th><th>Dígito Entero</th><th>Nueva Fracción</th></tr></thead><tbody>';
      resTarget.mulSteps.forEach(s => { divHtml += `<tr><td class="mono">${s.before}</td><td class="mono">${s.prod}</td><td class="mono"><strong>${s.intDigit}</strong></td><td class="mono">${s.rem}</td></tr>`; });
      divHtml += '</tbody></table></div>';
      if (!resTarget.exact) divHtml += `<div class="alert alert-warn" style="margin-top:8px;">Truncado a ${prec} dígitos fraccionarios${resTarget.periodic ? ' (fracción periódica)' : ''}.</div>`;
    }
    document.getElementById('m1DivOut').innerHTML = divHtml;

    const bInt = resBin.intOut, bFrac = resBin.fracOut;
    const padOctL = (3 - (bInt.length % 3)) % 3, padOctR = bFrac ? (3 - (bFrac.length % 3)) % 3 : 0;
    const padHexL = (4 - (bInt.length % 4)) % 4, padHexR = bFrac ? (4 - (bFrac.length % 4)) % 4 : 0;
    const octGroupsInt = ('0'.repeat(padOctL) + bInt).match(/.{3}/g) || [];
    const octGroupsFrac = bFrac ? (bFrac + '0'.repeat(padOctR)).match(/.{3}/g) : [];
    const hexGroupsInt = ('0'.repeat(padHexL) + bInt).match(/.{4}/g) || [];
    const hexGroupsFrac = bFrac ? (bFrac + '0'.repeat(padHexR)).match(/.{4}/g) : [];
    const renderGroupRow = (gInt, gFrac, padL, padR, base) => {
      const blocksInt = gInt.map((g, i) => {
        const val = DIGITS[parseInt(g, 2)];
        const inner = i === 0 && padL > 0 ? `<span style="color:var(--warn)">${g.slice(0, padL)}</span>${g.slice(padL)}` : g;
        return `<span class="tag tag-blue" style="margin:2px;">${inner} → <strong>${val}</strong></span>`;
      }).join(' ');
      const blocksFrac = gFrac.map((g, i) => {
        const val = DIGITS[parseInt(g, 2)];
        const inner = i === gFrac.length - 1 && padR > 0 ? `${g.slice(0, g.length - padR)}<span style="color:var(--warn)">${g.slice(g.length - padR)}</span>` : g;
        return `<span class="tag tag-purple" style="margin:2px;">${inner} → <strong>${val}</strong></span>`;
      }).join(' ');
      return blocksInt + (gFrac.length ? ' <strong class="mono">.</strong> ' + blocksFrac : '') + ` <span class="mono">= <strong>${base === 8 ? resOct.str : resHex.str}<sub>${base}</sub></strong></span>`;
    };
    document.getElementById('m1GroupOut').innerHTML = `
      <div class="step-item"><strong>Binario → Octal (bloques de 3 bits, relleno en ámbar):</strong><br><div style="margin-top:6px;">${renderGroupRow(octGroupsInt, octGroupsFrac, padOctL, padOctR, 8)}</div></div>
      <div class="step-item"><strong>Binario → Hexadecimal (bloques de 4 bits, relleno en ámbar):</strong><br><div style="margin-top:6px;">${renderGroupRow(hexGroupsInt, hexGroupsFrac, padHexL, padHexR, 16)}</div></div>`;
  } catch (e) { errBox.textContent = e.message; errBox.classList.remove('hidden'); }
}

function solveBaseEq() {
  const left = document.getElementById('m1EqLeft').value.trim().toUpperCase();
  const right = document.getElementById('m1EqRight').value.trim();
  const rBase = parseInt(document.getElementById('m1EqRightBase').value) || 10;
  const out = document.getElementById('m1EqOut');
  try {
    const target = parseInBase(right, rBase);
    if (target.fracNum !== 0n) throw new Error('Usa enteros para la ecuación de base.');
    let maxD = 0;
    for (const ch of left) { const d = DIGITS.indexOf(ch); if (d < 0) throw new Error(`Símbolo inválido "${ch}".`); if (d > maxD) maxD = d; }
    const minR = Math.max(2, maxD + 1), sols = [];
    for (let r = minR; r <= 100; r++) {
      let val = 0n;
      for (const ch of left) val = val * BigInt(r) + BigInt(DIGITS.indexOf(ch));
      if (val === target.intVal) sols.push(r);
    }
    const poly = left.split('').map((ch, i) => `${DIGITS.indexOf(ch)}·r<sup>${left.length - 1 - i}</sup>`).join(' + ');
    out.innerHTML = sols.length
      ? `<div class="alert alert-ok">Polinomio: <span class="mono">${poly} = ${target.intVal}₁₀</span> (con r ≥ ${minR})<br>Solución: <strong class="mono" style="font-size:17px;">r = ${sols.join(', ')}</strong> ✓</div>`
      : `<div class="alert alert-warn">No existe base entera r ∈ [${minR}, 100] que cumpla ${poly} = ${target.intVal}₁₀.</div>`;
  } catch (e) { out.innerHTML = `<div class="alert alert-danger">${esc(e.message)}</div>`; }
}

function sortMultiBase() {
  const txt = document.getElementById('m1SortInput').value, out = document.getElementById('m1SortOut');
  try {
    const items = txt.split(',').map(s => s.trim()).filter(Boolean).map(tok => {
      const m = tok.match(/^(.+)_(\d+)$/);
      if (!m) throw new Error(`Formato inválido "${tok}". Usa numero_base, ej. 2F.8_16`);
      const base = parseInt(m[2]), p = parseInBase(m[1], base);
      return { raw: `${m[1]}<sub>${base}</sub>`, valFloat: Number(p.sign) * (Number(p.intVal) + Number(p.fracNum) / Number(p.fracDen)), decStr: (p.sign < 0n ? '-' : '') + rationalToDecStr(p.intVal * p.fracDen + p.fracNum, p.fracDen, 10) };
    }).sort((a, b) => a.valFloat - b.valFloat);
    out.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Orden</th><th>Original</th><th>Equivalente Base 10</th></tr></thead><tbody>' +
      items.map((it, idx) => `<tr><td><strong>#${idx + 1}</strong></td><td class="mono">${it.raw}</td><td class="mono">${it.decStr}₁₀</td></tr>`).join('') + '</tbody></table></div>';
  } catch (e) { out.innerHTML = `<div class="alert alert-danger">${esc(e.message)}</div>`; }
}

function calcBus() {
  const n = Math.min(64, Math.max(1, parseInt(document.getElementById('m1BusBits').value) || 24));
  const total = 1n << BigInt(n), maxAddr = total - 1n;
  document.getElementById('m1BusOut').innerHTML = `
    <div class="grid-4">
      <div class="stat-box"><div class="stat-label">Total de Direcciones (2ⁿ)</div><div class="stat-value">${total.toLocaleString('en-US')}</div></div>
      <div class="stat-box"><div class="stat-label">Dirección Máxima (Decimal)</div><div class="stat-value">${maxAddr.toLocaleString('en-US')}₁₀</div></div>
      <div class="stat-box"><div class="stat-label">Dirección Máxima (Hex)</div><div class="stat-value">0x${maxAddr.toString(16).toUpperCase()}</div></div>
      <div class="stat-box"><div class="stat-label">Dirección Máxima (Octal)</div><div class="stat-value">${maxAddr.toString(8)}₈</div></div>
    </div>
    <div class="stat-box" style="margin-top:12px;"><div class="stat-label">Binario (${n} bits en 1)</div><div class="stat-value">${maxAddr.toString(2)}₂</div></div>`;
}

/* ==================== MÓDULO 2: COMPLEMENTOS ==================== */
function m2Preset(num, base) { setVal('m2Input', num); setVal('m2Base', base); calcM2(); }
function calcM2() {
  const raw = document.getElementById('m2Input').value.trim().toUpperCase().replace(/,/g, '.').replace(/\s+/g, '');
  const r = Math.min(16, Math.max(2, parseInt(document.getElementById('m2Base').value) || 10));
  const out = document.getElementById('m2Out');
  if (!raw) { out.innerHTML = ''; return; }
  const parts = raw.split('.');
  if (parts.length > 2) { out.innerHTML = '<div class="alert alert-danger">Solo se permite un punto decimal.</div>'; return; }
  const intStr = parts[0] || '', fracStr = parts[1] || '';
  for (const ch of intStr + fracStr) { const d = DIGITS.indexOf(ch); if (d < 0 || d >= r) { out.innerHTML = `<div class="alert alert-danger">Dígito "${esc(ch)}" inválido en base ${r}.</div>`; return; } }
  const n = intStr.length, m = fracStr.length, maxD = r - 1;
  const cr1Str = (n === 0 ? '0' : intStr.split('').map(c => DIGITS[maxD - DIGITS.indexOf(c)]).join('')) + (m > 0 ? '.' + fracStr.split('').map(c => DIGITS[maxD - DIGITS.indexOf(c)]).join('') : '');
  const allDigits = (intStr + fracStr).split('').map(c => DIGITS.indexOf(c));
  const isZero = allDigits.every(d => d === 0);
  let crInt = '0'.repeat(Math.max(1, n)), crFrac = '0'.repeat(m);
  if (!isZero) {
    const compArr = allDigits.map(d => maxD - d);
    let carry = 1;
    for (let i = compArr.length - 1; i >= 0; i--) { const s = compArr[i] + carry; compArr[i] = s % r; carry = Math.floor(s / r); }
    const compChars = compArr.map(d => DIGITS[d]).join('');
    crInt = n === 0 ? '0' : compChars.slice(0, n);
    crFrac = m > 0 ? compChars.slice(n) : '';
  }
  const crStr = crInt + (m > 0 ? '.' + crFrac : '');
  const verifStr = isZero ? '0' : ('1' + '0'.repeat(n) + (m > 0 ? '.' + '0'.repeat(m) : ''));

  let binaryFastHtml = '';
  if (r === 2 && !isZero) {
    const flat = intStr + (m > 0 ? '.' + fracStr : ''), cFlat = crInt + (m > 0 ? '.' + crFrac : ''), lastOneIdx = flat.lastIndexOf('1');
    let visual = '';
    for (let i = 0; i < cFlat.length; i++) visual += cFlat[i] === '.' ? '.' : (i >= lastOneIdx ? `<span style="color:var(--accent);font-weight:700">${cFlat[i]}</span>` : `<span style="color:var(--primary);font-weight:700">${cFlat[i]}</span>`);
    binaryFastHtml = `<div class="step-item"><strong>Método rápido binario:</strong> Copia de derecha a izquierda hasta el primer <code>1</code> (<span style="color:var(--accent)">verde</span>) e invierte a su izquierda (<span style="color:var(--primary)">azul</span>):<br><span class="mono" style="font-size:16px;">${visual}₂</span></div>`;
  }
  out.innerHTML = `
    <div class="grid-3" style="margin-bottom:16px;">
      <div class="stat-box"><div class="stat-label">Parámetros Exactos</div><div class="stat-value">n = ${n}, m = ${m}, (r−1) = ${DIGITS[maxD]}</div></div>
      <div class="stat-box"><div class="stat-label">Complemento a la Base Disminuida C<sub>${r-1}</sub></div><div class="stat-value" style="color:var(--primary)">${cr1Str}<sub>${r}</sub></div></div>
      <div class="stat-box"><div class="stat-label">Complemento a la Base C<sub>${r}</sub></div><div class="stat-value" style="color:var(--accent)">${crStr}<sub>${r}</sub></div></div>
    </div>
    <div class="card">
      <div class="card-title"><span>Procedimiento Paso a Paso</span></div>
      <div class="step-item"><strong>1. C<sub>${r-1}</sub>(N) = (${r}<sup>${n}</sup> − ${r}<sup>−${m}</sup>) − N:</strong> <span class="mono">${DIGITS[maxD].repeat(Math.max(1,n))}${m>0?'.'+DIGITS[maxD].repeat(m):''} − ${raw} = <strong>${cr1Str}<sub>${r}</sub></strong></span></div>
      <div class="step-item"><strong>2. C<sub>${r}</sub>(N) = C<sub>${r-1}</sub>(N) + ${r}<sup>−${m}</sup>:</strong> <span class="mono">${cr1Str} + ${m>0?'0.'+'0'.repeat(m-1)+'1':'1'} = <strong>${crStr}<sub>${r}</sub></strong></span></div>
      ${binaryFastHtml}
      <div class="step-item"><strong>3. Verificación N + C<sub>${r}</sub>(N) = ${r}<sup>${n}</sup>:</strong> <span class="mono">${raw} + ${crStr} = <strong>${verifStr}<sub>${r}</sub></strong> ✓</span></div>
    </div>`;
}

/* ==================== MÓDULO 3: ARITMÉTICA CON SIGNO ==================== */
function intToBits(val, n) { let s = ''; for (let i = n - 1; i >= 0; i--) s += ((val >> i) & 1) ? '1' : '0'; return s; }
function group4(s) { return s.replace(/(.{4})(?=.)/g, '$1 '); }
function encodeSigned(val, n, sys) {
  if (sys === 'c2') { const min = -(1 << (n - 1)), max = (1 << (n - 1)) - 1; if (val < min || val > max) return { ok: false, min, max }; return { ok: true, bits: intToBits(val >= 0 ? val : ((1 << n) + val), n), min, max }; }
  const max = (1 << (n - 1)) - 1, min = -max;
  if (val < min || val > max) return { ok: false, min, max };
  if (sys === 'c1') return { ok: true, bits: intToBits(val >= 0 ? val : (((1 << n) - 1) + val), n), min, max };
  return { ok: true, bits: (val < 0 ? '1' : '0') + intToBits(Math.abs(val), n - 1), min, max };
}
function addBitsWithCarries(aStr, bStr) {
  const n = aStr.length, carries = new Array(n + 1).fill(0), sum = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { const s = Number(aStr[i]) + Number(bStr[i]) + carries[i + 1]; sum[i] = s & 1; carries[i] = s >> 1; }
  return { sumStr: sum.join(''), carries, cOutMsb: carries[0], cInMsb: carries[1] };
}
function m3Preset(a, b, op, sys, bits) { setVal('m3A',a); setVal('m3B',b); setVal('m3Op',op); setVal('m3Sys',sys); setVal('m3Bits',bits); calcM3(); }
function calcM3() {
  const a = parseInt(document.getElementById('m3A').value) || 0, b = parseInt(document.getElementById('m3B').value) || 0;
  const op = document.getElementById('m3Op').value, sys = document.getElementById('m3Sys').value, n = parseInt(document.getElementById('m3Bits').value) || 8;
  const out = document.getElementById('m3AluOut');
  const encA = encodeSigned(a, n, sys), encB = encodeSigned(b, n, sys);
  if (!encA.ok || !encB.ok) { out.innerHTML = `<div class="alert alert-danger">Operando fuera de rango [${encA.min}, +${encA.max}] en ${n} bits.</div>`; return; }
  const effBVal = op === '-' ? -b : b, encEffB = encodeSigned(effBVal, n, sys);
  if (!encEffB.ok) { out.innerHTML = `<div class="alert alert-danger">El opuesto (${effBVal}) excede [${encA.min}, +${encA.max}].</div>`; return; }
  if (sys === 'sm') {
    const exact = a + effBVal, encRes = encodeSigned(exact, n, 'sm');
    out.innerHTML = `<div class="card"><div class="step-item"><strong>A (${a}):</strong> <span class="mono">${group4(encA.bits)}₂</span> | <strong>B<sub>ef</sub> (${effBVal}):</strong> <span class="mono">${group4(encEffB.bits)}₂</span></div><div class="step-item"><strong>Resultado:</strong> ${exact} ${encRes.ok ? '→ <span class="mono">' + group4(encRes.bits) + '₂</span>' : '<span class="tag tag-red">OVERFLOW</span>'}</div></div>`;
    return;
  }
  const add = addBitsWithCarries(encA.bits, encEffB.bits);
  let finalBits = add.sumStr, endAroundHtml = '';
  if (sys === 'c1' && add.cOutMsb === 1) {
    finalBits = addBitsWithCarries(add.sumStr, '0'.repeat(n - 1) + '1').sumStr;
    endAroundHtml = `<div class="step-item"><strong>End-Around Carry:</strong> <span class="mono">${group4(add.sumStr)} + 1 = <strong>${group4(finalBits)}₂</strong></span></div>`;
  }
  const overflow = (add.cInMsb ^ add.cOutMsb) === 1, msbA = Number(encA.bits[0]), msbB = Number(encEffB.bits[0]), msbR = Number(finalBits[0]);
  let decVal = sys === 'c2' ? (parseInt(finalBits, 2) - (msbR ? (1 << n) : 0)) : (msbR === 0 ? parseInt(finalBits, 2) : -parseInt(finalBits.split('').map(x => x === '1' ? '0' : '1').join(''), 2));
  let recompHtml = '';
  if (!overflow && msbR === 1) {
    const inv = finalBits.split('').map(x => x === '1' ? '0' : '1').join('');
    const magStr = sys === 'c2' ? intToBits((parseInt(inv, 2) + 1) & ((1 << n) - 1), n) : inv;
    recompHtml = `<div class="step-item"><strong>Resultado Negativo (MSB = 1):</strong> ${sys.toUpperCase()}(${group4(finalBits)}) = <span class="mono">${group4(magStr)}₂ = ${Math.abs(decVal)}</span> → <strong>${decVal}₁₀</strong></div>`;
  }
  let gridHtml = '<div class="table-wrap"><table><thead><tr><th>Bit</th>';
  for (let i = n - 1; i >= 0; i--) gridHtml += `<th class="mono" style="text-align:center">${i === n - 1 ? 'MSB' : 'b' + i}</th>`;
  gridHtml += '</tr></thead><tbody><tr><td><strong>Acarreo</strong></td>' + add.carries.slice(1).map((c, idx) => `<td class="mono" style="text-align:center;color:${idx===0?'var(--warn)':'var(--muted)'}">${c}</td>`).join('') + '</tr>';
  gridHtml += `<tr><td><strong>A (${a})</strong></td>` + encA.bits.split('').map(x => `<td class="mono" style="text-align:center">${x}</td>`).join('') + '</tr>';
  gridHtml += `<tr><td><strong>B<sub>ef</sub> (${effBVal})</strong></td>` + encEffB.bits.split('').map(x => `<td class="mono" style="text-align:center">${x}</td>`).join('') + '</tr>';
  gridHtml += `<tr><td><strong>Suma</strong></td>` + add.sumStr.split('').map(x => `<td class="mono" style="text-align:center;font-weight:700">${x}</td>`).join('') + '</tr></tbody></table></div>';
  out.innerHTML = `
    <div class="${overflow ? 'alert alert-danger' : 'alert alert-ok'}">${overflow ? `<strong>¡OVERFLOW!</strong> C<sub>in</sub>=${add.cInMsb} ≠ C<sub>out</sub>=${add.cOutMsb}. Real: ${a + effBVal}.` : `<strong>SIN OVERFLOW:</strong> C<sub>in</sub>=${add.cInMsb}, C<sub>out</sub>=${add.cOutMsb} → <strong class="mono">${group4(finalBits)}₂ = ${decVal}₁₀</strong>. ${add.cOutMsb===1 && msbA!==msbB ? '(Acarreo final descartado).' : ''}`}</div>
    <div class="card"><div class="card-title"><span>Traza Hardware Bit a Bit</span></div>${gridHtml}<div style="margin-top:10px;">${endAroundHtml}${recompHtml}</div></div>`;
}

function setM3Pattern(p) { setVal('m3PatInput', p); renderM3Inspector(); }
function toggleBitAt(idx) {
  const inp = document.getElementById('m3PatInput'); let clean = inp.value.replace(/[^01]/g, '');
  inp.value = clean.slice(0, idx) + (clean[idx] === '1' ? '0' : '1') + clean.slice(idx + 1); renderM3Inspector();
}
function invertM3Pattern() { const inp = document.getElementById('m3PatInput'); inp.value = inp.value.replace(/[^01]/g, '').split('').map(b => b === '1' ? '0' : '1').join(''); renderM3Inspector(); }
function c2M3Pattern() {
  const inp = document.getElementById('m3PatInput'), clean = inp.value.replace(/[^01]/g, ''); if (!clean) return;
  const mask = (1n << BigInt(clean.length)) - 1n; inp.value = (((BigInt('0b' + clean) ^ mask) + 1n) & mask).toString(2).padStart(clean.length, '0'); renderM3Inspector();
}
function renderM3Inspector() {
  const clean = document.getElementById('m3PatInput').value.replace(/[^01]/g, '');
  const bitsDiv = document.getElementById('m3BitButtons'), out = document.getElementById('m3InspectOut');
  if (!clean || clean.length > 32) { bitsDiv.innerHTML = ''; out.innerHTML = '<div class="alert alert-warn">Ingresa entre 1 y 32 bits.</div>'; return; }
  bitsDiv.innerHTML = clean.split('').map((b, idx) => `<button class="bit-btn ${b === '1' ? 'bit-1' : ''}" onclick="toggleBitAt(${idx})">${b}</button>`).join('');
  const n = BigInt(clean.length), unsigned = BigInt('0b' + clean);
  let sm = unsigned, c1 = unsigned, c2 = unsigned;
  if (clean[0] === '1') {
    const mag = clean.slice(1) ? BigInt('0b' + clean.slice(1)) : 0n; sm = mag === 0n ? '-0' : -mag;
    const invVal = BigInt('0b' + clean.split('').map(x => x === '1' ? '0' : '1').join('')); c1 = invVal === 0n ? '-0' : -invVal;
    c2 = unsigned - (1n << n);
  }
  const maxC2 = (1n << (n - 1n)) - 1n, minC2 = -(1n << (n - 1n));
  out.innerHTML = `
    <div class="grid-4">
      <div class="stat-box"><div class="stat-label">Sin Signo</div><div class="stat-value">${unsigned}₁₀</div></div>
      <div class="stat-box"><div class="stat-label">Signo-Magnitud</div><div class="stat-value">${sm}₁₀</div></div>
      <div class="stat-box"><div class="stat-label">Complemento a 1 (C₁)</div><div class="stat-value">${c1}₁₀</div></div>
      <div class="stat-box"><div class="stat-label">Complemento a 2 (C₂)</div><div class="stat-value" style="color:var(--accent)">${c2}₁₀</div></div>
    </div>
    <div class="grid-3" style="margin-top:12px;">
      <div class="stat-box"><div class="stat-label">Hex / Octal</div><div class="stat-value">0x${unsigned.toString(16).toUpperCase()} / ${unsigned.toString(8)}₈</div></div>
      <div class="stat-box"><div class="stat-label">Rango C₂ (${n} bits)</div><div class="stat-value">[${minC2}, +${maxC2}]</div></div>
      <div class="stat-box"><div class="stat-label">Rango C₁ / S-M</div><div class="stat-value">[−${maxC2}, +${maxC2}]</div></div>
    </div>`;
}

/* ==================== MÓDULO 4: CÓDIGOS ==================== */
const AIKEN_2421 = ['0000','0001','0010','0011','0100','1011','1100','1101','1110','1111'];
function calcM4Codes() {
  const raw = document.getElementById('m4DecIn').value.trim().replace(/,/g, '.'), out = document.getElementById('m4CodesOut');
  if (!/^\d+(\.\d+)?$/.test(raw)) { out.innerHTML = '<div class="alert alert-danger">Ingresa solo dígitos decimales.</div>'; return; }
  const bcd=[], ex3=[], aiken=[], rows=[];
  for (const ch of raw) {
    if (ch === '.') { bcd.push('.'); ex3.push('.'); aiken.push('.'); continue; }
    const d = parseInt(ch), b = d.toString(2).padStart(4,'0'), e = (d+3).toString(2).padStart(4,'0'), a = AIKEN_2421[d];
    bcd.push(b); ex3.push(e); aiken.push(a);
    rows.push(`<tr><td class="mono"><strong>${d}</strong></td><td class="mono">${b}</td><td class="mono">${e}</td><td class="mono">${a}</td></tr>`);
  }
  out.innerHTML = `<div class="step-item"><strong>BCD 8421:</strong> <span class="mono">${bcd.join(' ').replace(' . ','.')}</span></div>
    <div class="step-item"><strong>Exceso-3:</strong> <span class="mono">${ex3.join(' ').replace(' . ','.')}</span></div>
    <div class="step-item"><strong>Aiken 2421:</strong> <span class="mono">${aiken.join(' ').replace(' . ','.')}</span></div>
    <div class="table-wrap"><table><thead><tr><th>Dígito</th><th>BCD 8421</th><th>Exceso-3</th><th>Aiken 2421</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
function checkBcdFrame() {
  const bits = document.getElementById('m4BcdCheck').value.replace(/[^01]/g, ''), out = document.getElementById('m4BcdCheckOut');
  if (!bits || bits.length % 4 !== 0) { out.innerHTML = '<div class="alert alert-warn">La trama debe tener múltiplo de 4 bits.</div>'; return; }
  const quads = bits.match(/.{4}/g); let validAll = true; const decDigits = [];
  const tags = quads.map(q => { const v = parseInt(q,2); if (v<=9) { decDigits.push(v); return `<span class="tag tag-green" style="margin:2px;">${q} = ${v} ✓</span>`; } validAll = false; return `<span class="tag tag-red" style="margin:2px;">${q} = ${v} (Inválido) ✗</span>`; }).join(' ');
  out.innerHTML = `<div class="alert ${validAll?'alert-ok':'alert-danger'}">${validAll?`Trama BCD <strong>VÁLIDA</strong> → <strong>${decDigits.join('')}₁₀</strong>`:'Trama BCD <strong>INVÁLIDA</strong>: estados prohibidos 1010–1111.'}</div><div>${tags}</div>`;
}
function m4MathPreset(a, b, mode) { setVal('m4MathA',a); setVal('m4MathB',b); setVal('m4MathMode',mode); calcM4Math(); }
function calcM4Math() {
  let aStr = String(Math.max(0, parseInt(document.getElementById('m4MathA').value)||0)), bStr = String(Math.max(0, parseInt(document.getElementById('m4MathB').value)||0));
  const mode = document.getElementById('m4MathMode').value, out = document.getElementById('m4MathOut');
  const len = Math.max(aStr.length, bStr.length); aStr = aStr.padStart(len,'0'); bStr = bStr.padStart(len,'0');
  if (mode === 'bcd') {
    let carry = 0; const decades = [];
    for (let i=len-1;i>=0;i--) {
      const da=parseInt(aStr[i]), db=parseInt(bStr[i]), rawSum=da+db+carry, needsFix=rawSum>9, fixed=needsFix?rawSum+6:rawSum;
      decades.unshift({ pos:len-i, a:da.toString(2).padStart(4,'0'), b:db.toString(2).padStart(4,'0'), cIn:carry, rawBin:(rawSum&0xF).toString(2).padStart(4,'0'), rawDec:rawSum, needsFix, finalBin:(fixed&0xF).toString(2).padStart(4,'0'), finalDig:fixed&0xF, cOut:fixed>>4 });
      carry = fixed >> 4;
    }
    const resStr = (carry?'0001 ':'') + decades.map(d=>d.finalBin).join(' ');
    out.innerHTML = `<div class="alert alert-ok">Resultado BCD: <strong class="mono">${resStr}</strong> = <strong>${parseInt(aStr)+parseInt(bStr)}₁₀</strong></div>` +
      '<div class="table-wrap"><table><thead><tr><th>Década</th><th>A + B + C_in</th><th>Suma 4-bit</th><th>¿+0110?</th><th>Final</th><th>C_out</th></tr></thead><tbody>' +
      decades.map(d=>`<tr><td>${d.pos}</td><td class="mono">${d.a}+${d.b}+${d.cIn}</td><td class="mono">${d.rawBin} (${d.rawDec})</td><td>${d.needsFix?'<span class="tag tag-amber">Sí → +0110</span>':'<span class="tag tag-green">No</span>'}</td><td class="mono"><strong>${d.finalBin}</strong> (${d.finalDig})</td><td class="mono">${d.cOut}</td></tr>`).join('') + '</tbody></table></div>';
  } else {
    const mNum=parseInt(aStr), nNum=parseInt(bStr);
    const mEx3=aStr.split('').map(d=>(parseInt(d)+3).toString(2).padStart(4,'0')), nEx3=bStr.split('').map(d=>(parseInt(d)+3).toString(2).padStart(4,'0'));
    const nC9Ex3=nEx3.map(q=>q.split('').map(b=>b==='1'?'0':'1').join(''));
    let carry=0; const rawDecs=new Array(len), carriesOut=new Array(len);
    for (let i=len-1;i>=0;i--) { const s=parseInt(mEx3[i],2)+parseInt(nC9Ex3[i],2)+carry; rawDecs[i]=s&0xF; carriesOut[i]=s>>4; carry=carriesOut[i]; }
    const eac=carry;
    if (eac===1) { let c2=1; for (let i=len-1;i>=0;i--) { const s=rawDecs[i]+c2; rawDecs[i]=s&0xF; if(s>>4) carriesOut[i]=1; c2=s>>4; } }
    let finalEx3 = rawDecs.map((v,i)=>((carriesOut[i]?(v+3):(v-3+16))&0xF).toString(2).padStart(4,'0'));
    if (eac===0) finalEx3 = finalEx3.map(q=>q.split('').map(b=>b==='1'?'0':'1').join(''));
    out.innerHTML = `<div class="step-item"><strong>1. M Ex-3:</strong> <span class="mono">${mEx3.join(' ')}</span> | <strong>C₉(N):</strong> <span class="mono">${nC9Ex3.join(' ')}</span></div>
      <div class="alert alert-ok">Resultado Exceso-3: <strong class="mono">${finalEx3.join(' ')}</strong> → <strong>${mNum-nNum}₁₀</strong></div>`;
  }
}
function calcM4Gray() {
  const bits = document.getElementById('m4GrayIn').value.replace(/[^01]/g, ''), dir = document.getElementById('m4GrayDir').value, out = document.getElementById('m4GrayOut');
  if (!bits) { out.innerHTML = '<div class="alert alert-warn">Ingresa bits.</div>'; return; }
  const res = [bits[0]], steps = [`MSB: <strong>${res[0]}</strong>`];
  if (dir === 'b2g') {
    for (let i=1;i<bits.length;i++) { const g=Number(bits[i-1])^Number(bits[i]); res.push(String(g)); steps.push(`G<sub>${bits.length-1-i}</sub> = ${bits[i-1]} ⊕ ${bits[i]} = <strong>${g}</strong>`); }
    out.innerHTML = `<div class="alert alert-ok">Gray: <strong class="mono">${res.join('')}<sub>Gray</sub></strong></div><div class="step-item">${steps.join('<br>')}</div>`;
  } else {
    for (let i=1;i<bits.length;i++) { const b=Number(res[i-1])^Number(bits[i]); res.push(String(b)); steps.push(`B<sub>${bits.length-1-i}</sub> = ${res[i-1]} ⊕ ${bits[i]} = <strong>${b}</strong>`); }
    const binStr = res.join(''), val = BigInt('0b'+binStr);
    out.innerHTML = `<div class="alert alert-ok">Binario: <strong class="mono">${binStr}₂</strong> = ${val}₁₀ = 0x${val.toString(16).toUpperCase()}</div><div class="step-item">${steps.join('<br>')}</div>`;
  }
}
function calcHamming() {
  const a = document.getElementById('m4HamA').value.replace(/[^01]/g,''), b = document.getElementById('m4HamB').value.replace(/[^01]/g,''), out = document.getElementById('m4HamOut');
  if (!a || a.length !== b.length) { out.innerHTML = '<div class="alert alert-warn">Ambas palabras deben tener igual longitud.</div>'; return; }
  let dist = 0, xorStr = '';
  for (let i=0;i<a.length;i++) { const diff = a[i]!==b[i]; if(diff) dist++; xorStr += diff?'<span style="color:var(--danger);font-weight:700">1</span>':'0'; }
  out.innerHTML = `<div class="alert alert-info"><strong>Distancia de Hamming = ${dist}</strong></div><div class="step-item mono">A: ${a}<br>B: ${b}<br>⊕: ${xorStr}</div>`;
}
function calcAscii() {
  const txt = document.getElementById('m4AsciiIn').value, out = document.getElementById('m4AsciiOut');
  if (!txt) { out.innerHTML = ''; return; }
  const rows = [], hexEven = [], hexOdd = [];
  for (const ch of txt) {
    const code = ch.charCodeAt(0)&0x7F, b7 = code.toString(2).padStart(7,'0'), ones = b7.split('').filter(x=>x==='1').length;
    const pE = ones%2===0?'0':'1', pO = ones%2===0?'1':'0';
    const hE = parseInt(pE+b7,2).toString(16).toUpperCase().padStart(2,'0'), hO = parseInt(pO+b7,2).toString(16).toUpperCase().padStart(2,'0');
    hexEven.push(hE); hexOdd.push(hO);
    rows.push(`<tr><td class="mono"><strong>'${esc(ch)}'</strong></td><td class="mono">${code}</td><td class="mono">${b7} (${ones})</td><td class="mono"><strong>${pE}</strong>${b7} (0x${hE})</td><td class="mono"><strong>${pO}</strong>${b7} (0x${hO})</td></tr>`);
  }
  out.innerHTML = `<div class="grid-2" style="margin-bottom:12px;"><div class="stat-box"><div class="stat-label">Hex (Paridad Par)</div><div class="stat-value">${hexEven.join(' ')}</div></div><div class="stat-box"><div class="stat-label">Hex (Paridad Impar)</div><div class="stat-value">${hexOdd.join(' ')}</div></div></div>
    <div class="table-wrap"><table><thead><tr><th>Carácter</th><th>Dec</th><th>ASCII 7 bits</th><th>8 bits Par</th><th>8 bits Impar</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

/* ==================== MOTOR BOOLEANO + QUINE-MCCLUSKEY DETALLADO ==================== */
function tokenizeBool(input) {
  let s = input.replace(/\[/g,'(').replace(/\]/g,')').replace(/·|•/g,'*').replace(/⊕/g,'^').replace(/⊙/g,'~^').replace(/→/g,'->');
  const tokens = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (s.slice(i,i+3)==='<->') { tokens.push({type:'XNOR'}); i+=3; continue; }
    if (s.slice(i,i+2)==='->') { tokens.push({type:'IMP'}); i+=2; continue; }
    if (s.slice(i,i+2)==='~^') { tokens.push({type:'XNOR'}); i+=2; continue; }
    if (ch==='(') { tokens.push({type:'LP'}); i++; continue; }
    if (ch===')') { tokens.push({type:'RP'}); i++; continue; }
    if (ch==='\'') { tokens.push({type:'POSTNOT'}); i++; continue; }
    if (ch==='!'||ch==='~') { tokens.push({type:'PRENOT'}); i++; continue; }
    if (ch==='*'||ch==='&') { tokens.push({type:'AND'}); i++; continue; }
    if (ch==='+'||ch==='|') { tokens.push({type:'OR'}); i++; continue; }
    if (ch==='^') { tokens.push({type:'XOR'}); i++; continue; }
    if (ch==='=') { tokens.push({type:'XNOR'}); i++; continue; }
    if (ch==='0'||ch==='1') { tokens.push({type:'CONST',val:Number(ch)}); i++; continue; }
    if (/[A-Za-z]/.test(ch)) {
      let name = ch, j = i + 1;
      while (j < s.length && /\d/.test(s[j])) { name += s[j]; j++; }
      tokens.push({type:'VAR',name}); i = j; continue;
    }
    throw new Error(`Carácter no reconocido: "${ch}"`);
  }
  const out = [], canEnd = t => t==='VAR'||t==='CONST'||t==='RP'||t==='POSTNOT', canStart = t => t==='VAR'||t==='CONST'||t==='LP'||t==='PRENOT';
  for (let k=0;k<tokens.length;k++) { out.push(tokens[k]); if (k+1<tokens.length && canEnd(tokens[k].type) && canStart(tokens[k+1].type)) out.push({type:'AND'}); }
  return out;
}

function parseBool(input) {
  const toks = tokenizeBool(input); if (!toks.length) throw new Error('Ingresa una expresión booleana.');
  let pos = 0; const peek = () => toks[pos], eat = () => toks[pos++];
  function parseImp() { let l=parseOr(); while(peek()&&(peek().type==='IMP'||peek().type==='XNOR')){ const op=eat().type; l={op,left:l,right:parseOr()}; } return l; }
  function parseOr() { let l=parseXor(); while(peek()&&peek().type==='OR'){ eat(); l={op:'OR',left:l,right:parseXor()}; } return l; }
  function parseXor() { let l=parseAnd(); while(peek()&&peek().type==='XOR'){ eat(); l={op:'XOR',left:l,right:parseAnd()}; } return l; }
  function parseAnd() { let l=parseUnary(); while(peek()&&peek().type==='AND'){ eat(); l={op:'AND',left:l,right:parseUnary()}; } return l; }
  function parseUnary() {
    if (peek()&&peek().type==='PRENOT') { eat(); return {op:'NOT',child:parseUnary()}; }
    let n = parseAtom(); while (peek()&&peek().type==='POSTNOT') { eat(); n={op:'NOT',child:n}; } return n;
  }
  function parseAtom() {
    const t = peek(); if (!t) throw new Error('Expresión incompleta.');
    if (t.type==='VAR') { eat(); return {op:'VAR',name:t.name}; }
    if (t.type==='CONST') { eat(); return {op:'CONST',val:t.val}; }
    if (t.type==='LP') { eat(); const inner=parseImp(); if(!peek()||peek().type!=='RP') throw new Error('Falta ")"'); eat(); return inner; }
    throw new Error(`Token inesperado: ${t.type}`);
  }
  const ast = parseImp(); if (pos<toks.length) throw new Error('Sobra contenido al final.');
  const varsSet = new Set();
  (function col(n){ if(!n)return; if(n.op==='VAR') varsSet.add(n.name); col(n.child); col(n.left); col(n.right); })(ast);
  const vars = Array.from(varsSet).sort((a,b)=>{ const ma=a.match(/^([A-Za-z]+)(\d+)$/), mb=b.match(/^([A-Za-z]+)(\d+)$/); if(ma&&mb&&ma[1]===mb[1]) return Number(mb[2])-Number(ma[2]); return a.localeCompare(b); });
  return { ast, vars };
}

function evalAst(n, env) {
  switch (n.op) {
    case 'VAR': return env[n.name] ? 1 : 0;
    case 'CONST': return n.val ? 1 : 0;
    case 'NOT': return evalAst(n.child, env) ? 0 : 1;
    case 'AND': return evalAst(n.left, env) & evalAst(n.right, env);
    case 'OR': return evalAst(n.left, env) | evalAst(n.right, env);
    case 'XOR': return evalAst(n.left, env) ^ evalAst(n.right, env);
    case 'XNOR': return (evalAst(n.left, env) ^ evalAst(n.right, env)) ? 0 : 1;
    case 'IMP': return (!evalAst(n.left, env) || evalAst(n.right, env)) ? 1 : 0;
  }
}

function astToStr(n, pOp = null) {
  if (n.op === 'VAR') return n.name;
  if (n.op === 'CONST') return String(n.val);
  if (n.op === 'NOT') return (n.child.op==='VAR'||n.child.op==='CONST') ? astToStr(n.child)+"'" : `(${astToStr(n.child)})'`;
  const sym = { AND:'·', OR:' + ', XOR:' ⊕ ', XNOR:' ⊙ ', IMP:' → ' }[n.op];
  const prec = { IMP:1, XNOR:1, OR:2, XOR:3, AND:4 };
  const s = astToStr(n.left, n.op) + sym + astToStr(n.right, n.op);
  return (pOp && prec[n.op] < prec[pOp]) ? `(${s})` : s;
}

function collectSubNodes(ast) {
  const list = [], seen = new Set(), rootStr = astToStr(ast);
  (function post(n) {
    if (!n || n.op === 'VAR' || n.op === 'CONST') return;
    if (n.child) post(n.child); if (n.left) post(n.left); if (n.right) post(n.right);
    const label = astToStr(n);
    if (label !== rootStr && !seen.has(label)) { seen.add(label); list.push({ label, node: n }); }
  })(ast);
  return list;
}

function dualAst(n) {
  if (n.op==='VAR') return {op:'VAR',name:n.name};
  if (n.op==='CONST') return {op:'CONST',val:1-n.val};
  if (n.op==='NOT') return {op:'NOT',child:dualAst(n.child)};
  if (n.op==='AND') return {op:'OR',left:dualAst(n.left),right:dualAst(n.right)};
  if (n.op==='OR') return {op:'AND',left:dualAst(n.left),right:dualAst(n.right)};
  if (n.op==='XOR') return {op:'XNOR',left:dualAst(n.left),right:dualAst(n.right)};
  if (n.op==='XNOR') return {op:'XOR',left:dualAst(n.left),right:dualAst(n.right)};
  return {op:'OR',left:{op:'NOT',child:dualAst(n.left)},right:dualAst(n.right)};
}

function cloneAst(n) {
  if (!n) return null;
  if (n.op==='VAR') return {op:'VAR',name:n.name};
  if (n.op==='CONST') return {op:'CONST',val:n.val};
  if (n.op==='NOT') return {op:'NOT',child:cloneAst(n.child)};
  return {op:n.op,left:cloneAst(n.left),right:cloneAst(n.right)};
}

function deMorganSteps(ast) {
  let cur = (function ex(n){ if(n.op==='IMP') return {op:'OR',left:{op:'NOT',child:ex(n.left)},right:ex(n.right)}; if(n.op==='NOT') return {op:'NOT',child:ex(n.child)}; if(n.left) return {op:n.op,left:ex(n.left),right:ex(n.right)}; return cloneAst(n); })(ast);
  const steps = [{ expr: astToStr(cur), rule: 'Expresión inicial' }];
  for (let it = 0; it < 30; it++) {
    let chg = null;
    cur = (function s1(n) {
      if (chg) return n;
      if (n.op === 'NOT') {
        const c = n.child;
        if (c.op==='NOT') { chg='Involución: (X\')\' = X'; return c.child; }
        if (c.op==='CONST') { chg='Complemento constante'; return {op:'CONST',val:1-c.val}; }
        if (c.op==='AND') { chg='1ª Ley De Morgan: (A·B)\' = A\' + B\''; return {op:'OR',left:{op:'NOT',child:c.left},right:{op:'NOT',child:c.right}}; }
        if (c.op==='OR') { chg='2ª Ley De Morgan: (A+B)\' = A\' · B\''; return {op:'AND',left:{op:'NOT',child:c.left},right:{op:'NOT',child:c.right}}; }
        if (c.op==='XOR') { chg='Negación XOR → XNOR'; return {op:'XNOR',left:c.left,right:c.right}; }
        if (c.op==='XNOR') { chg='Negación XNOR → XOR'; return {op:'XOR',left:c.left,right:c.right}; }
        return {op:'NOT',child:s1(c)};
      }
      if (n.left) { const nl=s1(n.left); if(chg) return {op:n.op,left:nl,right:n.right}; return {op:n.op,left:nl,right:s1(n.right)}; }
      return n;
    })(cur);
    if (!chg) break;
    steps.push({ expr: astToStr(cur), rule: chg });
  }
  return { finalAst: cur, steps };
}

function impPatternStr(imp, nVars) {
  let s = '';
  for (let i = 0; i < nVars; i++) { const bp = nVars - 1 - i; s += ((imp.mask >> bp) & 1) ? '–' : (((imp.val >> bp) & 1) ? '1' : '0'); }
  return s;
}

function impToTerm(imp, vars, isPos) {
  const n = vars.length;
  if (imp.mask === (1 << n) - 1) return isPos ? '0' : '1';
  const lits = [];
  for (let i = 0; i < n; i++) {
    const bp = n - 1 - i;
    if ((imp.mask >> bp) & 1) continue;
    const bitVal = (imp.val >> bp) & 1;
    lits.push(vars[i] + ((isPos ? bitVal === 1 : bitVal === 0) ? "'" : ''));
  }
  return isPos ? (lits.length > 1 ? `(${lits.join(' + ')})` : lits[0]) : lits.join('');
}

function quineMcCluskeyDetailed(nVars, realTargets, dontCares = []) {
  const allInputs = Array.from(new Set([...realTargets, ...dontCares])).sort((a, b) => a - b);
  const dcSet = new Set(dontCares);
  const pop = x => x.toString(2).split('1').length - 1;

  if (realTargets.length === 0) return { isConst: true, constVal: 0, columns: [], primes: [], essentialPIs: [], solutions: [[]], hazards: [] };
  if (allInputs.length === (1 << nVars)) {
    const taut = { val: 0, mask: (1 << nVars) - 1, cov: new Set(allInputs), src: allInputs, used: false };
    return { isConst: true, constVal: 1, columns: [], primes: [taut], essentialPIs: [taut], solutions: [[taut]], hazards: [] };
  }

  let groups = Array.from({ length: nVars + 1 }, () => []);
  allInputs.forEach(m => groups[pop(m)].push({ val: m, mask: 0, cov: new Set([m]), src: [m], used: false, isDC: dcSet.has(m) }));
  const columns = [], rawPrimes = [];

  while (groups.some(g => g.length > 0)) {
    const colSnapshot = [];
    groups.forEach((g, w) => { if (g.length) colSnapshot.push({ weight: w, items: g.slice() }); });
    const next = Array.from({ length: nVars + 1 }, () => []), seenKey = new Set();

    for (let i = 0; i < groups.length - 1; i++) {
      for (const a of groups[i]) for (const b of groups[i + 1]) {
        if (a.mask !== b.mask) continue;
        const diff = a.val ^ b.val;
        if (diff !== 0 && (diff & (diff - 1)) === 0) {
          a.used = true; b.used = true;
          const nm = a.mask | diff, nv = a.val & ~nm, key = `${nv}:${nm}`;
          if (!seenKey.has(key)) {
            seenKey.add(key);
            const cov = new Set([...a.cov, ...b.cov]);
            next[pop(nv)].push({ val: nv, mask: nm, cov, src: Array.from(cov).sort((x, y) => x - y), used: false });
          }
        }
      }
    }
    columns.push(colSnapshot);
    groups.forEach(g => g.forEach(imp => { if (!imp.used) rawPrimes.push(imp); }));
    groups = next;
  }

  const primes = rawPrimes.filter(p => realTargets.some(m => p.cov.has(m)));
  const uncovered = new Set(realTargets), essentialPIs = [], essentialReason = new Map();
  for (const m of realTargets) {
    const cp = primes.filter(p => p.cov.has(m));
    if (cp.length === 1) {
      const ep = cp[0];
      if (!essentialPIs.includes(ep)) { essentialPIs.push(ep); essentialReason.set(ep, m); }
      ep.cov.forEach(x => uncovered.delete(x));
    }
  }

  let solutions = [];
  if (uncovered.size === 0) solutions = [essentialPIs.slice()];
  else {
    const remM = Array.from(uncovered), remP = primes.filter(p => !essentialPIs.includes(p) && remM.some(m => p.cov.has(m)));
    let bestLen = Infinity, bestLits = Infinity;
    const litC = p => nVars - pop(p.mask);
    (function search(idx, covMask, cur) {
      if (cur.length > bestLen) return;
      if (covMask === (1 << remM.length) - 1) {
        const lits = cur.reduce((s, p) => s + litC(p), 0);
        if (cur.length < bestLen || (cur.length === bestLen && lits < bestLits)) {
          bestLen = cur.length; bestLits = lits; solutions = [essentialPIs.concat(cur)];
        } else if (cur.length === bestLen && lits === bestLits && solutions.length < 4) {
          solutions.push(essentialPIs.concat(cur));
        }
        return;
      }
      if (idx >= remP.length) return;
      const p = remP[idx]; let pMask = 0; remM.forEach((m, mi) => { if (p.cov.has(m)) pMask |= (1 << mi); });
      if ((covMask | pMask) !== covMask) { cur.push(p); search(idx + 1, covMask | pMask, cur); cur.pop(); }
      search(idx + 1, covMask, cur);
    })(0, 0, []);
  }

  const chosen = solutions[0] || [], hazards = [];
  if (chosen.length > 1) {
    for (let i = 0; i < realTargets.length; i++) {
      for (let j = i + 1; j < realTargets.length; j++) {
        const a = realTargets[i], b = realTargets[j], diff = a ^ b;
        if (diff !== 0 && (diff & (diff - 1)) === 0 && !chosen.some(p => p.cov.has(a) && p.cov.has(b))) {
          const bridge = primes.find(p => p.cov.has(a) && p.cov.has(b));
          if (bridge) hazards.push({ a, b, bridge });
        }
      }
    }
  }
  return { isConst: false, columns, primes, essentialPIs, essentialReason, solutions, hazards };
}

function implicantsToSop(imps, vars) { return imps.length ? imps.map(imp => impToTerm(imp, vars, false)).join(' + ') : '0'; }
function implicantsToPos(imps, vars) { return imps.length ? imps.map(imp => impToTerm(imp, vars, true)).join(' · ') : '1'; }

/* ==================== MÓDULO 5: TABLAS DE VERDAD Y BOOLE ==================== */
let m5State = { vars: [], outputs: [], subCols: [] };
function m5Preset(expr) { setVal('m5ExprF', expr); setVal('m5ExprG', ''); calcM5(); }
function insertSym(id, sym) {
  const inp = document.getElementById(id), s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? inp.value.length;
  inp.value = inp.value.slice(0, s) + sym + inp.value.slice(e); inp.focus();
  if (id === 'm5ExprF') calcM5();
}
function calcM5(keepManual = false) {
  const errBox = document.getElementById('m5Error'), equivBox = document.getElementById('m5EquivAlert');
  const rawF = document.getElementById('m5ExprF').value, rawG = document.getElementById('m5ExprG').value.trim();
  const showSteps = document.getElementById('m5ShowSteps').checked;
  try {
    const parsedF = parseBool(rawF);
    if (parsedF.vars.length > 6) throw new Error('Usa máximo 6 variables distintas.');
    errBox.classList.add('hidden');
    const n = parsedF.vars.length, rows = 1 << n;
    if (!keepManual) {
      m5State.vars = parsedF.vars; m5State.subCols = collectSubNodes(parsedF.ast); m5State.outputs = []; m5State.subVals = [];
      for (let r = 0; r < rows; r++) {
        const env = {}; for (let i = 0; i < n; i++) env[parsedF.vars[i]] = (r >> (n - 1 - i)) & 1;
        m5State.outputs.push(evalAst(parsedF.ast, env));
        m5State.subVals.push(m5State.subCols.map(sc => evalAst(sc.node, env)));
      }
    }
    let gOutputs = null;
    if (rawG) {
      const parsedG = parseBool(rawG); gOutputs = []; const diffs = [];
      for (let r = 0; r < rows; r++) {
        const env = {}; for (let i = 0; i < n; i++) env[parsedF.vars[i]] = (r >> (n - 1 - i)) & 1;
        const gv = evalAst(parsedG.ast, env); gOutputs.push(gv);
        if (gv !== m5State.outputs[r]) diffs.push(r.toString(2).padStart(n, '0'));
      }
      equivBox.classList.remove('hidden');
      equivBox.className = diffs.length === 0 ? 'alert alert-ok' : 'alert alert-warn';
      equivBox.innerHTML = diffs.length === 0 ? `<strong>¡EQUIVALENTES!</strong> F ≡ G en las ${rows} filas.` : `<strong>NO son equivalentes.</strong> Difieren en ${diffs.length} fila(s): <span class="mono">${diffs.join(', ')}</span>`;
    } else equivBox.classList.add('hidden');

    const mins = [], maxs = [];
    m5State.outputs.forEach((v, idx) => (v === 1 ? mins : maxs).push(idx));
    document.getElementById('m5TableStats').textContent = `${rows} filas • ${mins.length} unos • ${maxs.length} ceros`;
    const qmSop = quineMcCluskeyDetailed(n, mins, []), qmPos = quineMcCluskeyDetailed(n, maxs, []);
    const minSop = qmSop.isConst ? String(qmSop.constVal) : implicantsToSop(qmSop.solutions[0] || [], m5State.vars);
    const minPos = qmPos.isConst ? String(1 - qmPos.constVal) : implicantsToPos(qmPos.solutions[0] || [], m5State.vars);
    const canSopTerms = mins.map(m => m.toString(2).padStart(n,'0').split('').map((b,i)=>m5State.vars[i]+(b==='0'?"'":'')).join('')).join(' + ') || '0';
    const canPosTerms = maxs.map(m => '(' + m.toString(2).padStart(n,'0').split('').map((b,i)=>m5State.vars[i]+(b==='1'?"'":'')).join(' + ') + ')').join(' · ') || '1';
    document.getElementById('m5SimpOut').innerHTML = `
      <div class="step-item"><strong>SOP Canónica:</strong> <span class="mono">F = Σm(${mins.join(', ') || '∅'})</span><br><span class="mono" style="font-size:12px;color:var(--muted)">${esc(canSopTerms)}</span></div>
      <div class="step-item"><strong>POS Canónica:</strong> <span class="mono">F = ΠM(${maxs.join(', ') || '∅'})</span><br><span class="mono" style="font-size:12px;color:var(--muted)">${esc(canPosTerms)}</span></div>
      <div class="step-item"><strong>SOP Mínima:</strong> <span class="mono" style="font-size:15px;color:var(--accent)">F = ${esc(minSop)}</span></div>
      <div class="step-item"><strong>POS Mínimo:</strong> <span class="mono" style="font-size:15px;color:var(--primary)">F = ${esc(minPos)}</span></div>`;
    if (!keepManual) {
      const dAst = dualAst(parsedF.ast), dm = deMorganSteps({ op: 'NOT', child: parsedF.ast }), dmSelf = deMorganSteps(parsedF.ast);
      document.getElementById('m5AlgebraOut').innerHTML = `
        <div class="step-item"><strong>Dual Fᴰ (+ ↔ ·, 0 ↔ 1):</strong><br><span class="mono">${esc(astToStr(dAst))}</span></div>
        <div class="step-item"><strong>Complemento F':</strong><br><span class="mono">${esc(astToStr(dm.finalAst))}</span></div>
        <div class="step-item"><strong>De Morgan paso a paso sobre F:</strong><br>${dmSelf.steps.map(st => `<div style="margin-top:4px;"><span class="mono">${esc(st.expr)}</span> <span style="font-size:12px;color:var(--muted)">(${esc(st.rule)})</span></div>`).join('')}</div>`;
    }
    let tHtml = '<div class="table-wrap" style="max-height:420px;overflow-y:auto;"><table><thead><tr><th>Índice</th>';
    m5State.vars.forEach(v => tHtml += `<th class="mono" style="text-align:center">${esc(v)}</th>`);
    if (showSteps && !keepManual) m5State.subCols.forEach(sc => tHtml += `<th class="mono" style="text-align:center;color:var(--primary)">${esc(sc.label)}</th>`);
    tHtml += '<th style="text-align:center;color:var(--accent)">Salida F</th><th>Término Canónico</th>';
    if (gOutputs) tHtml += '<th style="text-align:center">G</th>';
    tHtml += '</tr></thead><tbody>';
    for (let r = 0; r < rows; r++) {
      const bin = r.toString(2).padStart(n, '0'), fv = m5State.outputs[r];
      const termStr = fv === 1 ? `m<sub>${r}</sub> = ${m5State.vars.map((v,i)=>v+(bin[i]==='0'?"'":'')).join('·')}` : `M<sub>${r}</sub> = ${m5State.vars.map((v,i)=>v+(bin[i]==='1'?"'":'')).join(' + ')}`;
      tHtml += `<tr><td class="mono" style="color:var(--muted)">${r}</td>`;
      for (const b of bin) tHtml += `<td class="mono" style="text-align:center">${b}</td>`;
      if (showSteps && !keepManual) m5State.subVals[r].forEach(sv => tHtml += `<td class="mono" style="text-align:center;color:var(--muted)">${sv}</td>`);
      tHtml += `<td style="text-align:center"><button class="btn btn-sm mono" style="min-width:36px;${fv?'background:var(--accent-soft);border-color:var(--accent);color:var(--accent)':''}" onclick="toggleTruthRow(${r})">${fv}</button></td>`;
      tHtml += `<td class="mono" style="font-size:12px;">${termStr}</td>`;
      if (gOutputs) tHtml += `<td class="mono" style="text-align:center;${gOutputs[r]!==fv?'color:var(--danger);font-weight:700':''}">${gOutputs[r]}</td>`;
      tHtml += '</tr>';
    }
    document.getElementById('m5TruthOut').innerHTML = tHtml + '</tbody></table></div>';
  } catch (e) { errBox.textContent = e.message; errBox.classList.remove('hidden'); }
}
function toggleTruthRow(r) { m5State.outputs[r] = m5State.outputs[r] ? 0 : 1; calcM5(true); }
function sendToCircuit() { setVal('m6Expr', document.getElementById('m5ExprF').value); switchModule('mod6'); }
function sendToKmap() { setVal('m7InputType', 'expr'); m7ToggleInputType(); setVal('m7ExprIn', document.getElementById('m5ExprF').value); m7ApplyInput(); switchModule('mod7'); }

/* ==================== MÓDULO 6: COMPUERTAS Y CIRCUITOS SVG ==================== */
let m6Inputs = {};
function m6Load(expr, tech) { setVal('m6Expr', expr); setVal('m6Tech', tech); buildCircuit(); }
function synthesizeGates(ast, tech) {
  const nodes = [], varNodes = {}; let nextId = 1;
  const addNode = (op, ins, label = '') => { const id = 'g' + (nextId++); nodes.push({ id, op, ins, label }); return id; };
  const getVar = name => varNodes[name] || (varNodes[name] = addNode('VAR', [], name));
  const getConst = val => addNode('CONST', [], String(val));
  if (tech === 'std') {
    const c = n => n.op==='VAR'?getVar(n.name):n.op==='CONST'?getConst(n.val):n.op==='NOT'?addNode('NOT',[c(n.child)]):n.op==='IMP'?addNode('OR',[addNode('NOT',[c(n.left)]),c(n.right)]):addNode(n.op,[c(n.left),c(n.right)]);
    return { nodes, outId: c(ast) };
  }
  const G = tech === 'nand' ? 'NAND' : 'NOR', notCache = {};
  const makeNot = id => notCache[id] || (notCache[id] = addNode(G, [id, id]));
  function cu(n) {
    if (n.op === 'VAR') return getVar(n.name);
    if (n.op === 'CONST') return getConst(n.val);
    if (n.op === 'NOT') {
      const c = n.child;
      if (tech==='nand' && c.op==='AND') return addNode('NAND',[cu(c.left),cu(c.right)]);
      if (tech==='nor' && c.op==='OR') return addNode('NOR',[cu(c.left),cu(c.right)]);
      if (tech==='nor' && c.op==='XOR') { const a=cu(c.left),b=cu(c.right),g1=addNode('NOR',[a,b]); return addNode('NOR',[addNode('NOR',[a,g1]),addNode('NOR',[b,g1])]); }
      if (c.op==='NOT') return cu(c.child);
      return makeNot(cu(c));
    }
    if (n.op === 'IMP') return cu({op:'OR',left:{op:'NOT',child:n.left},right:n.right});
    if (tech==='nand' && n.op==='OR') { const gi=nd=>nd.op==='AND'?addNode('NAND',[cu(nd.left),cu(nd.right)]):(nd.op==='NOT'?cu(nd.child):makeNot(cu(nd))); return addNode('NAND',[gi(n.left),gi(n.right)]); }
    if (tech==='nor' && n.op==='AND') { const gi=nd=>nd.op==='OR'?addNode('NOR',[cu(nd.left),cu(nd.right)]):(nd.op==='NOT'?cu(nd.child):makeNot(cu(nd))); return addNode('NOR',[gi(n.left),gi(n.right)]); }
    const a=cu(n.left), b=cu(n.right);
    if (n.op==='XOR') {
      if (tech==='nand') { const g1=addNode('NAND',[a,b]); return addNode('NAND',[addNode('NAND',[a,g1]),addNode('NAND',[b,g1])]); }
      const g1=addNode('NOR',[a,b]); return makeNot(addNode('NOR',[addNode('NOR',[a,g1]),addNode('NOR',[b,g1])]));
    }
    if (n.op==='XNOR') {
      if (tech==='nor') { const g1=addNode('NOR',[a,b]); return addNode('NOR',[addNode('NOR',[a,g1]),addNode('NOR',[b,g1])]); }
      const g1=addNode('NAND',[a,b]); return makeNot(addNode('NAND',[addNode('NAND',[a,g1]),addNode('NAND',[b,g1])]));
    }
    if (tech==='nand' && n.op==='AND') return makeNot(addNode('NAND',[a,b]));
    if (tech==='nor' && n.op==='OR') return makeNot(addNode('NOR',[a,b]));
    return a;
  }
  const rawOut=cu(ast), used=new Set(), byId=Object.fromEntries(nodes.map(nd=>[nd.id,nd]));
  (function mk(id){ if(used.has(id))return; used.add(id); byId[id].ins.forEach(mk); })(rawOut);
  return { nodes: nodes.filter(nd=>used.has(nd.id)), outId: rawOut };
}
function evalGateOp(op, v) { return op==='NOT'?1-v[0]:op==='AND'?(v[0]&v[1]):op==='OR'?(v[0]|v[1]):op==='NAND'?(1-(v[0]&v[1])):op==='NOR'?(1-(v[0]|v[1])):op==='XOR'?(v[0]^v[1]):(1-(v[0]^v[1])); }
function toggleM6Input(v) { m6Inputs[v] = m6Inputs[v] ? 0 : 1; buildCircuit(); }
function drawGateShape(op, x, y, fill, stroke, textCol) {
  let shape = ''; const hb = (op==='NOT'||op==='NAND'||op==='NOR'||op==='XNOR'), bOp = op==='NAND'?'AND':op==='NOR'?'OR':op==='XNOR'?'XOR':op;
  if (bOp==='NOT') shape=`<polygon points="${x-24},${y-17} ${x+20},${y} ${x-24},${y+17}" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />`;
  else if (bOp==='AND') shape=`<path d="M ${x-26} ${y-19} L ${x} ${y-19} A 26 19 0 0 1 ${x} ${y+19} L ${x-26} ${y+19} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />`;
  else if (bOp==='OR') shape=`<path d="M ${x-26} ${y-19} Q ${x-14} ${y} ${x-26} ${y+19} Q ${x+6} ${y+19} ${x+24} ${y} Q ${x+6} ${y-19} ${x-26} ${y-19} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />`;
  else if (bOp==='XOR') shape=`<path d="M ${x-31} ${y-19} Q ${x-19} ${y} ${x-31} ${y+19}" fill="none" stroke="${stroke}" stroke-width="2.2" /><path d="M ${x-24} ${y-19} Q ${x-12} ${y} ${x-24} ${y+19} Q ${x+8} ${y+19} ${x+24} ${y} Q ${x+8} ${y-19} ${x-24} ${y-19} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />`;
  return shape + (hb?`<circle cx="${x+27}" cy="${y}" r="5" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />`:'') + `<text x="${x-(bOp==='NOT'?9:2)}" y="${y+4}" text-anchor="middle" font-size="12" font-weight="700" font-family="monospace" fill="${textCol}">${op}</text>`;
}
function buildCircuit() {
  const expr = document.getElementById('m6Expr').value, tech = document.getElementById('m6Tech').value;
  const errBox = document.getElementById('m6Error'), inBar = document.getElementById('m6InputsBar'), wrap = document.getElementById('m6SvgWrap');
  try {
    const parsed = parseBool(expr); errBox.classList.add('hidden');
    parsed.vars.forEach(v => { if (!(v in m6Inputs)) m6Inputs[v] = 0; });
    inBar.innerHTML = parsed.vars.map(v => `<button class="btn ${m6Inputs[v]?'btn-primary':''}" onclick="toggleM6Input('${esc(v)}')"><span class="mono">${esc(v)} = ${m6Inputs[v]}</span></button>`).join('');
    const { nodes, outId } = synthesizeGates(parsed.ast, tech), byId = Object.fromEntries(nodes.map(nd => [nd.id, nd]));
    const level = {}, valMap = {};
    nodes.forEach(nd => {
      if (nd.op==='VAR') { level[nd.id]=0; valMap[nd.id]=m6Inputs[nd.label]?1:0; }
      else if (nd.op==='CONST') { level[nd.id]=0; valMap[nd.id]=Number(nd.label); }
      else { level[nd.id]=Math.max(...nd.ins.map(i=>level[i]))+1; valMap[nd.id]=evalGateOp(nd.op,nd.ins.map(i=>valMap[i])); }
    });
    const maxLvl = Math.max(...Object.values(level), 1), colGroups = Array.from({ length: maxLvl + 1 }, () => []);
    nodes.forEach(nd => colGroups[level[nd.id]].push(nd));
    const colW = 148, rowH = 68, padX = 56, padY = 36, maxRows = Math.max(...colGroups.map(g => g.length), 1);
    const svgW = Math.max(560, (maxLvl + 2) * colW + padX), svgH = Math.max(220, maxRows * rowH + padY * 2), pos = {};
    colGroups.forEach((grp, lx) => { const sy = (svgH - grp.length * rowH) / 2 + rowH / 2; grp.forEach((nd, idx) => pos[nd.id] = { x: padX + lx * colW, y: sy + idx * rowH }); });
    const isLight = document.documentElement.classList.contains('light');
    const cHigh = '#10b981', cLow = isLight ? '#94a3b8' : '#475569', cCard = isLight ? '#f8fafc' : '#1a2542', cText = isLight ? '#0f172a' : '#eef2ff', cStroke = isLight ? '#334155' : '#64748b';
    let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="display:block;min-width:${svgW}px;">`;
    nodes.forEach(nd => { const p2 = pos[nd.id]; nd.ins.forEach((inId, idx) => { const p1=pos[inId], yOff=nd.ins.length===1?0:(idx===0?-10:10), x1=p1.x+(byId[inId].op==='VAR'||byId[inId].op==='CONST'?28:34), y1=p1.y, x2=p2.x-26, y2=p2.y+yOff, mx=(x1+x2)/2, h=valMap[inId]===1; svg+=`<path d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="${h?cHigh:cLow}" stroke-width="${h?2.8:2}" />`; }); });
    const outPos = pos[outId], outHigh = valMap[outId] === 1, fx = outPos.x + 84;
    svg += `<line x1="${outPos.x+34}" y1="${outPos.y}" x2="${fx}" y2="${outPos.y}" stroke="${outHigh?cHigh:cLow}" stroke-width="3" /><circle cx="${fx+14}" cy="${outPos.y}" r="16" fill="${outHigh?'rgba(16,185,129,0.22)':cCard}" stroke="${outHigh?cHigh:cStroke}" stroke-width="2.5" /><text x="${fx+14}" y="${outPos.y+5}" text-anchor="middle" font-size="14" font-weight="700" font-family="monospace" fill="${outHigh?cHigh:cText}">F=${valMap[outId]}</text>`;
    nodes.forEach(nd => {
      const { x, y } = pos[nd.id], v = valMap[nd.id], st = v ? cHigh : cStroke;
      if (nd.op==='VAR'||nd.op==='CONST') svg += `<rect x="${x-28}" y="${y-16}" width="56" height="32" rx="8" fill="${v?'rgba(16,185,129,0.18)':cCard}" stroke="${st}" stroke-width="2" /><text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" font-weight="700" font-family="monospace" fill="${cText}">${esc(nd.label)}=${v}</text>`;
      else svg += drawGateShape(nd.op, x, y, cCard, st, cText);
    });
    wrap.innerHTML = svg + '</svg>';
    document.getElementById('m6Stats').textContent = `Total compuertas: ${nodes.filter(nd => nd.op !== 'VAR' && nd.op !== 'CONST').length} (${tech.toUpperCase()})`;
  } catch (e) { errBox.textContent = e.message; errBox.classList.remove('hidden'); }
}
const GATE_INFO = {
  AND:{eq:'F = A · B',rule:'Salida 1 solo si todas son 1.',use:'Enable y máscaras.'},
  OR:{eq:'F = A + B',rule:'Salida 1 si al menos una es 1.',use:'Banderas IRQ.'},
  NOT:{eq:'F = A\'',rule:'Invierte la entrada.',use:'Literales complementados.'},
  NAND:{eq:'F = (A · B)\'',rule:'Salida 0 solo si todas son 1.',use:'Universal CMOS.'},
  NOR:{eq:'F = (A + B)\'',rule:'Salida 1 solo si todas son 0.',use:'Zero Flag y Latches.'},
  XOR:{eq:'F = A ⊕ B',rule:'Salida 1 si son distintas.',use:'Sumadores, Gray y paridad.'},
  XNOR:{eq:'F = (A ⊕ B)\'',rule:'Salida 1 si son iguales.',use:'Comparadores e IA XNOR-Net.'}
};
let curGate = 'AND', gateA = 0, gateB = 1;
function selectGate(g) { curGate = g; renderGateDemo(); }
function toggleGateIn(w) { if (w==='A') gateA=1-gateA; else gateB=1-gateB; renderGateDemo(); }
function renderGateDemo() {
  const box = document.getElementById('m6GateDemo'), info = GATE_INFO[curGate], isU = curGate === 'NOT', res = evalGateOp(curGate, isU ? [gateA] : [gateA, gateB]);
  const isLight = document.documentElement.classList.contains('light'), cHigh='#10b981', cLow=isLight?'#94a3b8':'#475569', cCard=isLight?'#f8fafc':'#1a2542', cText=isLight?'#0f172a':'#eef2ff';
  let svg = `<svg width="280" height="120" viewBox="0 0 280 120"><line x1="20" y1="${isU?60:44}" x2="108" y2="${isU?60:44}" stroke="${gateA?cHigh:cLow}" stroke-width="3"/><text x="12" y="${isU?64:48}" font-size="13" font-family="monospace" font-weight="700" fill="${cText}">A=${gateA}</text>`;
  if (!isU) svg += `<line x1="20" y1="76" x2="108" y2="76" stroke="${gateB?cHigh:cLow}" stroke-width="3"/><text x="12" y="80" font-size="13" font-family="monospace" font-weight="700" fill="${cText}">B=${gateB}</text>`;
  svg += `<line x1="162" y1="60" x2="225" y2="60" stroke="${res?cHigh:cLow}" stroke-width="3"/>${drawGateShape(curGate,134,60,cCard,res?cHigh:cLow,cText)}<circle cx="240" cy="60" r="16" fill="${res?'rgba(16,185,129,0.2)':cCard}" stroke="${res?cHigh:cLow}" stroke-width="2.5"/><text x="240" y="65" text-anchor="middle" font-size="14" font-family="monospace" font-weight="700" fill="${res?cHigh:cText}">F=${res}</text></svg>`;
  const combos = isU ? [[0],[1]] : [[0,0],[0,1],[1,0],[1,1]];
  box.innerHTML = `<div class="grid-2"><div><div class="pill-row" style="margin-bottom:10px;"><button class="btn ${gateA?'btn-primary':''}" onclick="toggleGateIn('A')">A = ${gateA}</button>${isU?'':`<button class="btn ${gateB?'btn-primary':''}" onclick="toggleGateIn('B')">B = ${gateB}</button>`}</div>${svg}<div class="step-item" style="margin-top:8px;"><strong>${info.eq}</strong> — ${info.rule} (${info.use})</div></div><div class="table-wrap"><table><thead><tr><th>A</th>${isU?'':'<th>B</th>'}<th>F</th></tr></thead><tbody>${combos.map(c=>`<tr><td class="mono">${c[0]}</td>${isU?'':`<td class="mono">${c[1]}</td>`}<td class="mono">${evalGateOp(curGate,c)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function renderAssocDemo() {
  let rows = '';
  for (let i=0;i<8;i++) {
    const A=(i>>2)&1, B=(i>>1)&1, C=i&1, casc=!((!(A||B))||C)?1:0, nor3=!(A||B||C)?1:0;
    rows += `<tr style="${casc!==nor3?'background:var(--danger-soft);':''}"><td class="mono">${A}</td><td class="mono">${B}</td><td class="mono">${C}</td><td class="mono">${casc}</td><td class="mono">${nor3}</td><td>${casc!==nor3?'<span class="tag tag-red">Difieren ≠</span>':'<span class="tag tag-green">Igual</span>'}</td></tr>`;
  }
  document.getElementById('m6AssocDemo').innerHTML = `<div class="table-wrap"><table><thead><tr><th>A</th><th>B</th><th>C</th><th>((A+B)'+C)'</th><th>(A+B+C)'</th><th>Comparación</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ==================== MÓDULO 7: KARNAUGH Y QUINE-MCCLUSKEY ==================== */
const LOOP_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#a855f7', '#06b6d4', '#84cc16', '#f97316'];
const GRAY2 = ['00', '01', '11', '10'];
let m7Cells = new Array(16).fill(0), m7HighlightIdx = -1;

function m7PresetSop(nVars, onesStr, dcStr) {
  setVal('m7VarsCount', nVars); setVal('m7VarNames', ['A','B','C','D','E'].slice(0, nVars).join(','));
  setVal('m7InputType', 'sop'); m7ToggleInputType(); setVal('m7MainList', onesStr); setVal('m7DcList', dcStr); m7ApplyInput();
}
function m7PresetExpr(expr) { setVal('m7InputType', 'expr'); m7ToggleInputType(); setVal('m7ExprIn', expr); m7ApplyInput(); }
function m7RebuildDefaults() {
  const n = parseInt(document.getElementById('m7VarsCount').value) || 4;
  setVal('m7VarNames', ['A','B','C','D','E'].slice(0, n).join(','));
  m7Cells = new Array(1 << n).fill(0); m7HighlightIdx = -1; m7SyncListsFromCells(); m7Solve();
}
function m7ToggleInputType() {
  const t = document.getElementById('m7InputType').value;
  document.getElementById('m7RowMinterms').classList.toggle('hidden', t === 'expr');
  document.getElementById('m7RowExpr').classList.toggle('hidden', t !== 'expr');
  document.getElementById('m7MainListLabel').textContent = t === 'pos' ? 'Maxitérminos ΠM (F=0)' : 'Minitérminos Σm (F=1)';
}
function m7GetVarNames() {
  const n = parseInt(document.getElementById('m7VarsCount').value) || 4;
  const raw = document.getElementById('m7VarNames').value.split(',').map(s => s.trim()).filter(Boolean);
  const def = ['A','B','C','D','E'], out = [];
  for (let i = 0; i < n; i++) out.push(raw[i] || def[i]);
  return out;
}
function m7ParseIdxList(str, maxIdx) {
  if (!str.trim()) return [];
  return str.split(/[\s,;]+/).filter(Boolean).map(tok => { const v = parseInt(tok, 10); if (isNaN(v) || v < 0 || v > maxIdx) throw new Error(`Índice "${tok}" fuera de rango [0, ${maxIdx}].`); return v; });
}
function m7ApplyInput() {
  const errBox = document.getElementById('m7Error'), type = document.getElementById('m7InputType').value;
  try {
    errBox.classList.add('hidden');
    if (type === 'expr') {
      const parsed = parseBool(document.getElementById('m7ExprIn').value), n = parsed.vars.length;
      if (n < 2 || n > 5) throw new Error('El Mapa K soporta expresiones de 2 a 5 variables.');
      setVal('m7VarsCount', n); setVal('m7VarNames', parsed.vars.join(','));
      m7Cells = new Array(1 << n).fill(0);
      for (let r = 0; r < (1 << n); r++) { const env = {}; for (let i = 0; i < n; i++) env[parsed.vars[i]] = (r >> (n - 1 - i)) & 1; m7Cells[r] = evalAst(parsed.ast, env); }
    } else {
      const n = parseInt(document.getElementById('m7VarsCount').value) || 4, total = 1 << n;
      const mainList = m7ParseIdxList(document.getElementById('m7MainList').value, total - 1);
      const dcList = m7ParseIdxList(document.getElementById('m7DcList').value, total - 1);
      m7Cells = new Array(total).fill(type === 'pos' ? 1 : 0);
      mainList.forEach(idx => m7Cells[idx] = (type === 'pos' ? 0 : 1));
      dcList.forEach(idx => m7Cells[idx] = 'X');
    }
    m7HighlightIdx = -1; m7Solve();
  } catch (e) { errBox.textContent = e.message; errBox.classList.remove('hidden'); }
}
function m7ClearAll(val) { const n = parseInt(document.getElementById('m7VarsCount').value) || 4; m7Cells = new Array(1 << n).fill(val); m7HighlightIdx = -1; m7SyncListsFromCells(); m7Solve(); }
function m7CycleCell(idx) { const cur = m7Cells[idx]; m7Cells[idx] = cur === 0 ? 1 : (cur === 1 ? 'X' : 0); m7HighlightIdx = -1; m7SyncListsFromCells(); m7Solve(); }
function m7SyncListsFromCells() {
  const type = document.getElementById('m7InputType').value; if (type === 'expr') return;
  const mains = [], dcs = [];
  m7Cells.forEach((v, idx) => { if (v === 'X') dcs.push(idx); else if ((type === 'pos' && v === 0) || (type === 'sop' && v === 1)) mains.push(idx); });
  setVal('m7MainList', mains.join(',')); setVal('m7DcList', dcs.join(','));
}
function m7SetHighlight(idx) { m7HighlightIdx = (m7HighlightIdx === idx) ? -1 : idx; m7Solve(); }
function explainImplicant(imp, vars, isPos) {
  const n = vars.length, fixed = [], eliminated = [];
  for (let i = 0; i < n; i++) { const bp = n - 1 - i; if ((imp.mask >> bp) & 1) eliminated.push(vars[i]); else fixed.push({ name: vars[i], val: (imp.val >> bp) & 1 }); }
  return { term: impToTerm(imp, vars, isPos), fixedTxt: fixed.map(f => `${f.name}=${f.val}`).join(', ') || 'ninguna', elimTxt: eliminated.length ? eliminated.join(', ') : 'ninguna (1 celda)', size: imp.src ? imp.src.length : (1 << eliminated.length) };
}
function findContiguousRanges(indices, maxLen) {
  if (indices.length === maxLen) return [{ start: 0, end: maxLen - 1, wrapLeft: false, wrapRight: false }];
  if (indices.length === 1) return [{ start: indices[0], end: indices[0], wrapLeft: false, wrapRight: false }];
  if (indices.length === 2 && indices[0] === 0 && indices[1] === maxLen - 1) return [{ start: 0, end: 0, wrapLeft: true, wrapRight: false }, { start: maxLen - 1, end: maxLen - 1, wrapLeft: false, wrapRight: true }];
  return [{ start: indices[0], end: indices[indices.length - 1], wrapLeft: false, wrapRight: false }];
}
function render2DKmapGrid(nSub, subVars, layerOffset, layerTitle, activeImps, nTotalVars) {
  const rowBits = (nSub === 4) ? GRAY2 : ['0', '1'], colBits = (nSub === 2) ? ['0', '1'] : GRAY2;
  const rowLabel = (nSub === 4) ? subVars[0] + subVars[1] : subVars[0], colLabel = (nSub === 2) ? subVars[1] : (nSub === 3 ? subVars[1] + subVars[2] : subVars[2] + subVars[3]);
  const R = rowBits.length, C = colBits.length, cellW = 74, cellH = 58, headW = 68, headH = 38;
  const totalW = headW + C * cellW + 16, totalH = headH + R * cellH + 16;
  let html = `<div style="margin-bottom:10px;">`;
  if (layerTitle) html += `<div style="font-size:13px;font-weight:700;margin-bottom:6px;color:var(--primary)">${layerTitle}</div>`;
  html += `<div style="position:relative;width:${totalW}px;height:${totalH}px;">`;
  html += `<div class="mono" style="position:absolute;left:0;top:0;width:${headW}px;height:${headH}px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;background:var(--card-2);border:1px solid var(--border);border-radius:8px 0 0 0;">${esc(rowLabel)} \\ ${esc(colLabel)}</div>`;
  colBits.forEach((cb, c) => html += `<div class="mono" style="position:absolute;left:${headW + c * cellW}px;top:0;width:${cellW}px;height:${headH}px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;background:var(--card-2);border:1px solid var(--border);${c===C-1?'border-radius:0 8px 0 0;':''}">${cb}</div>`);
  rowBits.forEach((rb, r) => {
    html += `<div class="mono" style="position:absolute;left:0;top:${headH + r * cellH}px;width:${headW}px;height:${cellH}px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;background:var(--card-2);border:1px solid var(--border);${r===R-1?'border-radius:0 0 0 8px;':''}">${rb}</div>`;
    colBits.forEach((cb, c) => {
      const mIdx = layerOffset + parseInt(rb + cb, 2), val = m7Cells[mIdx];
      const bg = val === 1 ? 'var(--accent-soft)' : (val === 'X' ? 'var(--warn-soft)' : 'var(--card)'), col = val === 1 ? 'var(--accent)' : (val === 'X' ? 'var(--warn)' : 'var(--muted)');
      html += `<button onclick="m7CycleCell(${mIdx})" style="position:absolute;left:${headW + c * cellW}px;top:${headH + r * cellH}px;width:${cellW}px;height:${cellH}px;background:${bg};border:1px solid var(--border);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px;color:var(--fg);"><span class="mono" style="font-size:18px;font-weight:800;color:${col};line-height:1.1;">${val}</span><span class="mono" style="font-size:12px;color:var(--muted);">m<sub>${mIdx}</sub></span></button>`;
    });
  });
  let svg = `<svg width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" style="position:absolute;left:0;top:0;pointer-events:none;">`;
  activeImps.forEach((imp, gIdx) => {
    if (m7HighlightIdx !== -1 && m7HighlightIdx !== gIdx) return;
    if (nTotalVars === 5 && !((imp.mask >> 4) & 1) && ((imp.val >> 4) & 1) !== (layerOffset === 16 ? 1 : 0)) return;
    const rowSet = new Set(), colSet = new Set();
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (((layerOffset + parseInt(rowBits[r] + colBits[c], 2)) & ~imp.mask) === imp.val) { rowSet.add(r); colSet.add(c); } }
    if (!rowSet.size || !colSet.size) return;
    const rRanges = findContiguousRanges(Array.from(rowSet).sort((a,b)=>a-b), R), cRanges = findContiguousRanges(Array.from(colSet).sort((a,b)=>a-b), C);
    const color = LOOP_COLORS[gIdx % LOOP_COLORS.length], inset = 5 + (gIdx % 4) * 3.5;
    rRanges.forEach(rr => cRanges.forEach(cr => {
      const x1 = headW + cr.start * cellW + (cr.wrapLeft ? 0 : inset), x2 = headW + (cr.end + 1) * cellW - (cr.wrapRight ? 0 : inset);
      const y1 = headH + rr.start * cellH + (rr.wrapLeft ? 0 : inset), y2 = headH + (rr.end + 1) * cellH - (rr.wrapRight ? 0 : inset);
      svg += `<rect x="${x1}" y="${y1}" width="${Math.max(12,x2-x1)}" height="${Math.max(12,y2-y1)}" rx="12" fill="${color}1c" stroke="${color}" stroke-width="2.6" ${(cr.wrapLeft||cr.wrapRight||rr.wrapLeft||rr.wrapRight)?'stroke-dasharray="6,3"':''} />`;
    }));
  });
  return html + svg + '</svg></div></div>';
}
function m7Solve() {
  const n = parseInt(document.getElementById('m7VarsCount').value) || 4, vars = m7GetVarNames(), goal = document.getElementById('m7Goal').value, isPos = (goal === 'pos');
  const ones = [], zeros = [], dcs = [];
  m7Cells.forEach((v, i) => { if (v === 1) ones.push(i); else if (v === 0) zeros.push(i); else dcs.push(i); });
  const targets = isPos ? zeros : ones, qm = quineMcCluskeyDetailed(n, targets, dcs), chosen = qm.solutions[0] || [];
  let dcSavingsHtml = '';
  if (dcs.length > 0 && !qm.isConst) {
    const qmNo = quineMcCluskeyDetailed(n, targets, []), cNo = qmNo.solutions[0] || [];
    const lw = chosen.reduce((s, p) => s + (n - p.mask.toString(2).split('1').length + 1), 0), ln = cNo.reduce((s, p) => s + (n - p.mask.toString(2).split('1').length + 1), 0);
    dcSavingsHtml = `<div class="alert alert-info"><strong>Ahorro con Don't Care (X):</strong> Sin <code>X</code> sería <span class="mono">${esc(isPos?implicantsToPos(cNo,vars):implicantsToSop(cNo,vars))}</span> (${ln} lits) vs. <strong>${lw} lits</strong> con <code>X</code>.</div>`;
  }
  const board = document.getElementById('m7KmapBoard');
  if (n === 5) {
    const subV = vars.slice(1);
    board.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:18px;">${render2DKmapGrid(4, subV, 0, `Capa ${vars[0]} = 0 (m₀–m₁₅)`, chosen, 5)}${render2DKmapGrid(4, subV, 16, `Capa ${vars[0]} = 1 (m₁₆–m₃₁)`, chosen, 5)}</div>`;
  } else board.innerHTML = render2DKmapGrid(n, vars, 0, '', chosen, n);

  document.getElementById('m7GoalBadge').textContent = isPos ? 'POS (Agrupando 0s)' : 'SOP (Agrupando 1s)';
  const solOut = document.getElementById('m7SolutionOut');
  if (qm.isConst) {
    solOut.innerHTML = `<div class="alert alert-ok"><strong class="mono" style="font-size:17px;">F = ${isPos?1-qm.constVal:qm.constVal}</strong> (constante).</div>`;
  } else {
    const finalExpr = isPos ? implicantsToPos(chosen, vars) : implicantsToSop(chosen, vars);
    const altHtml = qm.solutions.length > 1 ? `<div class="alert alert-info"><strong>Múltiples soluciones mínimas (${qm.solutions.length}):</strong><br>` + qm.solutions.map((s,i)=>`<span class="mono">Solución ${i+1}: F = ${esc(isPos?implicantsToPos(s,vars):implicantsToSop(s,vars))}</span>`).join('<br>') + '</div>' : '';
    const cardsHtml = chosen.map((imp, idx) => {
      const color = LOOP_COLORS[idx % LOOP_COLORS.length], info = explainImplicant(imp, vars, isPos), isEss = qm.essentialPIs.includes(imp), essM = qm.essentialReason.get(imp);
      const cellTags = (imp.src || []).map(m => `${isPos && m7Cells[m] !== 'X' ? 'M' : 'm'}<sub>${m}</sub>${m7Cells[m]==='X'?'(X)':''}`).join(', ');
      return `<div class="group-card ${m7HighlightIdx===idx?'active-group':''}" onclick="m7SetHighlight(${idx})" style="border-left:5px solid ${color};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><strong class="mono" style="font-size:15px;color:${color}">Grupo ${idx+1}: ${esc(info.term)}</strong>${isEss?`<span class="tag tag-green">EPI Esencial (${isPos?'M':'m'}${essM})</span>`:`<span class="tag tag-purple">Implicante Primo</span>`}</div>
        <div style="font-size:12px;margin-top:4px;"><strong>Celdas (${info.size}):</strong> <span class="mono">{${cellTags}}</span><br><strong>Fijas:</strong> <span class="mono">${esc(info.fixedTxt)}</span> • <strong>Eliminadas:</strong> <span class="mono">${esc(info.elimTxt)}</span></div></div>`;
    }).join('');
    solOut.innerHTML = `<div class="alert alert-ok"><div style="font-size:12px;color:var(--muted);font-weight:600;">Ecuación Mínima ${isPos?'POS':'SOP'}:</div><strong class="mono" style="font-size:18px;">F = ${esc(finalExpr)}</strong></div>${altHtml}${dcSavingsHtml}${cardsHtml}<button class="btn btn-sm btn-primary" onclick="m7SendToCircuit('${esc(finalExpr)}','${isPos?'nor':'nand'}')">Implementar en ${isPos?'NOR':'NAND'} (M6) →</button>`;
  }
  let hazHtml = '';
  if (!isPos && qm.hazards && qm.hazards.length > 0) hazHtml = `<div class="alert alert-warn" style="margin-top:10px;"><strong>⚠ Riesgo Estático (Static-1 Hazard):</strong><br>` + qm.hazards.map(h=>`Adyacencia sin puente <span class="mono">m<sub>${h.a}</sub>↔m<sub>${h.b}</sub></span> → Agrega <strong class="mono">+ ${esc(implicantsToSop([h.bridge],vars))}</strong>.`).join('<br>') + `</div>`;
  else if (!isPos && chosen.length > 1) hazHtml = `<div class="alert alert-ok" style="margin-top:10px;"><strong>Libre de Riesgo Estático-1.</strong></div>`;
  document.getElementById('m7ExtraAnalysis').innerHTML = `<div class="card-title"><span>Resumen Canónico</span></div><div class="grid-2"><div class="stat-box"><div class="stat-label">Minitérminos (SOP)</div><div class="stat-value" style="font-size:14px;">Σm(${ones.join(', ')||'∅'})${dcs.length?` + d(${dcs.join(', ')})`:''}</div></div><div class="stat-box"><div class="stat-label">Maxitérminos (POS)</div><div class="stat-value" style="font-size:14px;">ΠM(${zeros.join(', ')||'∅'})${dcs.length?` · D(${dcs.join(', ')})`:''}</div></div></div>${hazHtml}`;
  renderQmTabular(n, vars, targets, dcs, qm, isPos);
}
function m7SendToCircuit(expr, tech) { setVal('m6Expr', expr); setVal('m6Tech', tech); switchModule('mod6'); }
function renderQmTabular(n, vars, targets, dcs, qm, isPos) {
  const out = document.getElementById('m7QmOut');
  if (qm.isConst) { out.innerHTML = `<div class="alert alert-info">Función constante.</div>`; return; }
  let colsHtml = '<div style="display:flex;gap:14px;overflow-x:auto;padding-bottom:8px;">';
  qm.columns.forEach((col, cIdx) => {
    colsHtml += `<div style="min-width:240px;flex:1;"><div class="tag tag-blue" style="margin-bottom:6px;">${cIdx===0?'Paso 1: Peso':'Paso 2.'+cIdx}</div><div class="table-wrap"><table><thead><tr><th>Peso</th><th>Celdas</th><th>Binario</th><th>Estado</th></tr></thead><tbody>`;
    col.forEach(grp => grp.items.forEach(it => {
      const badge = it.used ? '<span class="tag tag-green">✓ Comb.</span>' : (targets.some(m=>it.cov.has(m))?'<span class="tag tag-amber">★ PI</span>':'<span class="tag tag-purple">Solo X</span>');
      colsHtml += `<tr><td class="mono">${grp.weight}</td><td class="mono">${it.src.join(',')+(it.isDC?' (X)':'')}</td><td class="mono"><strong>${impPatternStr(it,n)}</strong></td><td>${badge}</td></tr>`;
    }));
    colsHtml += '</tbody></table></div></div>';
  });
  colsHtml += '</div>';
  let covHtml = `<div style="margin-top:14px;"><div class="tag tag-green" style="margin-bottom:8px;">Paso 3: Tabla de Cobertura (excluyendo X)</div><div class="table-wrap"><table><thead><tr><th>PI</th><th>Término</th>` + targets.map(m=>`<th class="mono" style="text-align:center">${isPos?'M':'m'}${m}</th>`).join('') + '<th>Tipo</th></tr></thead><tbody>';
  qm.primes.forEach(p => {
    const isEss = qm.essentialPIs.includes(p);
    covHtml += `<tr style="${isEss?'background:var(--accent-soft);':''}"><td class="mono">${impPatternStr(p,n)} (${p.src.join(',')})</td><td class="mono"><strong>${esc(impToTerm(p,vars,isPos))}</strong></td>` + targets.map(m=>`<td class="mono" style="text-align:center;font-weight:700;">${p.cov.has(m)?'✕':''}</td>`).join('') + `<td>${isEss?'<span class="tag tag-green">EPI</span>':'<span class="tag tag-blue">PI</span>'}</td></tr>`;
  });
  covHtml += '</tbody></table></div></div>';
  out.innerHTML = colsHtml + covHtml;
}
