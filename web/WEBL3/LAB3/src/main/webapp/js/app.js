// Файл подключается после инлайн-скрипта, который определяет
// глобальные HISTORY и CONTEXT_PATH из JSP-данных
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

// Радиус, выбранный в форме: по умолчанию R последней проверки из истории,
// иначе 2. Значение выбрано по-настоящему: кнопка подсвечена, скрытое поле заполнено
let currentR = HISTORY.length ? HISTORY[HISTORY.length - 1].r : 2;
// Точка, подсвеченная кликом по таблице: временно переключает показанную область на свой R
let highlight = null;

// Система координат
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

// Область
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

// Оси со стрелками
function drawAxes(r) {
    const o = origin();
    const xL = toPx(X_MIN, 0), xR = toPx(X_MAX, 0);
    const yB = toPx(0, Y_MIN), yT = toPx(0, Y_MAX);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xL.px, o.py); ctx.lineTo(xR.px, o.py); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.px, yB.py); ctx.lineTo(o.px, yT.py); ctx.stroke();
    // Стрелка X
    ctx.beginPath();
    ctx.moveTo(xR.px, o.py);
    ctx.lineTo(xR.px - 10, o.py - 5);
    ctx.lineTo(xR.px - 10, o.py + 5);
    ctx.closePath();
    ctx.fillStyle = '#333';
    ctx.fill();
    // Стрелка Y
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
    if (r !== null) drawArea(r);   // область рисуется первой, оси поверх
    drawAxes(r);
    // Точки только того радиуса, который сейчас показан:
    // один и тот же (x,y) при разных R даёт разные вердикты,
    // показывать все разом — вводить в заблуждение
    HISTORY.forEach(function(p) {
        if (p.r === r) drawPoint(p.x, p.y, p.hit);
    });
    if (highlight) drawHighlight(highlight);
}

// Ошибки
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(hideError, 4000);
}
function hideError() {
    errorMessage.style.display = 'none';
    errorMessage.textContent = '';
}

// Модальное окно подтверждения удаления
const modal = document.getElementById('confirm-modal');
const modalMessage = document.getElementById('modal-message');
const modalOk = document.getElementById('modal-ok');
const modalCancel = document.getElementById('modal-cancel');
let pendingDeleteHref = null;

if (modal) {
    // Самодостаточность: даже если в style.css нет правил .modal-overlay,
    // окно позиционируется корректно и скрыто до первого вызова
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '200';
    modal.style.display = 'none';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.background = 'rgba(40, 0, 10, 0.45)';
}

function openModal(href, text) {
    pendingDeleteHref = href;
    modalMessage.textContent = text;
    modal.style.display = 'flex';
    modal.classList.add('active');
}

function closeModal() {
    pendingDeleteHref = null;
    modal.style.display = 'none';
    modal.classList.remove('active');
}

if (modal) {
    modalCancel.addEventListener('click', closeModal);
    modal.addEventListener('click', function(ev) {
        if (ev.target === modal) closeModal();   // клик по затемнению = отмена
    });
    modalOk.addEventListener('click', function() {
        if (pendingDeleteHref) window.location.assign(pendingDeleteHref);
        closeModal();
    });
}

// Кнопки R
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

// Чекбоксы
xBoxes.forEach(function(cb) {
    cb.addEventListener('change', function() {
        if (cb.checked) xBoxes.forEach(function(o) { if (o !== cb) o.checked = false; });
    });
});

// валидация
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

//Клик по canvas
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
    // Клик у края canvas давал бы координаты вне допустимых диапазонов —
    // сервер отклонил бы запрос страницей ошибки, поэтому отсекаем заранее
    if (x < -4 || x > 4 || y < -5 || y > 5) {
        canvasMessage.textContent = 'Клик вне допустимых диапазонов координат.';
        return;
    }
    const params = new URLSearchParams({ x: x, y: y, r: currentR });
    window.location.assign(CONTEXT_PATH + '/controller?' + params.toString());
});

// Клик по строке таблицы
historyBody.addEventListener('click', function(ev) {
    const del = ev.target.closest('.del-btn');
    if (del) {
        ev.preventDefault();   // не переходим сразу — сперва спросим
        const row = del.closest('tr.hist-row');
        if (modal) {
            openModal(
                del.getAttribute('href'),
                'Удалить точку (' + row.dataset.x + ', ' + row.dataset.y + ', R=' + row.dataset.r +
                ') владельца ' + (row.dataset.owner || '—') + '? Действие необратимо.'
            );
        } else {
            // страховка: если разметки модалки нет, работаем как обычная ссылка
            window.location.assign(del.getAttribute('href'));
        }
        return;
    }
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

yInput.addEventListener('input', function() {
    if (yInput.value.toLowerCase().trim() === 'never gonna give you up') {
        yInput.value = '';
        hideError();
        rickroll();
    }
});

function rickroll() {
    if (document.getElementById('rick-overlay')) return;   // защита от повторного вызова
    const overlay = document.createElement('div');
    overlay.id = 'rick-overlay';
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.zIndex = '300';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.gap = '16px';
    overlay.style.background = 'rgba(20, 0, 8, 0.85)';

    const frame = document.createElement('iframe');
    frame.src = 'https://vk.com/video_ext.php?oid=-241200117&id=456239017&autoplay=1';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.style.width = 'min(80vw, 960px)';
    frame.style.aspectRatio = '16 / 9';
    frame.style.border = 'none';
    frame.style.borderRadius = '12px';

    const link = document.createElement('a');
    link.href = 'https://vkvideo.ru/video-241200117_456239017';
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Открыть в VK Video';
    link.style.color = '#ffd7de';
    link.style.fontSize = '13px';

    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '✕ Хватит, я наелся';
    close.style.padding = '10px 22px';
    close.style.border = 'none';
    close.style.borderRadius = '10px';
    close.style.background = '#fff';
    close.style.color = '#800020';
    close.style.fontWeight = '700';
    close.style.cursor = 'pointer';
    close.addEventListener('click', function() { overlay.remove(); });

    overlay.append(frame, link, close);
    document.body.appendChild(overlay);
}

// Инициализация: выбранное R реально выбрано
rHidden.value = String(currentR);
rButtons.forEach(function(b) {
    b.classList.toggle('active', Number(b.dataset.r) === currentR);
});
redraw();