var txEl = document.getElementById('tx');
var tyEl = document.getElementById('ty');
var sxEl = document.getElementById('sx');
var syEl = document.getElementById('sy');
var rotEl = document.getElementById('rot');
var shxEl = document.getElementById('shx');
var resetBtn = document.getElementById('reset');
var randomBtn = document.getElementById('random');
var canvas = document.getElementById('canvas');
var ctx = canvas.getContext('2d');
var matrixEl = document.getElementById('matrix');

var controls = [txEl, tyEl, sxEl, syEl, rotEl, shxEl];
for (var i = 0; i < controls.length; i++) {
  controls[i].oninput = render;
}

resetBtn.onclick = function () {
  txEl.value = 20;
  tyEl.value = -10;
  sxEl.value = 120;
  syEl.value = 100;
  rotEl.value = 20;
  shxEl.value = 15;
  render();
};

randomBtn.onclick = function () {
  txEl.value = rand(-160, 160);
  tyEl.value = rand(-130, 130);
  sxEl.value = rand(40, 220);
  syEl.value = rand(40, 220);
  rotEl.value = rand(-160, 160);
  shxEl.value = rand(-80, 80);
  render();
};

var shape = [
  [-80, -50, 1],
  [80, -50, 1],
  [120, 10, 1],
  [20, 80, 1],
  [-100, 30, 1]
];

render();

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawAxes();

  var tx = parseFloat(txEl.value);
  var ty = parseFloat(tyEl.value);
  var sx = parseFloat(sxEl.value) / 100;
  var sy = parseFloat(syEl.value) / 100;
  var rot = (parseFloat(rotEl.value) * Math.PI) / 180;
  var shx = parseFloat(shxEl.value) / 100;

  var T = [
    [1, 0, tx],
    [0, 1, ty],
    [0, 0, 1]
  ];

  var S = [
    [sx, 0, 0],
    [0, sy, 0],
    [0, 0, 1]
  ];

  var R = [
    [Math.cos(rot), -Math.sin(rot), 0],
    [Math.sin(rot), Math.cos(rot), 0],
    [0, 0, 1]
  ];

  var H = [
    [1, shx, 0],
    [0, 1, 0],
    [0, 0, 1]
  ];

  var M = mul(T, mul(R, mul(H, S)));

  drawPolygon(shape, '#94a3b8', false, identity(), 2);
  drawPolygon(shape, '#2563eb', true, M, 3);

  matrixEl.textContent = formatMatrix(M)
    + '\n\nOrder: M = T * R * H * S'
    + '\nS = scale, H = shearX, R = rotation, T = translation';
}

function drawAxes() {
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(-canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, 0);
  ctx.moveTo(0, -canvas.height / 2);
  ctx.lineTo(0, canvas.height / 2);
  ctx.stroke();

  ctx.restore();
}

function drawPolygon(points, color, fill, M, w) {
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.beginPath();

  for (var i = 0; i < points.length; i++) {
    var p = mulVec(M, points[i]);
    if (i === 0) ctx.moveTo(p[0], p[1]);
    else ctx.lineTo(p[0], p[1]);
  }

  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke();

  if (fill) {
    ctx.fillStyle = 'rgba(37,99,235,0.15)';
    ctx.fill();
  }

  ctx.restore();
}

function identity() {
  return [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1]
  ];
}

function mul(A, B) {
  var out = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0]
  ];

  for (var r = 0; r < 3; r++) {
    for (var c = 0; c < 3; c++) {
      var sum = 0;
      for (var k = 0; k < 3; k++) {
        sum += A[r][k] * B[k][c];
      }
      out[r][c] = sum;
    }
  }

  return out;
}

function mulVec(M, v) {
  return [
    M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
    M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
    1
  ];
}

function formatMatrix(M) {
  return M.map(function (row) {
    return '[' + row.map(function (x) { return x.toFixed(3).padStart(8); }).join(' ') + ' ]';
  }).join('\n');
}

function rand(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}
