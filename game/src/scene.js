/* The Lamp Room — the room itself, drawn as one inline SVG.
   Every object is hand-built from gradients, paths and text; no bitmaps. */
(function () {
  'use strict';

  var LR = window.LampRoom = window.LampRoom || {};

  function rivets(cx, cy, radius, count, size, fill) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var a = (Math.PI * 2 * i) / count;
      var x = cx + Math.cos(a) * radius;
      var y = cy + Math.sin(a) * radius;
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + size + '" fill="' + fill + '"/>';
    }
    return out;
  }

  function hourTicks(cx, cy, r1, r2, width, color) {
    var out = '';
    for (var i = 0; i < 12; i++) {
      var a = (Math.PI * 2 * i) / 12;
      var w = i % 3 === 0 ? width + 1 : width;
      out += '<line x1="' + (cx + Math.sin(a) * r1).toFixed(1) + '" y1="' + (cy - Math.cos(a) * r1).toFixed(1) +
        '" x2="' + (cx + Math.sin(a) * r2).toFixed(1) + '" y2="' + (cy - Math.cos(a) * r2).toFixed(1) +
        '" stroke="' + color + '" stroke-width="' + w + '"/>';
    }
    return out;
  }

  function radialLines(cx, cy, r1, r2, count, color, width, opacity) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var a = (Math.PI * 2 * i) / count;
      out += '<line x1="' + (cx + Math.cos(a) * r1).toFixed(1) + '" y1="' + (cy + Math.sin(a) * r1).toFixed(1) +
        '" x2="' + (cx + Math.cos(a) * r2).toFixed(1) + '" y2="' + (cy + Math.sin(a) * r2).toFixed(1) +
        '" stroke="' + color + '" stroke-width="' + width + '" opacity="' + opacity + '"/>';
    }
    return out;
  }

  function defs() {
    return '' +
      '<defs>' +
      '<linearGradient id="woodTop" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#4a3120"/><stop offset=".55" stop-color="#352216"/><stop offset="1" stop-color="#24170f"/></linearGradient>' +
      '<linearGradient id="woodFront" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#3b2718"/><stop offset=".5" stop-color="#2b1b11"/><stop offset="1" stop-color="#1c110b"/></linearGradient>' +
      '<linearGradient id="postGrad" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#20140e"/><stop offset=".45" stop-color="#3b2718"/><stop offset="1" stop-color="#170e0a"/></linearGradient>' +
      '<linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#f0cd82"/><stop offset=".38" stop-color="#b98638"/><stop offset=".72" stop-color="#7c521f"/><stop offset="1" stop-color="#4c3112"/></linearGradient>' +
      '<linearGradient id="brassDark" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#9b702f"/><stop offset="1" stop-color="#3d2810"/></linearGradient>' +
      '<linearGradient id="iron" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#565c5a"/><stop offset=".5" stop-color="#2c3230"/><stop offset="1" stop-color="#151a19"/></linearGradient>' +
      '<radialGradient id="paperGrad" cx="45%" cy="38%" r="72%">' +
      '<stop offset="0" stop-color="#f3e8cf"/><stop offset=".7" stop-color="#e0d0ae"/><stop offset="1" stop-color="#c5b18a"/></radialGradient>' +
      '<radialGradient id="glassGrad" cx="46%" cy="32%" r="78%">' +
      '<stop offset="0" stop-color="#4d7e7c" stop-opacity=".5"/><stop offset=".5" stop-color="#214a4c"/><stop offset="1" stop-color="#0a1a1d"/></radialGradient>' +
      '<radialGradient id="lampGlass" cx="46%" cy="34%" r="76%">' +
      '<stop offset="0" stop-color="#80602c" stop-opacity=".92"/><stop offset=".45" stop-color="#3f2b14"/><stop offset="1" stop-color="#130c07"/></radialGradient>' +
      '<linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1c4a4b"/><stop offset=".55" stop-color="#123639"/><stop offset="1" stop-color="#071a1d"/></linearGradient>' +
      '<linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#132a2e"/><stop offset="1" stop-color="#2b4b4b"/></linearGradient>' +
      '<radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0" stop-color="#ffd27c" stop-opacity=".85"/><stop offset=".36" stop-color="#ffb347" stop-opacity=".38"/><stop offset="1" stop-color="#ff9b2f" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0" stop-color="#fffbe8"/><stop offset=".28" stop-color="#ffe09a"/><stop offset=".66" stop-color="#ffab3d" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="deskGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0" stop-color="#ffd28b" stop-opacity=".55"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="floorGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0" stop-color="#ffd27c" stop-opacity=".5"/><stop offset=".55" stop-color="#ffb347" stop-opacity=".22"/><stop offset="1" stop-color="#ff9b2f" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#ffd88a" stop-opacity=".62"/><stop offset=".65" stop-color="#ffc265" stop-opacity=".24"/><stop offset="1" stop-color="#ffc265" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="beamOutGrad" x1="1" y1="0" x2="0" y2="0">' +
      '<stop offset="0" stop-color="#ffe2a2" stop-opacity=".48"/><stop offset=".55" stop-color="#ffd27c" stop-opacity=".2"/><stop offset="1" stop-color="#ffc265" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="shipGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0" stop-color="#fff2c8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd27c" stop-opacity=".6"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="doorLight" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#fff4cf"/><stop offset=".55" stop-color="#ffd27c"/><stop offset="1" stop-color="#b97422"/></linearGradient>' +
      '<linearGradient id="drawerLining" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#160d08"/><stop offset=".34" stop-color="#3d1d14"/><stop offset="1" stop-color="#25100c"/></linearGradient>' +
      '<filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%">' +
      '<feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="wideGlow" x="-120%" y="-120%" width="340%" height="340%">' +
      '<feGaussianBlur stdDeviation="11" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<clipPath id="windowClip"><circle cx="640" cy="205" r="141"/></clipPath>' +
      '</defs>';
  }

  function wall() {
    return '' +
      '<g aria-hidden="true">' +
      '<rect x="0" y="0" width="1280" height="14" fill="#120b08"/>' +
      '<rect x="0" y="14" width="1280" height="3" fill="#3a2618" opacity=".7"/>' +
      '<rect x="421" y="0" width="23" height="600" fill="url(#postGrad)"/>' +
      '<rect x="424" y="0" width="2" height="600" fill="#0d0806" opacity=".8"/>' +
      '<rect x="1088" y="0" width="22" height="600" fill="url(#postGrad)"/>' +
      '<rect x="1091" y="0" width="2" height="600" fill="#0d0806" opacity=".8"/>' +
      '<circle cx="432" cy="96" r="2.4" fill="#0c0806"/><circle cx="432" cy="286" r="2.4" fill="#0c0806"/><circle cx="432" cy="474" r="2.4" fill="#0c0806"/>' +
      '<circle cx="1099" cy="84" r="2.4" fill="#0c0806"/><circle cx="1099" cy="330" r="2.4" fill="#0c0806"/>' +
      '<path d="M0 596h1280" stroke="#070504" stroke-width="7" opacity=".8"/>' +
      '</g>';
  }

  function windowGroup() {
    return '' +
      '<g class="obj" data-action="window" tabindex="0" role="button" aria-label="Round window with rain and sea">' +
      '<circle cx="640" cy="205" r="157" fill="#0a0d0e" stroke="#2f1f15" stroke-width="13"/>' +
      '<circle cx="640" cy="205" r="145" fill="url(#glassGrad)"/>' +
      '<g clip-path="url(#windowClip)">' +
      '<rect x="499" y="64" width="282" height="286" fill="url(#skyGrad)"/>' +
      '<path d="M500 116 Q560 96 610 112 Q668 84 730 108 Q762 116 782 102 L782 150 Q710 138 660 152 Q596 132 540 150 Q515 156 499 146 Z" fill="#0d2226" opacity=".7"/>' +
      '<path d="M520 152 Q586 138 640 154 Q704 136 774 150" fill="none" stroke="#2b4a4a" stroke-width="1.2" opacity=".5"/>' +
      '<rect x="499" y="224" width="282" height="128" fill="url(#seaGrad)"/>' +
      '<path d="M499 232 Q548 226 590 234 T682 232 T782 238" fill="none" stroke="#3f7474" stroke-width="1.6" opacity=".6"/>' +
      '<path d="M499 252 Q550 244 604 254 T710 250 T782 258" fill="none" stroke="#2f5d5e" stroke-width="1.4" opacity=".55"/>' +
      '<path d="M499 280 Q560 270 620 282 T730 276 T782 286" fill="none" stroke="#254f52" stroke-width="1.6" opacity=".5"/>' +
      '<path d="M499 312 Q548 302 606 314 T708 308 T782 318" fill="none" stroke="#1d4145" stroke-width="1.8" opacity=".5"/>' +
      '<path d="M524 312 l12 -9 l16 9 z" fill="#071114" opacity=".9"/>' +
      '<path d="M548 317 l9 -7 l13 7 z" fill="#071114" opacity=".85"/>' +
      '<g class="ship-window" aria-hidden="true">' +
      '<path d="M538 266 L630 266 L615 284 L551 284 Z" fill="#071214" stroke="#193235" stroke-width="1.2"/>' +
      '<path d="M546 266 Q584 258 618 266 L630 266 L630 262 L546 262 Z" fill="#0a1719" opacity=".9"/>' +
      '<rect x="572" y="238" width="26" height="18" rx="1" fill="#0a181a" stroke="#1d3538" stroke-width="1"/>' +
      '<rect x="577" y="243" width="4" height="5" fill="#ffd88a" opacity=".7"/>' +
      '<rect x="585" y="243" width="4" height="5" fill="#ffd88a" opacity=".35"/>' +
      '<line x1="606" y1="264" x2="606" y2="198" stroke="#071214" stroke-width="2.2"/>' +
      '<path d="M606 202 L604 252 L566 260 Z" fill="#0b1b1d" opacity=".95"/>' +
      '<path d="M609 210 L609 252 L632 260 Z" fill="#091719" opacity=".9"/>' +
      '<path d="M608 196 L624 199 L608 204 Z" fill="#132629" opacity=".9"/>' +
      '<circle class="ship-lantern-glow" cx="606" cy="194" r="13" fill="url(#shipGlow)"/>' +
      '<circle class="ship-lantern-core" cx="606" cy="194" r="2.4" fill="#ffd27c"/>' +
      '</g>' +
      '<polygon class="beam-out" points="800,242 510,192 510,286 800,270" fill="url(#beamOutGrad)" style="mix-blend-mode:screen" aria-hidden="true"/>' +
      '<path d="M520 92 Q580 70 630 86" fill="none" stroke="#9fd0cf" stroke-width="1" opacity=".12"/>' +
      '<path d="M700 110 Q744 128 770 170" fill="none" stroke="#9fd0cf" stroke-width="1.2" opacity=".1"/>' +
      '<circle cx="588" cy="118" r="16" fill="#d7eef0" opacity=".03"/>' +
      '</g>' +
      '<circle cx="640" cy="205" r="141" fill="none" stroke="#7d5627" stroke-width="6" opacity=".85"/>' +
      '<circle cx="640" cy="205" r="145" fill="none" stroke="#1a110b" stroke-width="2"/>' +
      '<line x1="640" y1="60" x2="640" y2="350" stroke="#2a1b12" stroke-width="9"/>' +
      '<line x1="495" y1="205" x2="785" y2="205" stroke="#2a1b12" stroke-width="9"/>' +
      '<line x1="640" y1="60" x2="640" y2="350" stroke="#4c331d" stroke-width="2" opacity=".5"/>' +
      '<line x1="495" y1="205" x2="785" y2="205" stroke="#4c331d" stroke-width="2" opacity=".5"/>' +
      '<circle cx="640" cy="205" r="7" fill="#7d5627" stroke="#2a1b12" stroke-width="2"/>' +
      rivets(640, 205, 150, 18, 2.6, '#8a6128') +
      '<circle class="glint" cx="742" cy="128" r="2.4" fill="#ffe6ad"/>' +
      '</g>';
  }

  function clockGroup() {
    return '' +
      '<g class="obj" data-action="clock" tabindex="0" role="button" aria-label="A stopped wall clock, frozen at 02:15">' +
      '<circle cx="122" cy="190" r="80" fill="#160e0a" opacity=".55"/>' +
      '<circle cx="122" cy="190" r="77" fill="url(#woodFront)" stroke="#4a3018" stroke-width="5"/>' +
      '<circle cx="122" cy="190" r="68" fill="url(#paperGrad)" stroke="#8a6a3a" stroke-width="3"/>' +
      hourTicks(122, 190, 56, 63, 1.4, '#594427') +
      '<text x="122" y="152" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#4a3825">12</text>' +
      '<text x="170" y="197" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#4a3825">3</text>' +
      '<text x="122" y="242" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#4a3825">6</text>' +
      '<text x="74" y="197" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#4a3825">9</text>' +
      '<line x1="122" y1="190" x2="122" y2="142" stroke="#2d2115" stroke-width="3.2" stroke-linecap="round" transform="rotate(90 122 190)"/>' +
      '<line x1="122" y1="190" x2="122" y2="158" stroke="#2d2115" stroke-width="5" stroke-linecap="round" transform="rotate(67.5 122 190)"/>' +
      '<circle cx="122" cy="190" r="4.5" fill="#6d4c21"/>' +
      '<path d="M104 152 l10 16 l-4 13" fill="none" stroke="#7a613f" stroke-width="1" opacity=".7"/>' +
      '<rect x="68" y="276" width="108" height="21" rx="3" fill="url(#brass)" stroke="#4c3112" stroke-width="1.4"/>' +
      '<text x="122" y="290.5" text-anchor="middle" font-family="Courier New, monospace" font-size="8.4" letter-spacing="2.4" fill="#2c1d0d">STOPPED</text>' +
      '<circle class="glint" cx="166" cy="284" r="2" fill="#ffe6ad"/>' +
      '</g>';
  }

  function tideGroup() {
    return '' +
      '<g class="obj" data-action="tide" tabindex="0" role="button" aria-label="Tide table pinned to the wall" transform="rotate(-1.4 308 238)">' +
      '<rect x="238" y="114" width="152" height="252" rx="2" fill="#070505" opacity=".5"/>' +
      '<rect x="232" y="108" width="152" height="252" rx="2" fill="url(#paperGrad)" stroke="#8d7350" stroke-width="1.4"/>' +
      '<circle cx="308" cy="120" r="4" fill="#a8422f" stroke="#5f2219" stroke-width="1"/>' +
      '<text x="308" y="142" text-anchor="middle" font-family="Courier New, monospace" font-size="9.5" letter-spacing="1.4" fill="#3a2b1f">TIDE TABLES</text>' +
      '<text x="308" y="155" text-anchor="middle" font-family="Courier New, monospace" font-size="8" letter-spacing="1.2" fill="#6b5335">DEC 2026</text>' +
      '<line x1="248" y1="163" x2="368" y2="163" stroke="#7a5f3c" stroke-width="1"/>' +
      '<text x="248" y="181" font-family="Courier New, monospace" font-size="8" fill="#3a2b1f">HIGH</text>' +
      '<text x="368" y="181" text-anchor="end" font-family="Courier New, monospace" font-size="8" fill="#3a2b1f">04:10</text>' +
      '<text x="248" y="196" font-family="Courier New, monospace" font-size="8" fill="#3a2b1f">LOW</text>' +
      '<text x="368" y="196" text-anchor="end" font-family="Courier New, monospace" font-size="8" fill="#3a2b1f">22:15</text>' +
      '<text x="248" y="211" font-family="Courier New, monospace" font-size="8" fill="#3a2b1f">RANGE</text>' +
      '<text x="368" y="211" text-anchor="end" font-family="Courier New, monospace" font-size="8" fill="#3a2b1f">3.1 m</text>' +
      '<line x1="248" y1="220" x2="368" y2="220" stroke="#7a5f3c" stroke-width="1"/>' +
      '<text x="248" y="241" font-family="Georgia, serif" font-style="italic" font-size="10.5" fill="#5a3a28">flood mark</text>' +
      '<text x="352" y="249" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#8f2f22">5</text>' +
      '<ellipse cx="352" cy="241" rx="17" ry="15" fill="none" stroke="#a8422f" stroke-width="1.7" transform="rotate(-8 352 241)"/>' +
      '<path d="M300 236 q-12 3 -14 12" fill="none" stroke="#a8422f" stroke-width="1.3" marker-end=""/>' +
      '<path d="M288 248 l-3 6 l7 -5" fill="#a8422f"/>' +
      '<path d="M248 284 q12 -8 24 0 t24 0 t24 0 t24 0" fill="none" stroke="#6c593c" stroke-width="1.1" opacity=".6"/>' +
      '<path d="M248 296 q12 -8 24 0 t24 0 t24 0 t24 0" fill="none" stroke="#6c593c" stroke-width="1.1" opacity=".45"/>' +
      '<text x="308" y="338" text-anchor="middle" font-family="Courier New, monospace" font-size="7" letter-spacing="1.6" fill="#7b5a3a">KEEP THE LIGHT</text>' +
      '<circle class="glint" cx="364" cy="228" r="2.1" fill="#ffe6ad"/>' +
      '</g>';
  }

  function calendarGroup() {
    return '' +
      '<g class="obj" data-action="calendar" tabindex="0" role="button" aria-label="Wall calendar turned to December 2026">' +
      '<rect x="1008" y="58" width="86" height="100" rx="2" fill="#0a0706" opacity=".5"/>' +
      '<rect x="1002" y="54" width="86" height="100" rx="2" fill="url(#paperGrad)" stroke="#8d7350" stroke-width="1.3"/>' +
      '<rect x="1002" y="54" width="86" height="21" rx="2" fill="#8f2f22" opacity=".82"/>' +
      '<text x="1045" y="69" text-anchor="middle" font-family="Courier New, monospace" font-size="9" letter-spacing="2" fill="#f4e2bd">DEC</text>' +
      '<text x="1045" y="104" text-anchor="middle" font-family="Georgia, serif" font-size="25" fill="#3a2b1f">2026</text>' +
      '<line x1="1012" y1="114" x2="1078" y2="114" stroke="#7a5f3c" stroke-width=".8" opacity=".6"/>' +
      '<line x1="1012" y1="124" x2="1078" y2="124" stroke="#7a5f3c" stroke-width=".8" opacity=".45"/>' +
      '<line x1="1012" y1="134" x2="1078" y2="134" stroke="#7a5f3c" stroke-width=".8" opacity=".35"/>' +
      '<circle cx="1068" cy="86" r="3" fill="#8f2f22" opacity=".65"/>' +
      '</g>';
  }

  function deskGroup() {
    return '' +
      '<g aria-hidden="true">' +
      '<path d="M34 446 L408 439 L399 471 L46 475 Z" fill="url(#woodTop)" stroke="#160e09" stroke-width="2"/>' +
      '<path d="M46 475 L399 471 L396 488 L48 492 Z" fill="#2a1a10" stroke="#130c08" stroke-width="1.5"/>' +
      '<path d="M58 490 L78 490 L78 596 L60 596 Z" fill="url(#woodFront)" stroke="#120b08" stroke-width="1.5"/>' +
      '<path d="M350 486 L370 486 L368 596 L348 596 Z" fill="url(#woodFront)" stroke="#120b08" stroke-width="1.5"/>' +
      '<rect x="90" y="488" width="272" height="99" fill="url(#woodFront)" stroke="#1a100a" stroke-width="1.6"/>' +
      '<path d="M100 498 L340 495" stroke="#4f3722" stroke-width="1" opacity=".4"/>' +
      '<path d="M100 574 L344 571" stroke="#0b0705" stroke-width="2" opacity=".5"/>' +
      '<rect x="128" y="492" width="202" height="78" rx="2" fill="#120b08"/>' +
      '</g>' +
      '<g class="obj drawer-hit" data-action="drawer" tabindex="0" role="button" aria-label="Work desk drawer with a brass keypad">' +
      '<g class="drawer-inside">' +
      '<rect x="132" y="495" width="194" height="72" rx="1" fill="#160c08" stroke="#4a3018" stroke-width="2"/>' +
      '<rect x="136" y="499" width="186" height="64" fill="url(#drawerLining)"/>' +
      '<path d="M136 499 H322 V515 Q230 524 136 515 Z" fill="#0a0604" opacity=".58"/>' +
      '<rect x="142" y="505" width="174" height="52" rx="2" fill="none" stroke="#8c5a30" stroke-width="1" opacity=".35"/>' +
      '<path d="M144 554 H314" stroke="#7a4a2c" stroke-width="1" opacity=".45"/>' +
      '<path d="M144 557 H314" stroke="#120b07" stroke-width="1.5" opacity=".55"/>' +
      '<g class="obj drawer-item" id="drawer-fuse" data-action="drawer-fuse" tabindex="0" role="button" aria-label="A ceramic fuse in the drawer">' +
      '<rect x="166" y="514" width="13" height="30" rx="2" fill="#b98a3f" stroke="#5c3d18" stroke-width="1"/>' +
      '<rect x="179" y="510" width="34" height="38" rx="3" fill="#ded0b2" stroke="#8f7a58" stroke-width="1.3"/>' +
      '<rect x="213" y="514" width="13" height="30" rx="2" fill="#b98a3f" stroke="#5c3d18" stroke-width="1"/>' +
      '<path d="M186 518v22M196 518v22M206 518v22" stroke="#a89271" stroke-width="1" opacity=".7"/>' +
      '<circle class="glint" cx="196" cy="508" r="2" fill="#ffe6ad"/>' +
      '</g>' +
      '<g class="obj drawer-item" id="drawer-halfnote" data-action="drawer-halfnote" tabindex="0" role="button" aria-label="Half of a torn note in the drawer">' +
      '<path d="M250 512 l48 0 l-4 12 l5 14 l-6 13 l-43 0 z" fill="#e6d7b8" stroke="#9a7c4c" stroke-width="1.2"/>' +
      '<path d="M258 524 h28 M258 532 h24 M258 540 h26" stroke="#6d5738" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>' +
      '<circle class="glint" cx="276" cy="510" r="2" fill="#ffe6ad"/>' +
      '</g>' +
      '</g>' +
      '<g class="drawer-front">' +
      '<rect x="132" y="495" width="194" height="72" rx="1" fill="url(#woodFront)" stroke="#4a3018" stroke-width="1.6"/>' +
      '<path d="M142 503 L316 501" stroke="#5b3f25" stroke-width="1" opacity=".5"/>' +
      '<path d="M142 558 L316 556" stroke="#0c0805" stroke-width="2" opacity=".6"/>' +
      '<rect x="252" y="505" width="62" height="52" rx="3" fill="url(#brassDark)" stroke="#3d2810" stroke-width="1.4"/>' +
      '<rect x="258" y="510" width="50" height="15" rx="2" fill="#0b0906" stroke="#5c3d18" stroke-width="1"/>' +
      '<text x="283" y="521" text-anchor="middle" font-family="Courier New, monospace" font-size="8" letter-spacing="2" fill="#c9a56a">_ _ _</text>' +
      '<g fill="#d8b36e">' +
      '<rect x="260" y="531" width="10" height="7" rx="1"/><rect x="274" y="531" width="10" height="7" rx="1"/><rect x="288" y="531" width="10" height="7" rx="1"/>' +
      '<rect x="260" y="542" width="10" height="7" rx="1"/><rect x="274" y="542" width="10" height="7" rx="1"/><rect x="288" y="542" width="10" height="7" rx="1"/>' +
      '</g>' +
      '<circle cx="246" cy="531" r="2.6" fill="#c9a56a"/><circle cx="246" cy="543" r="2.6" fill="#c9a56a"/>' +
      '<circle class="glint" cx="306" cy="512" r="1.8" fill="#ffe6ad"/>' +
      '</g>' +
      '</g>' +
      '<g class="obj desk-note" data-action="note" tabindex="0" role="button" aria-label="A folded note on the desk" transform="rotate(-7 168 447)">' +
      '<path d="M124 418 l84 -2 l-2 58 l-82 3 z" fill="url(#paperGrad)" stroke="#9a7c4c" stroke-width="1.2"/>' +
      '<path d="M132 432 l66 -2 M132 440 l66 -2 M132 448 l50 -2 M132 456 l58 -2" stroke="#6d5738" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>' +
      '<path d="M124 418 l18 8 l-18 8" fill="#d3c19c" stroke="#9a7c4c" stroke-width="1"/>' +
      '<circle class="glint" cx="202" cy="424" r="2" fill="#ffe6ad"/>' +
      '</g>' +
      '<g aria-hidden="true">' +
      '<ellipse cx="348" cy="439" rx="23" ry="6" fill="#0b0705" opacity=".8"/>' +
      '<path d="M346 438 L346 400" stroke="#8a6128" stroke-width="3"/>' +
      '<path d="M318 394 Q348 362 378 394 L370 405 Q348 394 326 405 Z" fill="#2f4a33" stroke="#6d8a5a" stroke-width="1.2"/>' +
      '<path d="M318 394 Q348 402 378 394" fill="none" stroke="#8fbd7b" stroke-width="1" opacity=".5"/>' +
      '<circle cx="348" cy="402" r="28" fill="url(#deskGlow)" opacity=".6"/>' +
      '<circle cx="348" cy="400" r="5" fill="#ffe5a9" opacity=".9"/>' +
      '<path d="M286 427 l30 -2 l0 16 l-30 2 z" fill="#4a3a2c" stroke="#20150e" stroke-width="1"/>' +
      '<path d="M316 427 q12 2 12 8 l-12 0 z" fill="#3d2f24" stroke="#20150e" stroke-width="1"/>' +
      '<path d="M232 437 l44 -5" stroke="#b58a4a" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>' +
      '</g>' +
      '<g aria-hidden="true"><path d="M40 446 L410 439" stroke="#6b4a2c" stroke-width="1" opacity=".35"/></g>';
  }

  function lampGroup() {
    return '' +
      '<g aria-hidden="true">' +
      '<ellipse cx="842" cy="455" rx="96" ry="14" fill="#070505" opacity=".7"/>' +
      '<rect x="770" y="432" width="144" height="26" rx="5" fill="url(#brassDark)" stroke="#2b1b0c" stroke-width="1.6"/>' +
      '<rect x="786" y="438" width="112" height="6" rx="3" fill="#c49a52" opacity=".35"/>' +
      '<rect x="808" y="368" width="68" height="70" fill="url(#brassDark)" stroke="#1c110b" stroke-width="1.6"/>' +
      '<path d="M820 372 V434 M842 372 V434 M864 372 V434" stroke="#3d2810" stroke-width="1.2" opacity=".6"/>' +
      '<rect x="798" y="362" width="88" height="12" rx="4" fill="url(#brass)" stroke="#3d2810" stroke-width="1"/>' +
      '<path d="M786 432 L786 330" stroke="#6f4a1c" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M898 432 L898 330" stroke="#6f4a1c" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M803 432 L881 432" stroke="#c49a52" stroke-width="1" opacity=".4"/>' +
      '</g>' +
      '<g class="obj" data-action="lamp" tabindex="0" role="button" aria-label="The great lighthouse lamp, cold and dark, its lens socket empty, with a brass plate reading Lamp No. 7 and a smaller stamp reading Rebuilt 1901">' +
      '<circle class="lamp-glow" cx="842" cy="252" r="184" fill="url(#lampGlow)"/>' +
      '<circle cx="842" cy="252" r="112" fill="#1a120b" stroke="#4c3112" stroke-width="6"/>' +
      '<circle cx="842" cy="252" r="103" fill="url(#brass)" stroke="#2b1b0c" stroke-width="2"/>' +
      '<circle cx="842" cy="252" r="93" fill="url(#brassDark)" stroke="#2b1b0c" stroke-width="2"/>' +
      '<circle cx="842" cy="252" r="86" fill="url(#lampGlass)" stroke="#e0b56b" stroke-width="3"/>' +
      radialLines(842, 252, 32, 85, 32, '#f0d291', 1, '.11') +
      '<circle cx="842" cy="252" r="72" fill="none" stroke="#e6c47f" stroke-width="1.6" opacity=".35"/>' +
      '<circle cx="842" cy="252" r="56" fill="none" stroke="#f0d291" stroke-width="1.6" opacity=".32"/>' +
      '<circle cx="842" cy="252" r="40" fill="none" stroke="#ffe0a0" stroke-width="1.6" opacity=".28"/>' +
      '<circle cx="842" cy="252" r="26" fill="#120b07" stroke="url(#brass)" stroke-width="4"/>' +
      '<rect x="833" y="226" width="18" height="52" rx="4" fill="#2a1c0e" stroke="#b98638" stroke-width="1.4"/>' +
      '<path d="M770 216 Q788 178 820 166" fill="none" stroke="#ffe6ad" stroke-width="3" stroke-linecap="round" opacity=".24"/>' +
      '<path d="M774 228 Q784 198 802 182" fill="none" stroke="#ffe6ad" stroke-width="1.5" stroke-linecap="round" opacity=".2"/>' +
      '<path d="M758 216 Q760 156 842 132 Q924 156 926 216 L906 220 Q900 170 842 156 Q784 170 778 220 Z" fill="url(#brassDark)" stroke="#2b1b0c" stroke-width="2.4"/>' +
      '<path d="M770 204 Q778 166 842 146" fill="none" stroke="#f0cd82" stroke-width="1.4" opacity=".35"/>' +
      '<circle cx="842" cy="126" r="6" fill="url(#brass)" stroke="#3d2810" stroke-width="1"/>' +
      '<circle class="lamp-core" cx="842" cy="252" r="52" fill="url(#coreGlow)"/>' +
      '<circle class="lamp-core" cx="842" cy="252" r="14" fill="#fffbdc"/>' +
      '<circle cx="842" cy="252" r="106" fill="none" stroke="#c49a52" stroke-width="2" stroke-dasharray="4 8" opacity=".45"/>' +
      rivets(842, 252, 106, 16, 2.4, '#b98638') +
      '<rect x="814" y="386" width="56" height="15" rx="2" fill="url(#brassDark)" stroke="#3d2810" stroke-width="1"/>' +
      '<text x="842" y="396.5" text-anchor="middle" font-family="Courier New, monospace" font-size="6.2" letter-spacing="0.4" fill="#f0d291">REBUILT 1901</text>' +
      '<rect x="786" y="426" width="112" height="23" rx="3" fill="url(#brass)" stroke="#3d2810" stroke-width="1.3"/>' +
      '<text x="842" y="441.5" text-anchor="middle" font-family="Courier New, monospace" font-size="8.6" letter-spacing="1.4" fill="#2c1d0d">LAMP No. 7</text>' +
      '<circle class="glint" cx="912" cy="186" r="2.2" fill="#ffe6ad"/>' +
      '</g>' +
      '<polygon class="beam" points="926,232 1114,104 1114,600 926,292" fill="url(#beamGrad)" style="mix-blend-mode:screen" aria-hidden="true"/>';
  }

  function breakerGroup() {
    return '' +
      '<g class="obj" data-action="breaker" tabindex="0" role="button" aria-label="Breaker box with an empty fuse socket">' +
      '<rect x="968" y="164" width="118" height="166" rx="3" fill="url(#iron)" stroke="#0d1211" stroke-width="3"/>' +
      '<rect x="975" y="171" width="104" height="152" fill="#121817" stroke="#2c3533" stroke-width="1.5"/>' +
      '<path d="M968 176 L946 166 L946 328 L968 318 Z" fill="#3a4140" stroke="#151a19" stroke-width="2"/>' +
      '<text x="1027" y="188" text-anchor="middle" font-family="Courier New, monospace" font-size="7" letter-spacing="1.2" fill="#b6c0bb">MAIN LAMP</text>' +
      '<text x="1027" y="198" text-anchor="middle" font-family="Courier New, monospace" font-size="6" letter-spacing="1" fill="#7d8a85">30 A</text>' +
      '<rect x="1002" y="219" width="50" height="14" rx="2" fill="#2c2620" stroke="#5c3d18" stroke-width="1"/>' +
      '<text x="1027" y="229" text-anchor="middle" font-family="Courier New, monospace" font-size="6" fill="#bda678">FUSE</text>' +
      '<rect x="1008" y="239" width="38" height="50" rx="2" fill="#0a0806" stroke="#3d2810" stroke-width="1.4"/>' +
      '<rect class="breaker-fuse" x="1014" y="245" width="9" height="36" rx="2" fill="#b98a3f"/>' +
      '<rect class="breaker-fuse" x="1023" y="242" width="15" height="42" rx="2" fill="#ded0b2"/>' +
      '<rect class="breaker-fuse" x="1038" y="245" width="9" height="36" rx="2" fill="#b98a3f"/>' +
      '<path d="M1054 240 L1054 282" stroke="#202624" stroke-width="7"/>' +
      '<path d="M1054 244 L1066 236" stroke="#a8422f" stroke-width="6" stroke-linecap="round"/>' +
      '<circle class="power-led" cx="1064" cy="212" r="4" fill="#4a2b2b" stroke="#151a19" stroke-width="1"/>' +
      '<path d="M982 305 q8 -16 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#7a4a22" stroke-width="2" opacity=".55"/>' +
      '<path d="M982 311 q8 -16 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#4a2d16" stroke-width="1.6" opacity=".5"/>' +
      '<circle cx="1027" cy="205" r="2" fill="#0b0f0e"/>' +
      '<circle class="glint" cx="1080" cy="212" r="2" fill="#ffe6ad"/>' +
      '</g>';
  }

  function chestGroup() {
    return '' +
      '<g transform="translate(22,16)">' +
      '<g aria-hidden="true">' +
      '<ellipse cx="962" cy="590" rx="112" ry="14" fill="#070505" opacity=".75"/>' +
      '</g>' +
      '<g class="obj" data-action="chest" tabindex="0" role="button" aria-label="A sea chest with a three-wheel combination lock">' +
      '<rect x="872" y="480" width="184" height="106" rx="5" fill="url(#woodFront)" stroke="#120b08" stroke-width="3"/>' +
      '<path d="M884 490 L1044 490" stroke="#5b3f25" stroke-width="1" opacity=".4"/>' +
      '<path d="M884 574 L1044 574" stroke="#0b0705" stroke-width="2" opacity=".5"/>' +
      '<rect x="890" y="486" width="14" height="94" fill="#2b2f2d" stroke="#0d1211" stroke-width="1"/>' +
      '<rect x="1024" y="486" width="14" height="94" fill="#2b2f2d" stroke="#0d1211" stroke-width="1"/>' +
      '<rect x="922" y="516" width="88" height="40" rx="4" fill="url(#brassDark)" stroke="#2b1b0c" stroke-width="1.6"/>' +
      '<g font-family="Courier New, monospace" font-size="15" fill="#ffe2ad" text-anchor="middle">' +
      '<circle cx="940" cy="532" r="10" fill="#0b0805" stroke="#8a6128" stroke-width="1.2"/><text id="chest-dial-0" x="940" y="537">0</text>' +
      '<circle cx="962" cy="532" r="10" fill="#0b0805" stroke="#8a6128" stroke-width="1.2"/><text id="chest-dial-1" x="962" y="537">0</text>' +
      '<circle cx="984" cy="532" r="10" fill="#0b0805" stroke="#8a6128" stroke-width="1.2"/><text id="chest-dial-2" x="984" y="537">0</text>' +
      '</g>' +
      '<rect x="928" y="546" width="76" height="5" rx="2" fill="#8a6128" opacity=".5"/>' +
      '<circle class="glint" cx="1012" cy="508" r="2" fill="#ffe6ad"/>' +
      '</g>' +
      '<g class="chest-lid" aria-hidden="true">' +
      '<path d="M866 484 Q866 436 962 436 Q1058 436 1058 484 L1058 494 L866 494 Z" fill="url(#woodTop)" stroke="#120b08" stroke-width="3"/>' +
      '<path d="M876 472 Q876 446 962 446 Q1048 446 1048 472" fill="none" stroke="#6b4a2c" stroke-width="1" opacity=".5"/>' +
      '<rect x="890" y="450" width="141" height="12" fill="#2b2f2d" stroke="#0d1211" stroke-width="1"/>' +
      '<rect x="922" y="482" width="80" height="10" rx="2" fill="url(#brassDark)" stroke="#2b1b0c" stroke-width="1"/>' +
      '<circle cx="962" cy="487" r="3" fill="#c9a56a"/>' +
      '</g>' +
      '<g class="chest-inside" aria-hidden="true">' +
      '<ellipse cx="962" cy="484" rx="70" ry="25" fill="#140c07" opacity=".94"/>' +
      '<rect x="926" y="470" width="72" height="13" rx="6" fill="#7a3328" transform="rotate(-7 962 476)"/>' +
      '<rect x="956" y="469" width="8" height="14" rx="2" fill="#d9a94f" opacity=".82" transform="rotate(-7 962 476)"/>' +
      '<circle cx="962" cy="472" r="12" fill="#bfe0dd" stroke="#b98638" stroke-width="4" opacity=".8"/>' +
      '<ellipse cx="962" cy="478" rx="58" ry="18" fill="#ffb347" opacity=".2" filter="url(#softGlow)"/>' +
      '</g>' +
      '</g>';
  }

  function doorGroup() {
    return '' +
      '<g aria-hidden="true">' +
      '<rect x="1100" y="80" width="176" height="528" rx="4" fill="#1a100b" stroke="#0b0705" stroke-width="4"/>' +
      '<rect x="1110" y="92" width="156" height="508" rx="3" fill="#0a0806"/>' +
      '</g>' +
      '<g class="doorway-light" aria-hidden="true">' +
      '<path d="M1122 600 L1122 152 Q1122 108 1194 108 Q1266 108 1266 152 L1266 600 Z" fill="url(#doorLight)"/>' +
      '<path d="M1122 600 L1122 152 Q1122 108 1194 108 Q1266 108 1266 152 L1266 600 Z" fill="none" stroke="#fff0c4" stroke-width="4" opacity=".55"/>' +
      '<ellipse cx="1194" cy="430" rx="100" ry="150" fill="#fff3cc" opacity=".16" filter="url(#wideGlow)"/>' +
      '</g>' +
      '<g class="door-leaf">' +
      '<path d="M1122 596 L1122 152 Q1122 110 1194 110 Q1266 110 1266 152 L1266 596 Z" fill="url(#woodFront)" stroke="#0f0906" stroke-width="3"/>' +
      '<path d="M1134 580 L1134 160 Q1134 124 1194 124 Q1254 124 1254 160 L1254 580 Z" fill="none" stroke="#4f3722" stroke-width="1.2" opacity=".55"/>' +
      '<rect x="1126" y="214" width="134" height="16" fill="#2b2f2d" stroke="#0d1211" stroke-width="1"/>' +
      '<rect x="1126" y="374" width="134" height="16" fill="#2b2f2d" stroke="#0d1211" stroke-width="1"/>' +
      '<rect x="1126" y="524" width="134" height="16" fill="#2b2f2d" stroke="#0d1211" stroke-width="1"/>' +
      '<circle cx="1133" cy="222" r="2" fill="#0b0d0c"/><circle cx="1252" cy="222" r="2" fill="#0b0d0c"/>' +
      '<circle cx="1133" cy="382" r="2" fill="#0b0d0c"/><circle cx="1252" cy="382" r="2" fill="#0b0d0c"/>' +
      '<circle cx="1133" cy="532" r="2" fill="#0b0d0c"/><circle cx="1252" cy="532" r="2" fill="#0b0d0c"/>' +
      '<circle cx="1194" cy="174" r="29" fill="#0b1719" stroke="url(#brass)" stroke-width="6"/>' +
      '<circle cx="1194" cy="174" r="22" fill="#153236" stroke="#0a1112" stroke-width="1"/>' +
      '<path d="M1178 178 q8 -7 16 0 t16 0" fill="none" stroke="#4d7e7c" stroke-width="1.2" opacity=".6"/>' +
      '<rect x="1146" y="322" width="96" height="126" rx="3" fill="url(#brassDark)" stroke="#2b1b0c" stroke-width="1.8"/>' +
      '<rect x="1153" y="329" width="82" height="20" rx="2" fill="#0b0906" stroke="#5c3d18" stroke-width="1"/>' +
      '<g id="door-display" font-family="Courier New, monospace" font-size="10" letter-spacing="3" fill="#c9a56a" text-anchor="middle">' +
      '<text x="1194" y="343">_ _ _</text></g>' +
      '<g fill="#d8b36e">' +
      '<rect x="1156" y="358" width="18" height="12" rx="1"/><rect x="1180" y="358" width="18" height="12" rx="1"/><rect x="1204" y="358" width="18" height="12" rx="1"/>' +
      '<rect x="1156" y="376" width="18" height="12" rx="1"/><rect x="1180" y="376" width="18" height="12" rx="1"/><rect x="1204" y="376" width="18" height="12" rx="1"/>' +
      '<rect x="1156" y="394" width="18" height="12" rx="1"/><rect x="1180" y="394" width="18" height="12" rx="1"/><rect x="1204" y="394" width="18" height="12" rx="1"/>' +
      '<rect x="1156" y="412" width="18" height="12" rx="1"/><rect x="1180" y="412" width="18" height="12" rx="1"/><rect x="1204" y="412" width="18" height="12" rx="1"/>' +
      '</g>' +
      '<rect x="1232" y="384" width="11" height="40" rx="4" fill="url(#brass)" stroke="#3d2810" stroke-width="1.2"/>' +
      '<circle class="glint" cx="1260" cy="340" r="2" fill="#ffe6ad"/>' +
      '</g>' +
      '<g class="door-code" aria-hidden="true" filter="url(#softGlow)">' +
      '<text x="1238" y="252" text-anchor="middle" font-family="Courier New, monospace" font-size="25" font-weight="bold" fill="#ffecc0">' + LR.PUZZLES.codes.door.charAt(0) + '</text>' +
      '<text x="1160" y="283" text-anchor="middle" font-family="Courier New, monospace" font-size="25" font-weight="bold" fill="#ffecc0">' + LR.PUZZLES.codes.door.charAt(1) + '</text>' +
      '<text x="1224" y="314" text-anchor="middle" font-family="Courier New, monospace" font-size="25" font-weight="bold" fill="#ffecc0">' + LR.PUZZLES.codes.door.charAt(2) + '</text>' +
      '</g>' +
      '<rect class="obj door-hit" data-action="door" tabindex="0" role="button" aria-label="The last door, with a keypad" x="1110" y="92" width="160" height="508" fill="transparent"/>' +
      '<g class="obj" data-action="plaque" tabindex="0" role="button" aria-label="Brass plaque reading EST. 1871">' +
      '<rect x="1124" y="54" width="140" height="25" rx="2" fill="url(#brass)" stroke="#3d2810" stroke-width="1.4"/>' +
      '<text x="1194" y="70.5" text-anchor="middle" font-family="Courier New, monospace" font-size="9" letter-spacing="2" fill="#2c1d0d">EST. 1871</text>' +
      '</g>';
  }

  function floorDetails() {
    return '' +
      '<g aria-hidden="true">' +
      '<path d="M490 600 Q640 570 790 600" fill="none" stroke="#332217" stroke-width="2" opacity=".5"/>' +
      '<ellipse cx="962" cy="614" rx="78" ry="9" fill="#0b0705" opacity=".5"/>' +
      '<ellipse class="floor-glow" cx="900" cy="606" rx="330" ry="58" fill="url(#floorGlow)"/>' +
      '<path d="M0 600 H1280" stroke="#0a0705" stroke-width="4" opacity=".7"/>' +
      '</g>';
  }

  function build(svg) {
    svg.innerHTML = defs() + wall() + windowGroup() + clockGroup() + tideGroup() +
      calendarGroup() + deskGroup() + lampGroup() + breakerGroup() + chestGroup() +
      doorGroup() + floorDetails();

    var refs = {
      note: svg.querySelector('.desk-note'),
      drawerFuse: svg.querySelector('#drawer-fuse'),
      drawerHalfnote: svg.querySelector('#drawer-halfnote'),
      chestDials: [
        svg.querySelector('#chest-dial-0'),
        svg.querySelector('#chest-dial-1'),
        svg.querySelector('#chest-dial-2')
      ],
      doorDisplay: svg.querySelector('#door-display text')
    };
    refs.lamp = svg.querySelector('[data-action="lamp"]');

    function takeNote() {
      if (!refs.note) { return; }
      refs.note.classList.add('taken');
      refs.note.style.pointerEvents = 'none';
      refs.note.setAttribute('tabindex', '-1');
      refs.note.setAttribute('aria-hidden', 'true');
    }

    function takeDrawerItem(which) {
      var el = which === 'fuse' ? refs.drawerFuse : refs.drawerHalfnote;
      if (!el) { return; }
      el.classList.add('taken');
      el.style.pointerEvents = 'none';
      el.setAttribute('tabindex', '-1');
      el.setAttribute('aria-hidden', 'true');
    }

    function setLampOn(on) {
      var stage = svg.closest('#stage');
      if (stage) { stage.classList.toggle('lit', Boolean(on)); }
      if (refs.lamp) {
        refs.lamp.setAttribute('aria-label', on
          ? 'The great lighthouse lamp, blazing, its beam falling on the door'
          : 'The great lighthouse lamp, cold and dark, its lens socket empty, with a brass plate reading Lamp No. 7 and a stamp reading Rebuilt 1901');
      }
    }

    function setLampPowered(on) {
      var stage = svg.closest('#stage');
      if (stage) { stage.classList.toggle('powered', Boolean(on)); }
      if (refs.lamp && !(stage && stage.classList.contains('lit'))) {
        refs.lamp.setAttribute('aria-label', on
          ? 'The great lighthouse lamp, burning dimly without its lens'
          : 'The great lighthouse lamp, cold and dark, its lens socket empty, with a brass plate reading Lamp No. 7 and a stamp reading Rebuilt 1901');
      }
    }

    function setOpen(which, on) {
      var stage = svg.closest('#stage');
      if (!stage) { return; }
      var cls = which + '-open';
      stage.classList.toggle(cls, Boolean(on));
    }

    function showChestCode(code) {
      for (var i = 0; i < 3; i++) {
        if (refs.chestDials[i]) { refs.chestDials[i].textContent = code.charAt(i); }
      }
    }

    function setDoorDisplay(text, dead) {
      if (!refs.doorDisplay) { return; }
      refs.doorDisplay.textContent = text;
      refs.doorDisplay.setAttribute('fill', dead ? '#5a5146' : '#c9a56a');
    }

    return {
      refs: refs,
      takeNote: takeNote,
      takeDrawerItem: takeDrawerItem,
      setLampOn: setLampOn,
      setLampPowered: setLampPowered,
      openDrawer: function (on) { setOpen('drawer', on); },
      openChest: function (on) { setOpen('chest', on); },
      openDoor: function (on) { setOpen('door', on); },
      showChestCode: showChestCode,
      setDoorDisplay: setDoorDisplay
    };
  }

  LR.Scene = { build: build };
})();
