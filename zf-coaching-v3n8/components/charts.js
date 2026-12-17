// Small hand-drawn SVG charts for the dashboards: bars, a line with its area, and
// a ring split into parts. No chart library: each is a few hundred bytes of
// markup, follows the theme through CSS variables, and draws itself in once
// (styles in styles/screens/charts.css, off under reduced motion).
//
//   zfBars(values, labels, { unit, color, highlightLast })
//   zfLine(values, labels, { unit, color, max })
//   zfDonut(parts [{ value, label, color }], { center, sub })
var ZF_CHART_ID = 0;

function zfShortMonth(ym) {
  // "2026-12" -> "ديسمبر" / "Dec", in the page's language.
  var d = new Date(ym + '-01T00:00:00');
  try { return d.toLocaleDateString(lang() === 'ar' ? 'ar-EG' : 'en-GB', { month: 'short' }); } catch (e) { return ym.slice(5); }
}

function zfNum(n) {
  var v = Number(n) || 0;
  if (Math.abs(v) >= 10000) return (Math.round(v / 100) / 10).toLocaleString('en-US') + 'k';
  return Math.round(v).toLocaleString('en-US');
}

function zfBars(values, labels, opts) {
  opts = opts || {};
  var W = 320, H = 150, top = 18, bottom = 24, gap = 10;
  var max = Math.max.apply(null, values.concat([1]));
  var n = values.length;
  var bw = (W - gap * (n - 1)) / n;
  var color = opts.color || 'var(--ember)';
  var bars = values.map(function (v, i) {
    var h = Math.max(v > 0 ? 3 : 0, (H - top - bottom) * (v / max));
    var x = i * (bw + gap);
    var y = H - bottom - h;
    var last = opts.highlightLast !== false && i === n - 1;
    return '<g class="zf-bar" style="--i:' + i + '">' +
      '<rect x="' + x.toFixed(1) + '" y="' + (H - bottom - (H - top - bottom)).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (H - top - bottom) + '" rx="6" fill="var(--surface-3)" opacity=".55" />' +
      '<rect class="zf-bar-fill" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="6" fill="' + color + '"' + (last ? '' : ' opacity=".55"') + ' />' +
      (v > 0 ? '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" class="zf-chart-val">' + zfNum(v) + '</text>' : '') +
      '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" class="zf-chart-lbl">' + esc(labels[i] || '') + '</text>' +
    '</g>';
  }).join('');
  return '<svg class="zf-chart" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + esc(opts.label || '') + '" direction="ltr">' + bars + '</svg>';
}

function zfLine(values, labels, opts) {
  opts = opts || {};
  var id = 'zfl' + (++ZF_CHART_ID);
  var W = 320, H = 150, top = 16, bottom = 24, side = 8;
  var max = opts.max || Math.max.apply(null, values.concat([1]));
  var min = opts.min || 0;
  if (max <= min) max = min + 1;
  var n = values.length;
  var x = function (i) { return side + (n === 1 ? 0 : i / (n - 1) * (W - 2 * side)); };
  var y = function (v) { return top + (1 - Math.max(0, Math.min(1, (v - min) / (max - min)))) * (H - top - bottom); };
  var line = values.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
  var area = line + ' L' + x(n - 1).toFixed(1) + ' ' + (H - bottom) + ' L' + x(0).toFixed(1) + ' ' + (H - bottom) + ' Z';
  var color = opts.color || 'var(--ember)';
  var grid = [0.25, 0.5, 0.75, 1].map(function (f) {
    var gy = (top + (1 - f) * (H - top - bottom)).toFixed(1);
    return '<line x1="0" x2="' + W + '" y1="' + gy + '" y2="' + gy + '" stroke="var(--line)" stroke-width="1" />';
  }).join('');
  var dots = values.map(function (v, i) {
    return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="' + (i === n - 1 ? 4 : 2.5) + '" fill="' + (i === n - 1 ? 'var(--surface)' : color) + '" stroke="' + color + '" stroke-width="2"><title>' + esc((labels[i] || '') + ': ' + zfNum(v) + (opts.unit || '')) + '</title></circle>';
  }).join('');
  var lbls = labels.map(function (l, i) {
    return (i % Math.ceil(n / 6) === 0 || i === n - 1) ? '<text x="' + x(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" class="zf-chart-lbl">' + esc(l) + '</text>' : '';
  }).join('');
  return '<svg class="zf-chart" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + esc(opts.label || '') + '" direction="ltr">' +
    '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".26"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
    grid + '<path d="' + area + '" fill="url(#' + id + ')" />' +
    '<path class="zf-line-path" d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1" />' +
    (opts.target != null ? '<line x1="0" x2="' + W + '" y1="' + y(opts.target).toFixed(1) + '" y2="' + y(opts.target).toFixed(1) + '" stroke="#1f8a4c" stroke-width="1.4" stroke-dasharray="4 4" /><text x="' + (W - 2) + '" y="' + (y(opts.target) - 4).toFixed(1) + '" text-anchor="end" class="zf-chart-lbl">' + esc(opts.targetLabel || '') + '</text>' : '') +
    dots + lbls + '</svg>';
}

function zfDonut(parts, opts) {
  opts = opts || {};
  var total = parts.reduce(function (s, p) { return s + (Number(p.value) || 0); }, 0);
  var r = 40, c = 2 * Math.PI * r, at = 0;
  var arcs = total ? parts.filter(function (p) { return p.value > 0; }).map(function (p, i) {
    var len = c * p.value / total;
    var seg = '<circle class="zf-donut-seg" style="--i:' + i + '" cx="50" cy="50" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="14"' +
      ' stroke-dasharray="' + Math.max(0, len - 1.5).toFixed(1) + ' ' + c.toFixed(1) + '" stroke-dashoffset="' + (-at).toFixed(1) + '" transform="rotate(-90 50 50)"><title>' + esc(p.label + ': ' + p.value) + '</title></circle>';
    at += len;
    return seg;
  }).join('') : '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--surface-3)" stroke-width="14" />';
  var legend = parts.map(function (p) {
    return '<li><i style="background:' + p.color + '"></i><span>' + esc(p.label) + '</span><b>' + zfNum(p.value) + '</b></li>';
  }).join('');
  return '<div class="zf-donut"><div class="zf-donut-ring"><svg viewBox="0 0 100 100" width="132" height="132" role="img" aria-label="' + esc(opts.label || '') + '">' + arcs + '</svg>' +
    '<div class="zf-donut-center"><b>' + zfNum(opts.center == null ? total : opts.center) + '</b><span>' + esc(opts.sub || '') + '</span></div></div>' +
    '<ul class="zf-legend">' + legend + '</ul></div>';
}
