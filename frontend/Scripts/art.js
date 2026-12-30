const iconPaths = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  cart: '<path d="M2 3h3l2.5 12h12l2-9H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.5-8 8-8s8 3 8 8"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  truck: '<path d="M2 5h12v12H2zM14 9h4l4 5v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  shield: '<path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6l-9-4Z"/><path d="m8 12 3 3 5-6"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 6h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (iconPaths[name] || '') + '</svg>';
}
let artId = 0;
function artwork(kind, hero = false) {
  const n = 'art' + (++artId);
  const ref = x => 'url(#' + n + x + ')';
  const defs = '<defs>' +
    '<linearGradient id="' + n + 'metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#858398"/><stop offset=".16" stop-color="#34334a"/><stop offset=".42" stop-color="#171829"/><stop offset=".7" stop-color="#47475e"/><stop offset="1" stop-color="#11121f"/></linearGradient>' +
    '<linearGradient id="' + n + 'edge" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b9a5eb"/><stop offset=".27" stop-color="#595571"/><stop offset=".6" stop-color="#242436"/><stop offset="1" stop-color="#77738c"/></linearGradient>' +
    '<radialGradient id="' + n + 'pad" cx=".35" cy=".3" r=".8"><stop stop-color="#535367"/><stop offset=".45" stop-color="#292a3c"/><stop offset=".78" stop-color="#151625"/><stop offset="1" stop-color="#090b16"/></radialGradient>' +
    '<linearGradient id="' + n + 'light" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9c8ff"/><stop offset=".45" stop-color="#8062ff"/><stop offset="1" stop-color="#3c35a5"/></linearGradient>' +
    '<radialGradient id="' + n + 'shadow"><stop stop-color="#171329" stop-opacity=".32"/><stop offset="1" stop-color="#171329" stop-opacity="0"/></radialGradient>' +
    '<pattern id="' + n + 'mesh" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8c8ca2" opacity=".42"/></pattern></defs>';
  let drawing = '';
  if (kind === 'headphones') {
    drawing =
      '<path d="M87 174C68 91 114 34 187 32c70-3 119 48 120 129" fill="none" stroke="' + ref('edge') + '" stroke-width="28" stroke-linecap="round"/>' +
      '<path d="M87 163C72 88 119 41 187 40c65-2 108 49 111 115" fill="none" stroke="' + ref('metal') + '" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M90 130C88 70 132 39 187 38c52-2 96 32 108 88" fill="none" stroke="#b7a5e0" stroke-opacity=".65" stroke-width="2.5"/>' +
      '<path d="M103 110c15-45 48-63 86-63 43 0 75 24 91 61" fill="none" stroke="#121322" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M86 130 81 173l14 22 15-11-10-25 3-27Z" fill="' + ref('edge') + '"/>' +
      '<path d="m294 122 11 42-13 28-16-8 10-25-5-32Z" fill="' + ref('edge') + '"/>' +
      '<g transform="rotate(-20 103 203)"><rect x="66" y="153" width="65" height="103" rx="30" fill="' + ref('metal') + '"/><rect x="72" y="158" width="45" height="92" rx="22" fill="' + ref('edge') + '"/><rect x="77" y="162" width="36" height="83" rx="18" fill="' + ref('metal') + '"/><path d="M81 180v40" stroke="#a49bb8" stroke-opacity=".6" stroke-width="2"/><path d="M118 180v29" stroke="' + ref('light') + '" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g transform="rotate(18 278 202)"><rect x="245" y="149" width="68" height="108" rx="33" fill="' + ref('edge') + '"/><rect x="249" y="153" width="61" height="101" rx="29" fill="' + ref('pad') + '"/><rect x="261" y="163" width="38" height="80" rx="19" fill="#11121e"/><rect x="266" y="170" width="28" height="65" rx="14" fill="' + ref('pad') + '"/><path d="M252 177c-5 19-4 37 3 53" stroke="#8b819d" stroke-width="2" fill="none"/></g>';
  } else if (kind === 'speaker') {
    drawing = '<g transform="rotate(-8 190 150)"><rect x="112" y="52" width="153" height="208" rx="52" fill="' + ref('metal') + '"/><rect x="119" y="62" width="139" height="179" rx="45" fill="#3b4155"/><rect x="119" y="62" width="139" height="179" rx="45" fill="' + ref('mesh') + '"/><ellipse cx="188" cy="69" rx="65" ry="20" fill="' + ref('edge') + '"/><path d="M150 75q38 12 78 0" fill="none" stroke="#a9a6be" stroke-width="2"/><rect x="168" y="143" width="44" height="24" rx="5" fill="#22283c"/><text x="190" y="160" text-anchor="middle" font-size="12" font-weight="bold" fill="#d1d5ee">SC</text></g>';
  } else if (kind === 'earbuds') {
    drawing = '<g transform="rotate(-8 190 180)"><rect x="100" y="142" width="182" height="105" rx="48" fill="' + ref('metal') + '"/><path d="M103 170q89 25 176 0" stroke="#8e86a5" stroke-width="2" fill="none"/><rect x="177" y="208" width="27" height="4" rx="2" fill="#91e9c2"/></g>' +
      '<g transform="rotate(-18 145 105)"><rect x="135" y="89" width="20" height="50" rx="10" fill="' + ref('edge') + '"/><ellipse cx="145" cy="86" rx="24" ry="29" fill="' + ref('metal') + '"/><ellipse cx="132" cy="86" rx="9" ry="14" fill="#171826"/></g>' +
      '<g transform="rotate(20 224 100)"><rect x="215" y="85" width="20" height="50" rx="10" fill="' + ref('edge') + '"/><ellipse cx="225" cy="82" rx="24" ry="29" fill="' + ref('metal') + '"/><ellipse cx="237" cy="82" rx="9" ry="14" fill="#171826"/></g>';
  } else if (kind === 'keyboard') {
    let keys = '';
    for (let row = 0; row < 5; row++) for (let col = 0; col < 13; col++) {
      keys += '<rect x="' + (64 + col * 20) + '" y="' + (97 + row * 20) + '" width="16" height="15" rx="3" fill="' + (row === 0 || col === 12 ? ref('light') : ref('edge')) + '"/>';
    }
    drawing = '<g transform="rotate(-12 190 150)"><rect x="51" y="84" width="283" height="126" rx="15" fill="' + ref('metal') + '"/>' + keys + '</g>';
  } else if (kind === 'mouse') {
    drawing = '<g transform="rotate(24 190 150)"><path d="M190 46c-43 0-63 37-63 91v44c0 45 26 70 63 70s63-25 63-70v-44c0-54-20-91-63-91Z" fill="' + ref('metal') + '"/><path d="M190 48v82m-61 5q61 13 122 0" stroke="#9690aa" stroke-width="2" fill="none"/><rect x="182" y="68" width="16" height="34" rx="8" fill="' + ref('light') + '"/><path d="M142 151q-4 53 20 72" stroke="#76718e" stroke-width="3" fill="none"/></g>';
  } else {
    drawing = '<g transform="rotate(18 190 150)"><rect x="163" y="21" width="54" height="258" rx="24" fill="' + ref('metal') + '"/><rect x="141" y="91" width="98" height="119" rx="27" fill="' + ref('edge') + '"/><rect x="147" y="97" width="86" height="107" rx="23" fill="#141625"/><circle cx="190" cy="150" r="32" fill="' + ref('light') + '"/><circle cx="190" cy="150" r="25" fill="#242342"/><path d="M190 130v20l14 8" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></g>';
  }
  return '<svg class="product-art" viewBox="35 12 320 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa sản phẩm">' + defs +
    '<ellipse cx="190" cy="258" rx="139" ry="17" fill="' + ref('shadow') + '"/>' + drawing + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
document.getElementById('hero-art').innerHTML = artwork('headphones', true);
