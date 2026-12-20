// 시각 자료 HTML 생성기. 규칙은 docs/content-standard.md 8장. 사용: import * as G from './viz-gen.mjs'; G.flow({...})
// 반환값(문자열)을 마크다운 안에 그대로 붙인다. 좌표, 데이터 표, 접근성 속성을 자동으로 채운다.
// viz generators -> HTML strings (no blank lines inside figures)
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const n1 = v => Math.round(v*10)/10;
let uid = 0;
export const resetUid = () => { uid = 0; };
const fig = (type, title, inner, cap, extra='') =>
`<figure class="viz" data-viz="${type}">
<p class="viz-title">그림. ${esc(title)}</p>
${inner.replace(/\n+$/,'')}
${extra}<figcaption>${plain(cap)}</figcaption>
</figure>`;

// items: [name, sub?]
export function flow({title, items, cap}) {
  const li = items.map(([a,b]) => `<li><b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}</li>`).join('\n');
  return fig('flow', title, `<div class="viz-stage">\n<ol class="viz-flow">\n${li}\n</ol>\n</div>`, cap);
}
// layers: top to bottom. items: [name, sub?]
export function layers({title, items, cap}) {
  const li = items.map(([a,b]) => `<li><b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}</li>`).join('\n');
  return fig('layers', title, `<div class="viz-stage">\n<ol class="viz-layers">\n${li}\n</ol>\n</div>`, cap);
}
// cmp: comparison table, one column per card. cards: [{h, items:[...]}]. Cells are table cells (<= 40 chars each).
export function cmp({title, cards, cap}) {
  const rows = Math.max(...cards.map(k => k.items.length));
  let t = '<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr>' + cards.map(k => `<th scope="col">${esc(k.h)}</th>`).join('') + '</tr></thead><tbody>';
  for (let i = 0; i < rows; i++) t += '<tr>' + cards.map(k => `<td>${k.items[i] === undefined ? '' : esc(k.items[i])}</td>`).join('') + '</tr>';
  t += '</tbody></table></div>';
  return fig('cmp', title, `<div class="viz-stage">\n${t}\n</div>`, cap);
}
// steps: [{h, flow:[[a,b]...] | html, p}]
export function steps({title, steps:st, cap}) {
  const li = st.map(s => {
    const body = s.flow ? `<ol class="viz-flow">${s.flow.map(([a,b])=>`<li><b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}</li>`).join('')}</ol>` : (s.html||'');
    return `<li>\n<h4>${esc(s.h)}</h4>\n${body}\n<p>${plain(s.p)}</p>\n</li>`;
  }).join('\n');
  return fig('steps', title, `<div class="viz-stage">\n<ol class="viz-steps">\n${li}\n</ol>\n</div>`, cap);
}
// line/step/point graph
export function graph({title, alt, desc, xl, yl, xr, yr, xt, yt, series, marks=[], notes=[], cap, tableX, kind='line', xfmt, yfmt, tbl}) {
  const id = 'v' + (++uid);
  const X0=40, X1=388, Y0=216, Y1=16;
  const sx = x => n1(X0 + (x-xr[0])/(xr[1]-xr[0])*(X1-X0));
  const sy = y => n1(Y0 - (y-yr[0])/(yr[1]-yr[0])*(Y0-Y1));
  const f = (v, g) => g ? g(v) : String(v);
  let s = `<svg viewBox="0 0 400 256" role="img" aria-labelledby="${id}-t" aria-describedby="${id}-d" focusable="false">\n<title id="${id}-t">${esc(alt)}</title>\n<desc id="${id}-d">${esc(desc)}</desc>\n`;
  for (const y of yt) s += `<line class="g-grid" x1="${X0}" y1="${sy(y)}" x2="${X1}" y2="${sy(y)}"/>\n`;
  s += `<polyline class="g-axis" points="${X0},${Y1} ${X0},${Y0} ${X1},${Y0}"/>\n`;
  for (const se of series) {
    const cls = se.cls || 's1';
    if (kind === 'bars') continue;
    if (se.dots) { s += se.pts.map(([x,y])=>`<circle class="g-dot${cls==='s2'?'2':'1'}" cx="${sx(x)}" cy="${sy(y)}" r="5"/>`).join('') + '\n'; continue; }
    const pts = se.pts.map(([x,y]) => `${sx(x)},${sy(y)}`).join(' ');
    s += `<polyline class="g-${cls}" points="${pts}"/>\n`;
  }
  if (kind === 'bars') {
    const k = series.length, bw = (X1-X0)/ (series[0].pts.length) ;
    series.forEach((se, si) => se.pts.forEach(([,y], i) => {
      const w = bw*0.7/k, x0 = X0 + i*bw + bw*0.15 + si*w;
      s += `<rect class="g-b${si+1}" x="${n1(x0)}" y="${sy(y)}" width="${n1(w)}" height="${n1(Y0-sy(y))}"/>\n`;
    }));
  }
  if (marks.length) s += '<g class="g-mark">' + marks.map((m,i)=>`<circle cx="${sx(m.x)}" cy="${sy(m.y)}" r="9"/><text x="${sx(m.x)}" y="${sy(m.y)}">${i+1}</text>`).join('') + '</g>\n';
  for (const y of yt) s += `<text class="g-tick" x="34" y="${sy(y)+4}" text-anchor="end">${f(y,yfmt)}</text>\n`;
  if (kind === 'bars') series[0].pts.forEach(([x],i)=>{ const bw=(X1-X0)/series[0].pts.length; s += `<text class="g-tick" x="${n1(X0+i*bw+bw/2)}" y="236" text-anchor="middle">${esc(f(x,xfmt))}</text>\n`; });
  else for (const x of xt) s += `<text class="g-tick" x="${sx(x)}" y="236" text-anchor="middle">${esc(f(x,xfmt))}</text>\n`;
  s += `<text class="g-label" x="46" y="10">${esc(yl)}</text>\n<text class="g-label" x="${X1}" y="254" text-anchor="end">${esc(xl)}</text>\n</svg>\n`;
  const leg = '<ul class="viz-legend">\n' + series.filter(se=>se.name).map((se)=>`<li><i class="${se.cls==='s2'?'s2':se.cls==='ref'?'ref':''}"></i>${esc(se.name)}</li>`).join('\n') + '\n</ul>\n';
  const nt = notes.length ? '<ol class="viz-notes">\n' + notes.map((t,i)=>`<li><b>${i+1}</b><span>${plain(t)}</span></li>`).join('\n') + '\n</ol>\n' : '';
  // data table
  const xs = tableX || series[0].pts.map(p=>p[0]);
  const val = (se, x) => { const p = se.pts.find(q=>q[0]===x); if (p) return p[1]; // linear interp
    const a = se.pts; for (let i=0;i<a.length-1;i++) if (x>=a[i][0]&&x<=a[i+1][0]) return Math.round((a[i][1]+(a[i+1][1]-a[i][1])*(x-a[i][0])/(a[i+1][0]-a[i][0]))*1000)/1000; return '-'; };
  const tblh = tbl ? `<details>\n<summary>그래프 값을 표로 보기</summary>\n${tbl}\n</details>\n` : `<details>\n<summary>그래프 값을 표로 보기</summary>\n<table><thead><tr><th>${esc(xl)}</th>${xs.map(x=>`<th>${esc(f(x,xfmt))}</th>`).join('')}</tr></thead><tbody>\n` +
    series.filter(se=>!se.noTable).map(se=>`<tr><th>${esc(se.name)}</th>${xs.map(x=>`<td>${val(se,x)}</td>`).join('')}</tr>`).join('\n') + `\n</tbody></table>\n</details>\n`;
  return fig('graph', title, `<div class="viz-stage viz-plot">\n${s}${leg}${nt}</div>\n${tblh}`.replace(/\n<\/div>\n<details>/,'\n</div>\n<details>'), cap);
}
// rings: cross-section. items outer->inner [name, sub]
export function rings({title, alt, items, cap}) {
  const n = items.length, R = 100, step = (R-14)/n;
  let c = '';
  items.forEach((it,i) => { const r = R - i*step; c += `<circle class="g-ring g-ring${i%4}" cx="110" cy="110" r="${n1(r)}"/>\n`; });
  c += '<g class="g-mark">' + items.map((_,i)=>`<circle cx="110" cy="${n1(110 - (R - i*step) + step/2)}" r="9"/><text x="110" y="${n1(110 - (R - i*step) + step/2)}">${i+1}</text>`).join('') + '</g>\n';
  const li = items.map(([a,b],i)=>`<li><b>${i+1}</b><span><strong>${esc(a)}</strong>${b?' '+esc(b):''}</span></li>`).join('\n');
  return fig('rings', title, `<div class="viz-stage viz-rings">\n<svg viewBox="0 0 220 220" role="img" aria-label="${esc(alt)}" focusable="false">\n${c}</svg>\n<ol class="viz-notes">\n${li}\n</ol>\n</div>`, cap);
}

// waves: stacked bands. bands:[{label, pts:[[x,y]] y in -1..1}], bits for ticks, n = number of x units
export function waves({title, alt, desc, bands, bits, n, cap, tbl}) {
  const id = 'v' + (++uid);
  const X0=56, X1=388, H=56, gap=18, top=22;
  const sx = x => n1(X0 + x/n*(X1-X0));
  const h = top + bands.length*(H+gap) + 4;
  let s = `<svg viewBox="0 0 400 ${h}" role="img" aria-labelledby="${id}-t" aria-describedby="${id}-d" focusable="false">\n<title id="${id}-t">${esc(alt)}</title>\n<desc id="${id}-d">${esc(desc)}</desc>\n`;
  for (let i=0;i<=bits.length;i++) s += `<line class="g-grid" x1="${sx(i*n/bits.length)}" y1="${top-4}" x2="${sx(i*n/bits.length)}" y2="${h-6}"/>\n`;
  bits.forEach((b,i)=>{ s += `<text class="g-tick" x="${sx((i+0.5)*n/bits.length)}" y="12" text-anchor="middle">${esc(b)}</text>\n`; });
  bands.forEach((b,bi)=>{
    const cy = top + bi*(H+gap) + H/2;
    const sy = y => n1(cy - y*(H/2-4));
    s += `<line class="g-ref" x1="${X0}" y1="${cy}" x2="${X1}" y2="${cy}"/>\n`;
    s += `<polyline class="g-${b.cls||'s1'}" points="${b.pts.map(([x,y])=>`${sx(x)},${sy(y)}`).join(' ')}"/>\n`;
    s += `<text class="g-label" x="0" y="${cy+4}">${esc(b.label)}</text>\n`;
  });
  s += '</svg>\n';
  const t = tbl ? `<details>\n<summary>파형 규칙을 표로 보기</summary>\n${tbl}\n</details>\n` : '';
  return fig('graph', title, `<div class="viz-stage viz-plot">\n${s}</div>\n${t}`, cap);
}
// tf: time-frequency panels. panels: [{h, kind:'fdm'|'tdm'|'cdm', cells:[letters]}]
export function tf({title, alt, panels, cap}) {
  let s = `<svg viewBox="0 0 420 170" role="img" aria-label="${esc(alt)}" focusable="false">\n`;
  panels.forEach((p,pi)=>{
    const ox = 14 + pi*136, oy = 24, W=112, Hh=112;
    s += `<text class="g-label" x="${ox+W/2}" y="14" text-anchor="middle">${esc(p.h)}</text>\n`;
    const L = p.cells, k = L.length;
    L.forEach((c,i)=>{
      let x=ox,y=oy,w=W,h=Hh;
      if (p.kind==='fdm') { h=Hh/k; y=oy+Hh-(i+1)*h; }
      else if (p.kind==='tdm') { w=W/k; x=ox+i*w; }
      else { const o=i*7; x=ox+o; y=oy; w=W-o; h=Hh; }
      s += `<rect class="g-ring g-ring${p.kind==='cdm'?(i%2?3:0):(i%2?1:0)}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"/>\n`;
      if (p.kind!=='cdm') s += `<text class="g-label" x="${n1(x+w/2)}" y="${n1(y+h/2+4)}" text-anchor="middle">${esc(c)}</text>\n`;
    });
    if (p.kind==='cdm') s += `<text class="g-label" x="${ox+W/2}" y="${oy+Hh/2+4}" text-anchor="middle">${esc(L.join('+'))}</text>\n`;
    s += `<polyline class="g-axis" points="${ox},${oy-2} ${ox},${oy+Hh} ${ox+W},${oy+Hh}"/>\n`;
    s += `<text class="g-tick" x="${ox+W}" y="${oy+Hh+16}" text-anchor="end">시간</text>\n<text class="g-tick" x="${ox+4}" y="${oy+Hh+16}">주파수↑</text>\n`;
  });
  s += '</svg>\n';
  return fig('graph', title, `<div class="viz-stage viz-plot">\n${s}</div>`, cap);
}
// gantt: rows [{label, segs:[[proc, start, end]]}], total time, procs = ['P1','P2'..]
export function gantt({title, alt, desc, rows, total, procs, cap, tbl}) {
  const id = 'v' + (++uid);
  const X0=40, X1=388, RH=26, gap=14, top=6;
  const sx = t => n1(X0 + t/total*(X1-X0));
  const h = top + rows.length*(RH+gap) + 22;
  let s = `<svg viewBox="0 0 400 ${h}" role="img" aria-labelledby="${id}-t" aria-describedby="${id}-d" focusable="false">\n<title id="${id}-t">${esc(alt)}</title>\n<desc id="${id}-d">${esc(desc)}</desc>\n`;
  rows.forEach((r,ri)=>{ const y = top + ri*(RH+gap);
    s += `<text class="g-label" x="0" y="${y+RH/2+4}">${esc(r.label)}</text>\n`;
    r.segs.forEach(([p,a,b])=>{ const k = procs.indexOf(p); s += `<rect class="g-ring g-ring${k%4}" x="${sx(a)}" y="${y}" width="${n1(sx(b)-sx(a))}" height="${RH}"/>\n<text class="g-label" x="${n1((sx(a)+sx(b))/2)}" y="${y+RH/2+4}" text-anchor="middle">${esc(p)}</text>\n`; }); });
  const ya = top + rows.length*(RH+gap) - gap + 4;
  s += `<polyline class="g-axis" points="${X0},${ya} ${X1},${ya}"/>\n`;
  for (let t=0;t<=total;t+=5) s += `<text class="g-tick" x="${sx(t)}" y="${ya+16}" text-anchor="middle">${t}</text>\n`;
  s += '</svg>\n';
  const t = tbl ? `<details>\n<summary>실행 구간을 표로 보기</summary>\n${tbl}\n</details>\n` : '';
  return fig('graph', title, `<div class="viz-stage viz-plot">\n${s}</div>\n${t}`, cap);
}
// ---------- structure helpers ----------
// raw html in a figure
export function custom({title, type='cmp', inner, cap}) { return fig(type, title, `<div class="viz-stage">\n${inner}\n</div>`, cap); }
// cells (array rows). rows: [{label, cells:[v|{v,hi,out,sub}]}]
export function cellsHtml(rows) {
  return rows.map(r => `<div class="viz-cellrow"><span>${esc(r.label||'')}</span><ul class="viz-cells">${r.cells.map(c=>{const o=typeof c==='object'?c:{v:c};return `<li${o.hi?' class="hi"':o.out?' class="out"':''}>${o.v===""?"&nbsp;":esc(o.v)}${o.sub!==undefined?`<small>${esc(o.sub)}</small>`:''}</li>`;}).join('')}</ul></div>`).join('\n');
}
export function cells({title, rows, cap}) { return custom({title, type:'cells', inner: cellsHtml(rows), cap}); }
// plain table in a scroll region
export function tblHtml(head, rows, {cap:caption='', hi=[], dup=[]}={}) {
  return `<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table">${caption?`<caption>${esc(caption)}</caption>`:''}<thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r,ri)=>`<tr>${r.map((c,ci)=>`<td${hi.some(([a,b])=>a===ri&&b===ci)?' class="ok"':dup.some(([a,b])=>a===ri&&b===ci)?' class="dup"':''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
export function table({title, head, rows, cap, opts}) { return custom({title, type:'table', inner: tblHtml(head, rows, opts), cap}); }
// node-link svg. nodes: [label,x,y,kind]; kinds: '' circle, hi, b(black), r(red), e(entity rect), a(attr ellipse), d(diamond rel)
export function netSvg({alt, nodes, edges, h=200, w=400}) {
    let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}" focusable="false">\n`;
  edges.forEach(([a,b,k])=>{ const [,x1,y1]=nodes[a], [,x2,y2]=nodes[b];
    s += `<line class="g-edge${k==='hi'?' g-edge-hi':''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>\n`;
    if (k==='>'||k==='hi>') { const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy), ux=dx/L, uy=dy/L, ex=x2-ux*22, ey=y2-uy*22; s += `<polygon class="g-arrow" points="${n1(ex)},${n1(ey)} ${n1(ex-ux*9-uy*5)},${n1(ey-uy*9+ux*5)} ${n1(ex-ux*9+uy*5)},${n1(ey-uy*9-ux*5)}"/>\n`; } });
  nodes.forEach(([t,x,y,k='']) => {
    const sh = k==='e' ? (() => { const w = Math.max(68, [...String(t)].length * 9 + 16); return `<rect class="g-node" x="${x-w/2}" y="${y-16}" width="${w}" height="32" rx="4"/>`; })()
      : k==='a' ? `<ellipse class="g-node" cx="${x}" cy="${y}" rx="30" ry="15"/>`
      : k==='d' ? `<polygon class="g-node" points="${x},${y-20} ${x+36},${y} ${x},${y+20} ${x-36},${y}"/>`
      : k==='sq' ? `<rect class="g-node" x="${x-16}" y="${y-16}" width="32" height="32" rx="4"/>`
      : `<circle class="g-node${k==='hi'?' g-node-hi':k==='b'?' g-node-b':k==='r'?' g-node-r':k==='nil'?' g-node-nil':''}" cx="${x}" cy="${y}" r="${k==='nil'?9:17}"/>`;
    s += sh + ((k==='nil'||t==='') ? '' : `\n<text class="g-nt${k==='b'?' g-nt-b':''}" x="${x}" y="${y}">${esc(t)}</text>`) + '\n';
  });
  return s + '</svg>';
}
export function net({title, alt, nodes, edges, h, cap}) {
  return fig('net', title, `<div class="viz-stage viz-net">\n${netSvg({alt, nodes, edges, h})}\n</div>`, cap);
}
// binary tree layout from level-order array (null = empty). returns {nodes, edges, h}
export function bt(arr, {kinds={}, W=400, top=24, dy=52}={}) {
  const pos = []; // index -> [depth, order]
  let ord = 0; const walk = (i, d) => { if (i>=arr.length || arr[i]==null) return; walk(2*i+1,d+1); pos[i]=[d, ord++]; walk(2*i+2,d+1); };
  walk(0,0);
  const cnt = ord, maxd = Math.max(...pos.filter(Boolean).map(p=>p[0]));
  const nodes = [], idx = {}, edges = [];
  arr.forEach((v,i)=>{ if (v==null) return; idx[i]=nodes.length; nodes.push([String(v), n1(30 + (W-60)*(pos[i][1]+0.5)/cnt), top + pos[i][0]*dy, kinds[v]||'']); });
  arr.forEach((v,i)=>{ if (v==null || i===0) return; const p=Math.floor((i-1)/2); edges.push([idx[p], idx[i]]); });
  return {nodes, edges, h: top + maxd*dy + 28};
}
export function tree(o) { const {nodes, edges, h} = bt(o.arr, o); return net({title:o.title, alt:o.alt, nodes, edges, h, cap:o.cap}); }
export function treeSvg(o) { const {nodes, edges, h} = bt(o.arr, o); return netSvg({alt:o.alt, nodes, edges, h}); }
const plain = s => s.replace(/\$([^$]+)\$/g, (_, m) => m
  .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g,'($1) / ($2)').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g,'($1) / ($2)')
  .replace(/\\log_2/g,'log2').replace(/\\log/g,'log').replace(/\\text\{([^}]*)\}/g,'$1').replace(/\\ge/g,'≥').replace(/\\le/g,'≤').replace(/\\in/g,'∈').replace(/\\times/g,'×').replace(/\\to/g,'→').replace(/\\cdot/g,'·').replace(/\\sum/g,'Σ').replace(/\\sqrt/g,'√').replace(/\\pi/g,'π').replace(/\\theta/g,'θ').replace(/\\alpha/g,'α').replace(/\\beta/g,'β').replace(/\\sigma/g,'σ').replace(/\\mu/g,'μ').replace(/\\lambda/g,'λ').replace(/\\,/g,' ').replace(/\\;/g,' ')
  .replace(/_\{([^}]*)\}/g,'$1').replace(/\^\{([^}]*)\}/g,'^$1').replace(/_(\w)/g,'$1').replace(/[{}]/g,''));
