import fs from 'fs';
import path from 'path';

// Parámetros geométricos exactos calculados a partir de la imagen de referencia media_1796001401617_2fc6859d.png
// R=29.0, H = R * sqrt(3) / 2 = 25.11, dy = 57.5, dx = 48.5
const R = 29.0;
const rDraw = 26.8; // Deja una holgura limpia de 3.5px entre hexágonos
const H = (R * Math.sqrt(3)) / 2; // 25.11
const dy = 2 * H + 6.0; // 56.2px separación vertical entre centros de la misma columna
const dx = 1.5 * R + 4.5; // 48.0px separación horizontal entre columnas adyacentes

function getHexPolygon(cx, cy, r, flipX = false, flipY = false, w = 340, h = 380) {
  const pts = [];
  // 6 vértices con orientación flat-topped (lados superior e inferior horizontales)
  // Ángulos: 240° (top-left), 300° (top-right), 0° (right-point), 60° (bottom-right), 120° (bottom-left), 180° (left-point)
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

function generateSvg({ width = 340, height = 380, flipX = false, flipY = false }) {
  // Configuración del racimo esquinero idéntico a la imagen adjunta:
  // Columna 0 (derecha / borde): entra desde el borde de la pantalla
  // Columna 1 (intermedia): 4 hexágonos
  // Columna 2 (intermedia): 3 hexágonos
  // Columna 3 (punta saliente hacia el interior): 1 hexágono prominente (Hex 1)
  
  const yBase = height - 200;
  const cxRight = width - 18; // Borde derecho

  const cells = [
    // Columna en el borde (sangra hacia la derecha)
    { cx: cxRight, cy: yBase - 1.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase - 0.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 0.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 1.5 * dy, type: 'solid' },
    { cx: cxRight, cy: yBase + 2.5 * dy, type: 'solid' },
    // Hexágonos adicionales hacia el exterior para asegurar que no quede corte brusco
    { cx: cxRight + dx, cy: yBase - dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase, type: 'solid' },
    { cx: cxRight + dx, cy: yBase + dy, type: 'solid' },
    { cx: cxRight + dx, cy: yBase + 2 * dy, type: 'solid' },

    // Columna 1 (hacia el interior por 1 paso dx)
    { cx: cxRight - dx, cy: yBase - dy, type: 'warm' },
    { cx: cxRight - dx, cy: yBase, type: 'solid' },
    { cx: cxRight - dx, cy: yBase + dy, type: 'solid' },
    { cx: cxRight - dx, cy: yBase + 2 * dy, type: 'solid' },
    { cx: cxRight - dx, cy: yBase + 3 * dy, type: 'warm' },

    // Columna 2 (hacia el interior por 2 pasos dx)
    { cx: cxRight - 2 * dx, cy: yBase - 0.5 * dy, type: 'faint' },
    { cx: cxRight - 2 * dx, cy: yBase + 0.5 * dy, type: 'solid' },
    { cx: cxRight - 2 * dx, cy: yBase + 1.5 * dy, type: 'solid' },
    { cx: cxRight - 2 * dx, cy: yBase + 2.5 * dy, type: 'warm' },

    // Columna 3 (punta solitaria que asoma hacia el interior de la pantalla, idéntica a Hex 1 de la foto)
    { cx: cxRight - 3 * dx, cy: yBase + dy, type: 'solid' },
    { cx: cxRight - 3 * dx, cy: yBase, type: 'faint' }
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
    '        fill: rgba(250, 240, 216, 0.45);',
    '        stroke: #EEDBBB;',
    '        stroke-width: 1.8;',
    '        stroke-linejoin: round;',
    '      }',
    '    </style>',
    '  </defs>',
    '  <!-- Panal de Miel Esquinero Fiel a la Fotografía de Referencia -->'
  ];

  for (const cell of cells) {
    const pts = getHexPolygon(cell.cx, cell.cy, rDraw, flipX, flipY, width, height);
    svgLines.push(`  <polygon class="hc-${cell.type}" points="${pts}" />`);
  }

  svgLines.push('</svg>');
  return svgLines.join('\n');
}

// Generar para esquina derecha
const svgRight = generateSvg({ width: 340, height: 420, flipX: false, flipY: false });
fs.writeFileSync('imgs/honeycomb-corner-right.svg', svgRight, 'utf8');
fs.writeFileSync('mockups/imgs/honeycomb-corner-right.svg', svgRight, 'utf8');

// Generar para esquina izquierda (reflejada horizontal y verticalmente)
const svgLeft = generateSvg({ width: 340, height: 420, flipX: true, flipY: true });
fs.writeFileSync('imgs/honeycomb-corner-left.svg', svgLeft, 'utf8');
fs.writeFileSync('mockups/imgs/honeycomb-corner-left.svg', svgLeft, 'utf8');

console.log('SVGs generados exitosamente en imgs/ y mockups/imgs/');
