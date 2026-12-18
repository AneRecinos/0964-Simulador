/* Día 11: diagramas de estado, Mealy/Moore, codificación y excitación */
let m12ParsedSummary = '';
function m12Init() { m12RenderFields(); m12Solve(); }

function m12SolveProblem() {
  const text = document.getElementById('m12Problem').value;
  const lower = text.toLowerCase();
  m12ParsedSummary = '';
  const asksDetector = /detector|detectar|secuencia|patr[oó]n/.test(lower);
  const asksExcitation = /excitación|excitation|entradas?\s+(?:del?|para\s+el)\s*(?:FF|flip[\s-]?flop)|Q\s*['’]?\s*(?:→|->)/i.test(text);
  const asksAssignment = /codificaci[oó]n|asignaci[oó]n|gray|one[\s-]?hot|binari[oa]/i.test(text) && /estado/i.test(text);
  if (asksExcitation && !asksDetector) {
    setVal('m12Mode', 'excitation');
    const transitions = [...text.matchAll(/([01]+)\s*(?:->|→)\s*([01]+)/g)].map(m => `${m[1]}→${m[2]}`);
    if (transitions.length) setVal('m12Transition', transitions.join('; '));
    const ff = text.match(/\bJK\b/i) || text.match(/(?:FF|flip[\s-]?flop|tipo)\s*(D|T)\b/i); if (ff) setVal('m12FF', (ff[1]||ff[0]).toUpperCase());
    m12ParsedSummary = `Problema de excitación detectado; ${transitions.length} transición(es) encontrada(s).`;
    m12RenderFields(); return;
  }
  if (asksAssignment && !asksDetector) {
    setVal('m12Mode', 'assignment');
    const count = text.match(/(\d+)\s+estados?/i); if (count) setVal('m12States', count[1]);
    if (/one[\s-]?hot/i.test(text) && /binari[oa]/i.test(text)) setVal('m12Encoding', 'compare');
    else if (/one[\s-]?hot/i.test(text)) setVal('m12Encoding', 'onehot');
    else if (/gray/i.test(text)) setVal('m12Encoding', 'gray');
    else setVal('m12Encoding', 'binary');
    m12ParsedSummary = `Asignación detectada; ${count ? `${count[1]} estados` : 'falta indicar M, el número de estados'} · codificación ${document.getElementById('m12Encoding').value}.`;
    m12RenderFields(); return;
  }
  const patternMatch = text.match(/(?:secuencia|patr[oó]n)\D{0,30}([01]{2,16})/i) || text.match(/["'“”]([01]{2,16})["'“”]/) || (() => { const xs = text.match(/[01]{2,16}/g) || []; return xs.length ? [xs[0], xs.sort((a,b)=>b.length-a.length)[0]] : null; })();
  if (!patternMatch) {
    document.getElementById('m12Output').innerHTML = '<div class="alert alert-danger">No encontré una secuencia binaria ni un tipo de problema que pueda resolver. Incluye el patrón, por ejemplo “detectar 1011”, “6 estados en Gray” o transiciones como “00→01”.</div>';
    return;
  }
  setVal('m12Mode', 'detector');
  const pattern = patternMatch[1];
  const wantsBoth = /mealy[\s\S]{0,40}moore|moore[\s\S]{0,40}mealy|ambos\s+modelos|ambas\s+versiones/i.test(text);
  setVal('m12Model', wantsBoth ? 'compare' : /moore/i.test(text) ? 'moore' : 'mealy');
  const streamMatch = text.match(/(?:X|entrada(?:\s+de\s+entrada)?|cadena(?:\s+de)?\s+entrada)\s*[:=]\s*([01](?:[01\s,;→>-]*[01])?)/i);
  if (streamMatch) setVal('m12InputStream', (streamMatch[1].match(/[01]/g)||[]).join(' '));
  m12ParsedSummary = `Patrón ${pattern} · modelo ${wantsBoth ? 'Mealy y Moore' : document.getElementById('m12Model').value} · ${streamMatch ? 'secuencia de prueba extraída' : 'sin secuencia de prueba indicada'}.`;
  m12RenderFields();
}

function m12RenderFields() {
  const mode = document.getElementById('m12Mode').value;
  document.getElementById('m12ModelWrap').classList.toggle('hidden', mode !== 'detector');
  document.getElementById('m12PatternWrap').classList.toggle('hidden', mode !== 'detector');
  document.getElementById('m12StreamWrap').classList.toggle('hidden', mode !== 'detector');
  document.getElementById('m12StatesWrap').classList.toggle('hidden', mode !== 'assignment');
  document.getElementById('m12EncodingWrap').classList.toggle('hidden', mode !== 'assignment');
  document.getElementById('m12TransitionWrap').classList.toggle('hidden', mode !== 'excitation');
  document.getElementById('m12FFWrap').classList.toggle('hidden', mode !== 'excitation');
  m12Solve();
}

function m12Preset(kind) {
  m12ParsedSummary = '';
  if (kind === '1011') { setVal('m12Mode','detector'); setVal('m12Problem','Detector de secuencia 1011 con solapamiento'); setVal('m12InputStream','1 0 1 1 0 1 1'); setVal('m12Model','mealy'); }
  if (kind === '110') { setVal('m12Mode','detector'); setVal('m12Problem','Detector de secuencia 110 con solapamiento'); setVal('m12InputStream','1 1 0 1 1 0'); setVal('m12Model','moore'); }
  if (kind === 'assignment') { setVal('m12Mode','assignment'); setVal('m12Problem','Asigna 6 estados con codificación Gray'); setVal('m12States','6'); setVal('m12Encoding','gray'); }
  if (kind === 'excitation') { setVal('m12Mode','excitation'); setVal('m12Problem','Calcula las excitaciones JK para las transiciones dadas'); setVal('m12Transition','00→01; 01→11; 11→10; 10→00'); setVal('m12FF','JK'); }
  m12RenderFields();
}

function m12Solve() {
  const out = document.getElementById('m12Output'); if (!out) return;
  try {
    const mode = document.getElementById('m12Mode').value;
    if (mode === 'assignment') { m12Assignment(out); return; }
    if (mode === 'excitation') { m12Excitation(out); return; }
    if (document.getElementById('m12Model').value === 'compare') {
      const model = document.getElementById('m12Model');
      const mealy = { innerHTML: '' }, moore = { innerHTML: '' };
      model.value = 'mealy'; m12Detector(mealy);
      model.value = 'moore'; m12Detector(moore);
      model.value = 'compare';
      out.innerHTML = `<h3>Máquina de Mealy</h3>${mealy.innerHTML}<h3>Máquina de Moore</h3>${moore.innerHTML}`;
      return;
    }
    m12Detector(out);
  } catch (error) { out.innerHTML = `<div class="alert alert-danger">${esc(error.message)}</div>`; }
}

function m12Detector(out) {
  const problem = document.getElementById('m12Problem').value;
  const quoted = problem.match(/(?:secuencia|patr[oó]n)\D{0,30}([01]{2,16})/i) || problem.match(/["'“”]([01]{2,16})["'“”]/) || (() => { const xs=problem.match(/[01]{2,16}/g)||[];return xs.length?[xs[0],xs.sort((a,b)=>b.length-a.length)[0]]:null; })();
  if (!quoted) throw new Error('Escribe un patrón binario de 2 a 16 bits, por ejemplo 1011.');
  const pattern = quoted[1];
  const model = document.getElementById('m12Model').value;
  const m = pattern.length;
  const longestPrefixSuffix = (s, max = m) => {
    for (let n = Math.min(max, s.length); n >= 0; n--) if (s.endsWith(pattern.slice(0,n))) return n;
    return 0;
  };
  const stateCount = model === 'mealy' ? m : m + 1;
  const transitions = [];
  for (let k=0;k<stateCount;k++) for (const bit of ['0','1']) {
    const candidate = pattern.slice(0,k) + bit;
    const matched = candidate.endsWith(pattern);
    const next = model === 'moore' && matched ? m : longestPrefixSuffix(candidate, m - 1);
    const z = model === 'mealy' && matched ? 1 : 0;
    transitions.push({ from:k, bit, to:next, z });
  }
  const rows = transitions.map(t => `<tr><td>S${t.from}${model==='moore' ? ` / ${t.from===m?1:0}`:''}</td><td class="mono">${t.bit}${model==='mealy'?` / ${t.z}`:''}</td><td>S${t.to}${model==='moore'?` / ${t.to===m?1:0}`:''}</td><td>${t.to===t.from?'Prefijo conservado (bucle).':`El sufijo útil deja ${t.to} bit(s) del prefijo.`}${t.z?' Coincidencia completa: Z=1.':''}</td></tr>`).join('');
  const diagram = m12DrawGraph(stateCount, transitions, model, m);
  const stream = (document.getElementById('m12InputStream')?.value.match(/[01]/g) || []).slice(0,200);
  let traceHtml = '';
  if (stream.length) {
    let q=0; const traceRows=[]; const zBits=[];
    stream.forEach((bit,i)=>{const t=transitions.find(x=>x.from===q&&Number(x.bit)===Number(bit));const from=q;q=t.to;const z=model==='mealy'?t.z:(q===m?1:0);zBits.push(z);traceRows.push(`<tr><td>${i+1}</td><td>${bit}</td><td>S${from} → S${q}</td><td><strong>${z}</strong></td><td>${model==='mealy'?(z?'El bit completa el patrón en esta transición.':'La entrada no completa el patrón.'):(z?'La máquina entra al estado de detección.':'El estado actual no indica detección.')}</td></tr>`);});
    traceHtml = `<div class="step-item"><strong>Traza de la secuencia de prueba:</strong> X=${stream.join(' ')}. Se procesa un bit en cada flanco desde el estado inicial S0. Salida Z=${zBits.join(' ')}.</div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Flanco</th><th>X</th><th>Estado</th><th>Z</th><th>Explicación</th></tr></thead><tbody>${traceRows.join('')}</tbody></table></div>`;
  }
  const badge = model==='mealy' ? 'Z se activa en el arco que completa el patrón; transición X/Z.' : 'Z=1 en el estado de coincidencia; salida registrada al entrar a ese estado.';
  out.innerHTML = `${m12ParsedSummary?`<div class="stat-box">${esc(m12ParsedSummary)}</div>`:''}<div class="stat-box"><strong>Problema:</strong> detector ${esc(pattern)} con solapamiento · modelo ${model.toUpperCase()}. <strong>Reset:</strong> S0 (ningún prefijo reconocido).</div><div class="step-item"><strong>Paso 1.</strong> Cada S<sub>k</sub> representa que los últimos k bits recibidos coinciden con los primeros k bits del patrón. Se necesitan ${stateCount} estados, ${model==='mealy'?'S0…S'+(m-1):'S0…S'+m}.</div><div class="step-item"><strong>Paso 2.</strong> Para cada entrada 0 y 1, se concatena el bit al prefijo y se conserva el sufijo más largo que también sea un prefijo del patrón. Así se mantiene el solapamiento en vez de reiniciar siempre a S0.</div><div class="step-item"><strong>Paso 3.</strong> ${badge}</div><div style="overflow-x:auto;margin:12px 0">${diagram}</div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Estado actual</th><th>Entrada${model==='mealy'?' / salida':''}</th><th>Estado siguiente${model==='moore'?' / salida':''}</th><th>Interpretación</th></tr></thead><tbody>${rows}</tbody></table></div>${traceHtml}<div class="step-item"><strong>Chequeo de completitud:</strong> ${stateCount} estados × 2 entradas = ${transitions.length} transiciones; cada estado tiene exactamente una salida para X=0 y otra para X=1. No hay decisiones no deterministas.</div>`;
}

function m12DrawGraph(n, transitions, model, full) {
function m12DrawGraph(n, transitions, model, full) {
  const markerId = `m12Arrow-${model}`;
  const W=Math.max(560,n*72),H=Math.max(360,n*54),cx=W/2,cy=H/2,R=Math.min(W,H)*0.36, r=25;
  const pts=Array.from({length:n},(_,i)=>({x:cx+R*Math.cos(-Math.PI/2+2*Math.PI*i/n),y:cy+R*Math.sin(-Math.PI/2+2*Math.PI*i/n)}));
  let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:500px;height:${H}px"><defs><marker id="${markerId}" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 L0 6 L8 3 z" fill="#94a3b8"/></marker></defs><path d="M${pts[0].x-54} ${pts[0].y} L${pts[0].x-r-3} ${pts[0].y}" stroke="#fbbf24" stroke-width="2" marker-end="url(#${markerId})"/><text x="${pts[0].x-58}" y="${pts[0].y-8}" fill="#fbbf24" font-size="12">Reset</text>`;
  for (const t of transitions) {
    const a=pts[t.from],b=pts[t.to];
    const label = `${t.bit}${model==='mealy'?'/'+t.z:''}`;
    if (t.from===t.to) {
      const d=`M${a.x-r/2} ${a.y-r/2} Q${a.x-35} ${a.y-60} ${a.x+r/2} ${a.y-r/2}`;
      s+=`<path d="${d}" fill="none" stroke="#94a3b8" marker-end="url(#${markerId})"/><text x="${a.x-6}" y="${a.y-r-29}" text-anchor="middle" fill="#111827" stroke="#ffffff" stroke-width="4" paint-order="stroke" font-size="12" font-weight="600">${label}</text>`;
    } else {
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
      const start={x:a.x+ux*(r+2),y:a.y+uy*(r+2)},end={x:b.x-ux*(r+5),y:b.y-uy*(r+5)};
      const sign=t.bit==='0'?1:-1, bend=12*sign, mx=(start.x+end.x)/2+nx*bend,my=(start.y+end.y)/2+ny*bend;
      s+=`<path d="M${start.x} ${start.y} Q${mx} ${my} ${end.x} ${end.y}" fill="none" stroke="#94a3b8" marker-end="url(#${markerId})"/><text x="${mx+nx*14}" y="${my+ny*14}" text-anchor="middle" fill="#111827" stroke="#ffffff" stroke-width="4" paint-order="stroke" font-size="12" font-weight="600">${label}</text>`;
    }
  }
  pts.forEach((p,i)=>{const z=model==='moore'&&i===full?1:0;s+=`<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="var(--card-2)" stroke="${z?'#34d399':'#60a5fa'}" stroke-width="2.5"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">S${i}${model==='moore'?'/'+z:''}</text>`;});
  return s+'</svg>';
}

function m12Assignment(out) {
  const M=Number(document.getElementById('m12States').value), mode=document.getElementById('m12Encoding').value;
  if (!Number.isInteger(M)||M<1||M>100) throw new Error('Ingresa de 1 a 100 estados.');
  const bits=Math.ceil(Math.log2(M)), total=2**bits, rows=[];
  const encodings=mode==='compare'?['binary','gray','onehot']:[mode];
  const width=Math.max(1,bits);
  for(let i=0;i<M;i++) {
    const codes=encodings.map(enc=>{let code;if(enc==='onehot')code=(1n<<BigInt(i)).toString(2).padStart(M,'0');else{const v=enc==='gray'?(i^(i>>1)):i;code=v.toString(2).padStart(width,'0');}return `<td class="mono">${code}</td>`;}).join('');
    rows.push(`<tr><td>S${i}</td>${codes}</tr>`);
  }
  const th=encodings.map(enc=>`<th>${enc==='onehot'?'One-Hot':enc==='gray'?'Gray':'Binario'}</th>`).join('');
  const ffSummary=encodings.map(enc=>`${enc==='onehot'?'One-Hot':enc==='gray'?'Gray':'Binaria'}: ${enc==='onehot'?M:bits} FF`).join(' · ');
  const encodingNote=encodings.includes('gray')?' En Gray se usa i XOR (i>>1), por lo que estados consecutivos difieren en un bit.':'';
  const unused=encodings.includes('binary')||encodings.includes('gray')?`${total-M} códigos binarios no usados de ${total}.`:'';
  out.innerHTML=`${m12ParsedSummary?`<div class="stat-box">${esc(m12ParsedSummary)}</div>`:''}<div class="step-item"><strong>Paso 1.</strong> Con M=${M}, la codificación compacta necesita n=⌈log₂M⌉=⌈log₂${M}⌉=<strong>${bits} FF</strong>. One-Hot usa un FF por estado (${M}).${encodingNote}</div><div class="stat-box"><strong>Flip-Flops:</strong> ${ffSummary}${unused?` · <strong>${unused}</strong>`:''} · <strong>Reset recomendado:</strong> S0.</div><div style="overflow-x:auto;margin-top:12px"><table class="data-table"><thead><tr><th>Estado</th>${th}</tr></thead><tbody>${rows.join('')}</tbody></table></div><div class="step-item">Si sobran códigos binarios, en diseño de seguridad conviene definir su recuperación hacia S0; tratarlos como Don't Care requiere justificar que esos estados no válidos no pueden causar una salida peligrosa.</div>`;
}

function m12Excitation(out) {
  const ff=document.getElementById('m12FF').value, tokens=document.getElementById('m12Transition').value.match(/[01]+/g)||[];
  if(!tokens.length||tokens.length>64) throw new Error('Ingresa al menos una transición binaria.');
  const arrowMode=/->|→/.test(document.getElementById('m12Transition').value);
  let transitions;
  if (arrowMode) {
    transitions=[...document.getElementById('m12Transition').value.matchAll(/([01]+)\s*(?:->|→)\s*([01]+)/g)].map(m=>[m[1],m[2]]);
    if(!transitions.length||transitions.some(([q,n])=>q.length!==n.length)||transitions.length>32) throw new Error("Usa transiciones vectoriales del mismo ancho, separadas por flecha: 00→01; 01→11.");
  } else {
    if(tokens.some(x=>x.length!==2)) throw new Error('Para una transición de un bit escribe pares como 01 10 11 00; para códigos de varios bits usa 00→01; 01→11.');
    transitions=tokens.map(x=>[x[0],x[1]]);
  }
  const rows=transitions.flatMap(([from,to])=>from.split('').map((ch,i)=>{
    const q=Number(ch),n=Number(to[i]);let need;
    if(ff==='D') need=String(n);
    if(ff==='T') need=String(q^n);
    if(ff==='JK') need=q===0?(n===0?'0X':'1X'):(n===0?'X1':'X0');
    const explain=q===n?'El bit se conserva.':q===0?'El bit sube de 0 a 1.':'El bit baja de 1 a 0.';
    return `<tr><td class="mono">${from} → ${to}</td><td>Q${from.length>1?`<sub>${from.length-i-1}</sub>`:''}</td><td class="mono"><strong>${need}</strong></td><td>${explain}</td></tr>`;
  }));
  const rowsHtml=rows.join('');
  out.innerHTML=`<div class="step-item"><strong>Paso 1.</strong> La columna deseada Q⁺ se compara con Q actual bit por bit para seleccionar las entradas que producen esa transición.</div><div class="step-item"><strong>Paso 2.</strong> FF-${ff}: ${ff==='D'?'D=Q⁺ directamente.':ff==='T'?'T=Q⊕Q⁺ (cambia solo si los bits difieren).':'se usa la tabla inversa JK; X indica que esa entrada no importa para la transición.'}</div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Q → Q⁺</th><th>Bit</th><th>Entrada(s) ${ff}</th><th>Explicación</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>`;
}
