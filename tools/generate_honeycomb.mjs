import fs from 'fs';

// Parámetros geométricos exactos calculados a partir de la imagen de referencia
const R = 29.0;
const rDraw = 26.8; // Holgura limpia de 3.5px entre celdas
const H = (R * Math.sqrt(3)) / 2; // 25.11
const dy = 2 * H + 6.0; // 56.2px separación vertical entre centros
const dx = 1.5 * R + 4.5; // 48.0px separación horizontal entre columnas

function getHexPolygon(cx, cy, r, flipX = false, flipY = false, w = 580, h = 680) {
  const pts = [];
  // 6 vértices con orientación flat-topped (lados superior e inferior horizontales)
  const angles = [240, 300, 0, 60, 120, 180];
  for (const deg of angles) {
    const rad = (deg * Math.PI) / 180;
    let px = cx + r * Math.cos(rad);
    let py = cy + r * Math.sin(rad);
    if (flipX) px = w - px;
    if (flipY) py = h - py;
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

function generateExpandedCornerSvg({ width = 580, height = 680, flipX = false, flipY = false }) {
  const yBase = height - 320;
  const cxRight = width - 18; // Borde derecho

  // Definición de columnas decrecientes desde el borde hacia el centro
  const cells = [
    // --- COLUMNA 0 (Sangrado en el borde exterior derecho) ---
    { cx: cxRight, cy: yBase - 4.5 * dy, type: 'warm' },
    { cx: cxRight, cy: yBase - 3.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase - 2.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase - 1.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase - 0.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 0.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 1.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 2.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 3.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 4.5 * dy, type: 'warm' },
    // Hexágonos adicionales sangrando al exterior
    { cx: cxRight + dx, cy: yBase - 4 * dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase - 3 * dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase - 2 * dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase - dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase, type: 'solid' },
    { cx: cxRight + dx, cy: yBase + dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase + 2 * dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase + 3 * dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase + 4 * dy, type: 'solid' },

    // --- COLUMNA 1 (Paso 1 hacia el interior) ---
    { cx: cxRight - dx, cy: yBase - 4 * dy, type: 'faint' },
    { cx: cxRight - dx, cy: yBase - 3 * dy, type: 'warm' },
    { cx: cxRight - dx, cy: yBase - 2 * dy, type: 'solid' },
    { cx: cxRight - dx, cy: yBase - dy, type: 'solid' },
    { cx: cxRight - dx, cy: yBase, type: 'solid' },
    { cx: cxRight - dx, cy: yBase + dy, type: 'solid' },
    { cx: cxRight - dx, cy: yBase + 2 * dy, type: 'solid' },
    { cx: cxRight - dx, cy: yBase + 3 * dy, type: 'solid' },
    { cx: cxRight - dx, cy: yBase + 4 * dy, type: 'warm' },
    { cx: cxRight - dx, cy: yBase + 5 * dy, type: 'faint' },

    // --- COLUMNA 2 (Paso 2 hacia el interior) ---
    { cx: cxRight - 2 * dx, cy: yBase - 2.5 * dy, type: 'faint' },
    { cx: cxRight - 2 * dx, cy: yBase - 1.5 * dy, type: 'warm' },
    { cx: cxRight - 2 * dx, cy: yBase - 0.5 * dy, type: 'solid' },
    { cx: cxRight - 2 * dx, cy: yBase + 0.5 * dy, type: 'solid' },
    { cx: cxRight - 2 * dx, cy: yBase + 1.5 * dy, type: 'solid' },
    { cx: cxRight - 2 * dx, cy: yBase + 2.5 * dy, type: 'solid' },
    { cx: cxRight - 2 * dx, cy: yBase + 3.5 * dy, type: 'warm' },

    // --- COLUMNA 3 (Paso 3 hacia el interior) ---
    { cx: cxRight - 3 * dx, cy: yBase - 1 * dy, type: 'faint' },
    { cx: cxRight - 3 * dx, cy: yBase, type: 'warm' },
    { cx: cxRight - 3 * dx, cy: yBase + dy, type: 'solid' },
    { cx: cxRight - 3 * dx, cy: yBase + 2 * dy, type: 'solid' },
    { cx: cxRight - 3 * dx, cy: yBase + 3 * dy, type: 'warm' },

    // --- COLUMNA 4 (Paso 4 hacia el interior) ---
    { cx: cxRight - 4 * dx, cy: yBase - 0.5 * dy, type: 'faint' },
    { cx: cxRight - 4 * dx, cy: yBase + 0.5 * dy, type: 'warm' },
    { cx: cxRight - 4 * dx, cy: yBase + 1.5 * dy, type: 'solid' },
    { cx: cxRight - 4 * dx, cy: yBase + 2.5 * dy, type: 'faint' },

    // --- COLUMNA 5 (Paso 5 hacia el interior) ---
    { cx: cxRight - 5 * dx, cy: yBase + dy, type: 'solid' },
    { cx: cxRight - 5 * dx, cy: yBase + 2 * dy, type: 'faint' },

    // --- COLUMNA 6 (Punta solitaria prominente que se adentra con elegancia) ---
    { cx: cxRight - 6 * dx, cy: yBase + 1.5 * dy, type: 'warm' }
  ];

  const svgLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">`,
    '  <defs>',
    '    <style>',
    '      .hc-solid {',
    '        fill: #F8E9CA;',
    '        stroke: #E5CCA0;',
    '        stroke-width: 2.2;',
    '        stroke-linejoin: round;',
    '      }',
    '      .hc-warm {',
    '        fill: #FAF0D8;',
    '        stroke: #ECD4AB;',
    '        stroke-width: 2;',
    '        stroke-linejoin: round;',
    '      }',
    '      .hc-faint {',
    '        fill: rgba(250, 240, 216, 0.5);',
    '        stroke: #EEDBBB;',
    '        stroke-width: 1.8;',
    '        stroke-linejoin: round;',
    '      }',
    '    </style>',
    '  </defs>',
    '  <!-- Panal de Miel Esquinero Ampliado y Responsivo -->'
  ];

  for (const cell of cells) {
    const pts = getHexPolygon(cell.cx, cell.cy, rDraw, flipX, flipY, width, height);
    svgLines.push(`  <polygon class="hc-${cell.type}" points="${pts}" />`);
  }

  svgLines.push('</svg>');
  return svgLines.join('\n');
}

// Generar para esquina derecha e izquierda
const svgRight = generateExpandedCornerSvg({ width: 580, height: 680, flipX: false, flipY: false });
fs.writeFileSync('imgs/honeycomb-corner-right.svg', svgRight, 'utf8');
fs.writeFileSync('mockups/imgs/honeycomb-corner-right.svg', svgRight, 'utf8');

const svgLeft = generateExpandedCornerSvg({ width: 580, height: 680, flipX: true, flipY: true });
fs.writeFileSync('imgs/honeycomb-corner-left.svg', svgLeft, 'utf8');
fs.writeFileSync('mockups/imgs/honeycomb-corner-left.svg', svgLeft, 'utf8');

console.log('SVGs esquineros ampliados generados en imgs/ y mockups/imgs/');
