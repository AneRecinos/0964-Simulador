/* Día 10: Flip-Flops, cronogramas y análisis temporal */
function m11Init() { m11Solve(); m11Timing(); }

function m11Preset(which) {
  if (which === 'jk') {
    setVal('m11Type', 'JK'); setVal('m11Edge', 'fall'); setVal('m11Initial', '0');
    setVal('m11Inputs', '00 10 11 00 01'); setVal('m11Async', '');
    setVal('m11Problem', 'FF JK 74LS76 de flanco de bajada, Q inicial=0; analiza la secuencia');
    m11Solve();
  } else if (which === 'd') {
    setVal('m11Type', 'D'); setVal('m11Edge', 'rise'); setVal('m11Initial', '0');
    setVal('m11Inputs', '1 0 1 1 0'); setVal('m11Async', '2:PRE=0; 4:CLR=0');
    setVal('m11Problem', "FF D de flanco de subida con PRE'/CLR' asíncronos; traza Q");
    m11Solve();
  } else if (which === 't') {
    setVal('m11Type', 'T'); setVal('m11Edge', 'rise'); setVal('m11Initial', '0');
    setVal('m11Inputs', '1 1 1 1 1 1 1 1'); setVal('m11Async', '');
    setVal('m11Problem', 'FF T con T=1 en todos los flancos: divisor de frecuencia');
    m11Solve();
  } else {
    setVal('m11Tcq', '4'); setVal('m11Tsu', '2'); setVal('m11Th', '1'); setVal('m11Gates', '3 × 3');
    m11Timing();
  }
}

function m11Solve() {
  const out = document.getElementById('m11Output');
  if (!out) return;
  try {
    const type = document.getElementById('m11Type').value;
    const edge = document.getElementById('m11Edge').value;
    const tokens = document.getElementById('m11Inputs').value.match(/[01]{1,2}/g) || [];
    if (!tokens.length) throw new Error('Escribe al menos una entrada binaria.');
    if (type === 'JK' && tokens.some(x => x.length !== 2)) throw new Error('Para JK, cada muestra debe ser un par JK, por ejemplo: 00 10 11.');
    if (type !== 'JK' && tokens.some(x => x.length !== 1)) throw new Error(`Para FF-${type}, escribe un bit por flanco.`);
    const initial = Number(document.getElementById('m11Initial').value);
    let q = initial, pre = 1, clr = 1;
    const events = {};
    const asyncRaw = document.getElementById('m11Async').value;
    for (const match of asyncRaw.matchAll(/(\d+)\s*:\s*(PRE'?|CLR'?)\s*=\s*([01])/gi)) {
      const n = Number(match[1]);
      const pin = match[2].toUpperCase().startsWith('PRE') ? 'pre' : 'clr';
      (events[n] ||= []).push({ pin, value: Number(match[3]) });
    }
    const rows = [], traces = { clk: [], q: [q], a: [], b: [], pre: [pre], clr: [clr] };
    tokens.forEach((token, i) => {
      let note = '', before = q;
      for (const event of (events[i + 1] || [])) { if (event.pin === 'pre') pre = event.value; else clr = event.value; }
      if (pre === 0 && clr === 0) { q = '?'; note = "PRE'=CLR'=0: condición prohibida; salida indeterminada."; }
      else if (pre === 0) { q = 1; note = "PRE'=0 actúa inmediatamente: Q←1, sin esperar al reloj."; }
      else if (clr === 0) { q = 0; note = "CLR'=0 actúa inmediatamente: Q←0, sin esperar al reloj."; }
      else if (type === 'D') { q = Number(token); note = `En el flanco ${edge === 'rise' ? '↑' : '↓'}, Q⁺=D=${token}.`; }
      else if (type === 'T') { q = token === '1' ? (q === '?' ? '?' : 1 - q) : q; note = token === '1' ? `T=1 conmuta el estado: Q⁺=Q'=${q}.` : `T=0 conserva el estado: Q⁺=Q=${q}.`; }
      else {
        const [j, k] = token.split('').map(Number);
        const previous = q;
        if (j === 0 && k === 0) note = 'JK=00: memoria (Hold).';
        if (j === 0 && k === 1) { q = 0; note = 'JK=01: Reset, Q⁺=0.'; }
        if (j === 1 && k === 0) { q = 1; note = 'JK=10: Set, Q⁺=1.'; }
        if (j === 1 && k === 1) { q = previous === '?' ? '?' : 1 - previous; note = `JK=11: Toggle, Q⁺=Q'=${q}.`; }
      }
      rows.push(`<tr><td>${i + 1}</td><td class="mono">${token}</td><td>${before} → <strong>${q}</strong></td><td>${esc(note)}</td></tr>`);
      traces.a.push(Number(token[0])); traces.b.push(type === 'JK' ? Number(token[1]) : null); traces.q.push(q); traces.pre.push(pre); traces.clr.push(clr);
    });
    const h = tokens.length, edgeLabel = edge === 'rise' ? '↑' : '↓';
    const path = (values, y0, color, label) => {
      if (!values || values.every(x => x === null)) return '';
      const ys = values.map(v => v === '?' || v === null ? null : y0 + (v ? 0 : 22));
      let d = '';
      ys.forEach((y, i) => { const x = 100 + i * 72; if (y === null) return; if (i === 0 || ys[i - 1] === null) d += `M${x} ${y}`; else d += ` L${x} ${ys[i - 1]} L${x} ${y}`; d += ` L${x + 72} ${y}`; });
      return `<text x="4" y="${y0 + 13}" fill="${color}" font-size="12">${label}</text><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5"/>`;
    };
    let svg = `<svg viewBox="0 0 ${190 + h * 72} 225" style="min-width:${190 + h * 72}px;width:100%;height:225px"><text x="4" y="24" fill="var(--text)" font-size="12">CLK</text><path d="M90 25 ${Array.from({length:h},(_,i)=>`L${100+i*72} 25 L${100+i*72} 5 L${136+i*72} 5 L${136+i*72} 25`).join(' ')}" fill="none" stroke="#94a3b8" stroke-width="2"/>`;
    svg += path(traces.a, 45, '#38bdf8', type === 'JK' ? 'J' : type);
    if (type === 'JK') svg += path(traces.b, 78, '#fbbf24', 'K');
    svg += path(traces.q, 112, '#34d399', 'Q');
    if (asyncRaw.trim()) { svg += path(traces.pre, 150, '#c084fc', "PRE'"); svg += path(traces.clr, 183, '#fb7185', "CLR'"); }
    for (let i=0;i<h;i++) svg += `<text x="${121+i*72}" y="146" fill="var(--muted)" font-size="10">${edgeLabel}${i+1}</text>`;
    out.innerHTML = `<div class="stat-box">${esc(document.getElementById('m11Problem').value || `FF-${type}`)} · FF-${type}, flanco ${edgeLabel}, Q₀=${initial}.</div><div style="overflow-x:auto;margin:12px 0">${svg}</div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Flanco</th><th>${type === 'JK' ? 'JK' : type}</th><th>Q antes → después</th><th>Explicación del paso</th></tr></thead><tbody>${rows.join('')}</tbody></table></div><div class="step-item"><strong>Regla aplicada:</strong> FF-D: Q⁺=D; FF-JK: 00 mantiene, 01 borra, 10 fija en 1 y 11 conmuta; FF-T: 0 mantiene y 1 conmuta. PRE'/CLR' activos en bajo tienen prioridad asíncrona sobre el reloj.</div><div class="step-item"><strong>Divisor con FF-T:</strong> cada etapa con T=1 divide la frecuencia entre 2. Tres etapas en cascada producen f<sub>salida</sub>=f<sub>CLK</sub>/2³; por ejemplo, 80 MHz → 10 MHz.</div>`;
  } catch (error) { out.innerHTML = `<div class="alert alert-danger">${esc(error.message)}</div>`; }
}

function m11Timing() {
  const out = document.getElementById('m11TimingOut'); if (!out) return;
  const tcq = Number(document.getElementById('m11Tcq').value), tsu = Number(document.getElementById('m11Tsu').value), th = Number(document.getElementById('m11Th').value);
  const nums = document.getElementById('m11Gates').value.match(/\d+(?:\.\d+)?/g) || [];
  const n = Number(nums[0]), delay = Number(nums[1]);
  if (![tcq,tsu,th,n,delay].every(Number.isFinite) || [tcq,tsu,th,n,delay].some(x=>x<0)) { out.innerHTML='<div class="alert alert-danger">Ingresa valores numéricos no negativos; en puertas escribe, por ejemplo, 3 × 3.</div>'; return; }
  const comb = n * delay, period = tcq + comb + tsu, fmax = period === 0 ? Infinity : 1000 / period;
  const holdSlack = tcq + comb - th;
  out.innerHTML = `<div class="step-item"><strong>Paso 1.</strong> Retardo combinacional = ${n} × ${delay} ns = <strong>${comb} ns</strong>.</div><div class="step-item"><strong>Paso 2.</strong> T_clk mínimo = t_cq + t_comb + t_su = ${tcq} + ${comb} + ${tsu} = <strong>${period} ns</strong>.</div><div class="step-item"><strong>Paso 3.</strong> f_max = 1/T_min = <strong>${Number.isFinite(fmax) ? fmax.toFixed(3)+' MHz' : 'sin límite en el modelo ideal'}</strong>.</div><div class="step-item"><strong>Chequeo de hold:</strong> con la misma ruta mínima simplificada, t_cq(min)+t_comb(min)−t_h = ${tcq}+${comb}−${th} = <strong>${holdSlack} ns</strong> de margen; ${holdSlack >= 0 ? 'cumple el hold.' : 'hay posible violación de hold; se requiere retardo adicional en la ruta.'} En un diseño real se usan los retardos mínimos de hoja de datos.</div>`;
}
