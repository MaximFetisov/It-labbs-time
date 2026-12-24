const canvas = document.getElementById('graph');
const ctx = canvas.getContext('2d');
const PADDING = 40;
const X_MIN = -5, X_MAX = 5, Y_MIN = -5, Y_MAX = 5;

const canvasMessage = document.getElementById('canvas-message');
const errorMessage = document.getElementById('error-message');
const form = document.getElementById('check-form');
const xBoxes = Array.from(document.querySelectorAll('input[name="x"]'));
const yInput = document.getElementById('y-input');
const rHidden = document.getElementById('r-hidden');
const rButtons = Array.from(document.querySelectorAll('.chip-btn'));
const historyBody = document.getElementById('history-body');

let currentR = HISTORY.length ? HISTORY[HISTORY.length - 1].r : 2;

let highlight = null;

//  Система координат
function scale() {
    return (Math.min(canvas.width, canvas.height) - 2 * PADDING) /
           Math.max(X_MAX - X_MIN, Y_MAX - Y_MIN);
}
function origin() {
    const s = scale();
    return { px: PADDING + (0 - X_MIN) * s, py: PADDING + (Y_MAX - 0) * s };
}
function toPx(x, y) {
    const s = scale(), o = origin();
    return { px: o.px + x * s, py: o.py - y * s };
}

function drawArea(r) {
    const s = scale(), o = origin();
    ctx.fillStyle = '#FFCCCB';
    const tl = toPx(-r, r / 2);
    ctx.beginPath();
    ctx.rect(tl.px, tl.py, r * s, (r / 2) * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(o.px, o.py);
    ctx.lineTo(o.px, o.py - (r / 2) * s);
    ctx.lineTo(o.px + r * s, o.py);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(o.px, o.py);
    ctx.arc(o.px, o.py, r * s, 0, Math.PI / 2);
    ctx.closePath();
    ctx.fill();
}

//  Оси
function drawAxes(r) {
    const o = origin();
    const xL = toPx(X_MIN, 0), xR = toPx(X_MAX, 0);
    const yB = toPx(0, Y_MIN), yT = toPx(0, Y_MAX);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xL.px, o.py); ctx.lineTo(xR.px, o.py); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.px, yB.py); ctx.lineTo(o.px, yT.py); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(xR.px, o.py);
    ctx.lineTo(xR.px - 10, o.py - 5);
    ctx.lineTo(xR.px - 10, o.py + 5);
    ctx.closePath();
    ctx.fillStyle = '#333';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(o.px, yT.py);
    ctx.lineTo(o.px - 5, yT.py + 10);
    ctx.lineTo(o.px + 5, yT.py + 10);
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('X', xR.px + 10, o.py + 5);
    ctx.fillText('Y', o.px + 8, yT.py - 4);
    if (r === null) return;
    ctx.font = '12px Arial';
    [{v: -r, l: '-R'}, {v: -r / 2, l: '-R/2'}, {v: r / 2, l: 'R/2'}, {v: r, l: 'R'}].forEach(function(m) {
        const p = toPx(m.v, 0);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.px, o.py - 4); ctx.lineTo(p.px, o.py + 4); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillText(m.l, p.px, o.py + 18);
        const q = toPx(0, m.v);
        ctx.beginPath(); ctx.moveTo(o.px - 4, q.py); ctx.lineTo(o.px + 4, q.py); ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillText(m.l, o.px - 8, q.py + 4);
    });
}

function drawPoint(x, y, hit) {
    const p = toPx(x, y);
    ctx.beginPath();
    ctx.arc(p.px, p.py, 5, 0, 2 * Math.PI);
    ctx.fillStyle = hit ? '#800020' : '#666';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

function drawHighlight(p) {
    const q = toPx(p.x, p.y);
    ctx.beginPath();
    ctx.arc(q.px, q.py, 9, 0, 2 * Math.PI);
    ctx.strokeStyle = '#800020';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// Радиус, под который рисуется область: подсвеченная точка приоритетнее формы
function areaRadius() {
    return highlight ? highlight.r : currentR;
}

function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const r = areaRadius();
    if (r !== null) drawArea(r);
    drawAxes(r);
    HISTORY.forEach(function(p) {
        if (p.r === r) drawPoint(p.x, p.y, p.hit);
    });
    if (highlight) drawHighlight(highlight);
}

//  Ошибки
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(hideError, 4000);
}
function hideError() {
    errorMessage.style.display = 'none';
    errorMessage.textContent = '';
}

//  Кнопки R: клик выбирает, повторный клик по той же снимает выбор
rButtons.forEach(function(btn) {
    btn.addEventListener('click', function() {
        const value = Number(btn.dataset.r);
        highlight = null;
        historyBody.querySelectorAll('tr.selected').forEach(function(r) { r.classList.remove('selected'); });
        if (currentR === value) {
            currentR = null;
            rHidden.value = '';
            btn.classList.remove('active');
            canvasMessage.textContent = 'Радиус снят: область скрыта, клики по графику недоступны.';
        } else {
            currentR = value;
            rHidden.value = String(value);
            rButtons.forEach(function(b) { b.classList.toggle('active', b === btn); });
            canvasMessage.textContent = '';
        }
        redraw();
    });
});

//  Чекбоксы X: взаимоисключение
xBoxes.forEach(function(cb) {
    cb.addEventListener('change', function() {
        if (cb.checked) xBoxes.forEach(function(o) { if (o !== cb) o.checked = false; });
    });
});

//  Клиентская валидация
form.addEventListener('submit', function(e) {
    if (!xBoxes.some(function(c) { return c.checked; })) {
        showError('Отметьте одну координату X.');
        e.preventDefault();
        return;
    }
    const yStr = yInput.value.trim().replace(',', '.');
    const y = Number(yStr);
    if (yStr === '' || isNaN(y) || y < -5 || y > 5) {
        showError('Y должен быть числом от -5 до 5.');
        e.preventDefault();
        return;
    }
    if (currentR === null) {
        showError('Выберите радиус R.');
        e.preventDefault();
        return;
    }
});

//  Клик по canvas: проверка точки
canvas.addEventListener('click', function(ev) {
    if (currentR === null) {
        canvasMessage.textContent = 'Радиус не задан: координаты точки определить невозможно.';
        return;
    }
    const rect = canvas.getBoundingClientRect();
    const px = ev.clientX - rect.left;
    const py = ev.clientY - rect.top;
    const s = scale(), o = origin();
    const x = Math.round((px - o.px) / s * 1000) / 1000;
    const y = Math.round((o.py - py) / s * 1000) / 1000;
    const params = new URLSearchParams({ x: x, y: y, r: currentR });
    window.location.assign(CONTEXT_PATH + '/controller?' + params.toString());
});

//  Клик по строке таблицы: показать точку и её область
historyBody.addEventListener('click', function(ev) {
    if (ev.target.closest('.del-btn')) return;
    const row = ev.target.closest('tr.hist-row');
    if (!row) return;
    highlight = {
        x: Number(row.dataset.x),
        y: Number(row.dataset.y),
        r: Number(row.dataset.r),
        hit: row.dataset.hit === 'true'
    };
    historyBody.querySelectorAll('tr.selected').forEach(function(r) { r.classList.remove('selected'); });
    row.classList.add('selected');
    redraw();
});

//  Инициализация: выбранное R реально выбрано
rHidden.value = String(currentR);
rButtons.forEach(function(b) {
    b.classList.toggle('active', Number(b.dataset.r) === currentR);
});
yInput.addEventListener('input', function() {
    if (yInput.value.toLowerCase().trim() === 'never gonna give you up') {
        yInput.value = '';
        hideError();
        rickroll();
    }
});

function rickroll() {
    if (document.getElementById('rick-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'rick-overlay';
    overlay.innerHTML =
        '<iframe src="https://vk.com/video_ext.php?oid=-241200117&id=456239017&autoplay=1" ' +
        'allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>' +
        '<a id="rick-link" href="https://vkvideo.ru/video-241200117_456239017" target="_blank" rel="noopener">Открыть в VK Video</a>' +
        '<button id="rick-close" type="button">✕ Хватит, я был зарикроллен</button>';
    document.body.appendChild(overlay);
    overlay.querySelector('#rick-close').addEventListener('click', function() {
        overlay.remove();
    });
}
redraw();