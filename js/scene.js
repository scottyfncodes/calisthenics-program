/* The training yard at sunrise: the world behind the athlete on the home
   screen, in the player and on the summary. Classic script, one global: Scene.

   Everything is flat vector art lit by one idea, the height of the sun (0..1).
   Nothing here runs per frame: Scene.sun() writes a few colours and an offset,
   and CSS transitions move them. Layers are generated once, from a fixed seed. */
const Scene = (() => {
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i]-v)*k));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i+2), 16));
  // before dawn -> sunrise -> morning
  const SKY = {
    sky0: ['#101C1B', '#17302C', '#24534C'], sky1: ['#17302E', '#35614F', '#5E9079'],
    sky2: ['#2E5249', '#B5905C', '#D9C084'], sky3: ['#A8714E', '#FFB46A', '#FFE3A3'],
    far:  ['#2B4A44', '#5A7A62', '#8AA583'], farlit:['#486258', '#C2A06C', '#E3D49C'],
    mid:  ['#1F3933', '#36594A', '#527863'], near:['#172B26', '#213F35', '#2E5446'],
    gnd0: ['#2A4239', '#6B7351', '#8F9A6C'], gnd1: ['#1B2E28', '#2A4338', '#38594A'],
  };
  const KEYS = Object.fromEntries(Object.entries(SKY).map(([k, v]) => [k, v.map(hex)]));
  const at = (k, s) => { const [a, b, c] = KEYS[k]; return s<0.5 ? mix(a, b, s*2) : mix(b, c, s*2-1); };

  // small seeded generator, so the landscape is the same on every visit
  function rng(seed){ return () => { seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; }; }
  const HALF = 1300;                       // the land is drawn 2600 wide and centred, so any screen is covered

  /* Far range: peaks with one face turned to the sun in the middle of the view. */
  function peaks(){
    const r = rng(71); let top = `M${-HALF} 0`, lit = '', x = -HALF, y = -46;
    top += `V${y}`;
    while(x < HALF){
      const w = 70 + r()*110, h = 58 + r()*66, px = x + w*(0.4+r()*0.25), nx = x + w, ny = -(34 + r()*20);
      const shoulder = [px + (nx-px)*0.45, -h + (h+ny)*0.3];
      top += `L${px.toFixed(0)} ${(-h).toFixed(0)}L${shoulder[0].toFixed(0)} ${shoulder[1].toFixed(0)}L${nx.toFixed(0)} ${ny.toFixed(0)}`;
      const m = px + (px<0 ? 1 : -1)*w*0.07;   // broken crest line between the lit and shaded face
      lit += px < 0
        ? `M${px.toFixed(0)} ${(-h).toFixed(0)}L${shoulder[0].toFixed(0)} ${shoulder[1].toFixed(0)}L${nx.toFixed(0)} ${ny.toFixed(0)}L${(px+w*0.2).toFixed(0)} ${(-h*0.42).toFixed(0)}L${m.toFixed(0)} ${(-h*0.66).toFixed(0)}Z`
        : `M${px.toFixed(0)} ${(-h).toFixed(0)}L${x.toFixed(0)} ${y.toFixed(0)}L${(px-w*0.18).toFixed(0)} ${(-h*0.44).toFixed(0)}L${m.toFixed(0)} ${(-h*0.68).toFixed(0)}Z`;
      x = nx; y = ny;
    }
    return [top + `V0Z`, lit];
  }
  /* Rolling hills with a ragged line of trees along the crest. */
  function hills(seed, base, amp, tree, density){
    const r = rng(seed), a = r()*6, b = r()*6;
    const h = x => -(base + amp*(0.6*Math.sin(x/170 + a) + 0.4*Math.sin(x/67 + b)));
    let d = `M${-HALF} 0`, trees = '';
    for(let x=-HALF;x<=HALF;x+=20) d += `L${x} ${h(x).toFixed(1)}`;
    for(let x=-HALF;x<HALF;){
      const clump = Math.sin(x/120 + b) + 0.35;
      if(r() < density*(clump>0 ? 1.4 : 0.35)){
        const s = tree*(0.6 + r()*0.7), y = h(x) + 2;
        if(r() < 0.36) trees += `M${x.toFixed(0)} ${y.toFixed(1)}q${(-s*0.34).toFixed(1)} ${(-s*0.9).toFixed(1)} 0 ${(-s*2.1).toFixed(1)}q${(s*0.34).toFixed(1)} ${(s*1.2).toFixed(1)} 0 ${(s*2.1).toFixed(1)}Z`;   // cypress
        else { const w = s*0.8;                                                                                      // round crown
          trees += `M${(x-w).toFixed(1)} ${y.toFixed(1)}c${(-w*0.5).toFixed(1)} ${(-s*0.7).toFixed(1)} ${(w*0.2).toFixed(1)} ${(-s*1.2).toFixed(1)} ${(w*0.8).toFixed(1)} ${(-s*1.15).toFixed(1)}c${(w*0.8).toFixed(1)} ${(-s*0.3).toFixed(1)} ${(w*1.7).toFixed(1)} ${(s*0.4).toFixed(1)} ${(w*1.2).toFixed(1)} ${(s*1.15).toFixed(1)}Z`; }
      }
      x += tree*(0.35 + r()*0.5);
    }
    return d + 'V0Z' + trees;
  }
  // the yard's rig: pull-up bays, monkey bars and dip rails, a silhouette with sun on its edges
  const RIG = (() => {
    const post = (x, h) => `<path class="sc-rig" d="M${x-2.2} 4V${-h}H${x+2.2}V4Z"/><path class="sc-edge" d="M${x+1} 3V${-h}h1.2V3Z"/>`;
    const bar = (x0, x1, y) => `<path class="sc-rig" d="M${x0} ${-y}H${x1}v2.8H${x0}Z"/><path class="sc-edge" d="M${x0} ${-y}H${x1}v0.8H${x0}Z"/>`;
    return `${post(0, 96)}${post(46, 96)}${post(92, 78)}${bar(-4, 50, 96)}${bar(46, 96, 78)}${bar(0, 46, 58)}
      ${[54, 62, 70, 78, 86].map(x => `<path class="sc-rig" d="M${x} -78v7h2v-7Z"/>`).join('')}
      <path class="sc-rig" d="M11 -94v16a4.5 4.5 0 1 0 1.4 0v-16Zm.7 18.2a2.7 2.7 0 1 1 0 5.4a2.7 2.7 0 1 1 0-5.4ZM31 -94v16a4.5 4.5 0 1 0 1.4 0v-16Zm.7 18.2a2.7 2.7 0 1 1 0 5.4a2.7 2.7 0 1 1 0-5.4Z"/>
      <path class="sc-castr" d="M-2 5L-40 40h7L2 5ZM44 5L18 40h7L48 5ZM90 5L76 40h7L94 5Z"/>`;
  })();
  const lamp = `<path class="sc-rig" d="M-1.5 4V-104h3V4ZM-1.5 -104q0 -10 14 -10v2.4q-11 0 -11 7.6Z"/><path class="sc-lamp" d="M11 -114.5h13l-2.5 4h-8Z"/><path class="sc-castr" d="M-1 5L-30 40h4L2 5Z"/>`;
  const tuft = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="sc-grass" d="M-9 0Q-12 -9 -17 -13Q-9 -10 -5.5 -2Q-7 -14 -10 -20Q-2.5 -13 -1.5 -2Q-1 -17 3 -24Q4 -12 2.5 -2Q6 -12 12 -16Q8 -8 6.5 -1Q11 -7 17 -8Q11 -4 9 0Z"/></g>`;

  let land = '';
  function landscape(){
    if(land) return land;
    const [far, lit] = peaks(), H = -16;   // the horizon sits a little above the line the athlete stands on
    const W = `x="${-HALF}" width="${2*HALF}"`;
    // painted court on the ground, running to a vanishing point under the sun
    const court = [-420, -250, -110, 110, 250, 420].map(x => `M${x-1.5} 60L${(x*0.36).toFixed(0)} ${H+6}h0.8L${x+1.5} 60Z`).join('');
    return (land = `<g transform="translate(0 ${H})"><g class="sc-range"><path class="sc-far" d="${far}"/><path class="sc-farlit" d="${lit}"/></g>
        <path class="sc-mid" d="${hills(23, 30, 12, 13, 0.55)}"/><path class="sc-near" d="${hills(47, 10, 6, 15, 0.7)}"/></g>
      
      <rect class="sc-strip" ${W} y="${H}" height="1.6"/><path class="sc-line" d="${court}M${-HALF} 26H${HALF}v1.6H${-HALF}Z"/>
      <g class="sc-kit"><g transform="translate(-196 ${H+3}) scale(0.86)">${RIG}</g><g class="sc-post" transform="translate(168 ${H+3}) scale(0.86)">${lamp}</g></g>
      <g class="sc-fore">${tuft(-176, 46, 1.3)}${tuft(-205, 58, 1.7)}${tuft(182, 44, 1.1)}${tuft(208, 58, 1.6)}${tuft(-330, 52, 1.5)}${tuft(340, 54, 1.6)}${tuft(-560, 50, 1.5)}${tuft(590, 54, 1.7)}</g>`);
  }
  const cloud = (w, y, x, cls) => `<svg class="sc-cloud ${cls}" style="top:${y}; left:${x}" width="${w}" height="${(w*0.16).toFixed(0)}" viewBox="0 0 200 32"><path d="M6 24Q30 23 44 17Q62 6 88 12Q106 2 128 11Q150 9 160 18Q178 19 196 24Q100 29 6 24Z"/><path class="u" d="M6 24Q70 20 110 21Q160 20 196 24Q100 29 6 24Z"/></svg>`;

  /** Markup for a scene. Position it with --floor (px from its top to the ground line). */
  function html(cls = ''){
    return `<div class="scene ${cls}" aria-hidden="true"><div class="sc-sky"></div>${cloud(190, '16%', '-6%', 'a')}${cloud(130, '34%', '66%', 'b')}
      <div class="sc-sun"><i></i></div><div class="sc-ground"></div><div class="sc-glint"></div><svg class="sc-land" width="${2*HALF}" height="900" viewBox="${-HALF} -200 ${2*HALF} 900">${landscape()}</svg><div class="sc-dim"></div></div>`;
  }
  /** Set the height of the sun, 0 (before dawn) to 1 (full morning). */
  function sun(el, s){
    if(!el) return;
    s = Math.max(0, Math.min(1, s));
    for(const k in SKY) el.style.setProperty('--'+k, `rgb(${at(k, s).join(',')})`);
    el.style.setProperty('--s', s.toFixed(3));
  }
  /** A set done: chalk off the hands, and the sun answers. */
  function burst(el, x, y){
    if(!el || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sunEl = el.querySelector('.sc-sun i');
    if(sunEl) sunEl.animate([{transform:'scale(1)'}, {transform:'scale(1.12)', offset:0.25}, {transform:'scale(1)'}], {duration:700, easing:'cubic-bezier(.2,.8,.2,1)'});
    for(let i=0;i<26;i++){
      const d = document.createElement('b'), a = Math.PI*(1.08 + 0.84*(i/25)), r = 34 + (i*37 % 74), s = 2.5 + (i*7 % 5);
      d.className = 'sc-chalk'; d.style.cssText = `left:${x}px; top:${y}px; width:${s}px; height:${s}px;`;
      el.appendChild(d);
      const dx = Math.cos(a)*r, dy = Math.sin(a)*r;
      d.animate([{transform:'translate(-50%,-50%) scale(.5)', opacity:0.95}, {transform:`translate(${dx}px,${dy}px) scale(1.2)`, opacity:0.85, offset:0.45, easing:'ease-in'}, {transform:`translate(${dx*1.2}px,${dy + 44}px) scale(1.4)`, opacity:0}],
        {duration:620 + (i*53 % 280), easing:'cubic-bezier(.1,.8,.3,1)'}).onfinish = () => d.remove();
    }
  }
  return {html, sun, burst};
})();
if (typeof module === 'object' && module.exports) module.exports = {Scene};
