// Лаба 4: X — text (-3..5), Y — чекбоксы (-2..2 шаг 0.5), R — text (1..4), метод POST
// Файл подключается ОДИН раз. Дубли кода недопустимы — второй const = SyntaxError.

// === Модалка подтверждения (используется и на странице статистики, и для удаления точек) ===
const modal = document.getElementById('confirm-modal');
const modalMessage = document.getElementById('modal-message');
const modalOk = document.getElementById('modal-ok');
const modalCancel = document.getElementById('modal-cancel');
let confirmAction = null;

if (modal) {
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.zIndex = '200';
    modal.style.display = 'none';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.background = 'rgba(40, 0, 10, 0.45)';
}

function openModal(text, action) {
    confirmAction = action;
    modalMessage.textContent = text;
    modal.style.display = 'flex';
}

function closeModal() {
    confirmAction = null;
    modal.style.display = 'none';
}

if (modal) {
    modalCancel.addEventListener('click', closeModal);
    modal.addEventListener('click', function(ev) { if (ev.target === modal) closeModal(); });
    modalOk.addEventListener('click', function() {
        const action = confirmAction;
        closeModal();
        if (action) action();
    });
}

// Кнопка очистки состояния (страница статистики)
const clearBtn = document.getElementById('clear-btn');
const clearForm = document.getElementById('clear-form');
if (clearBtn && clearForm) {
    clearBtn.addEventListener('click', function() {
        openModal('Очистить все точки и статистику? Действие необратимо.',
            function() { clearForm.submit(); });
    });
}

// === Страница формы ===
const canvas = document.getElementById('graph');
if (canvas) {
    const ctx = canvas.getContext('2d');
    const PADDING = 40;
    const X_MIN = -5, X_MAX = 5, Y_MIN = -5, Y_MAX = 5;
    const canvasMessage = document.getElementById('canvas-message');
    const errorMessage = document.getElementById('error-message');
    const form = document.getElementById('check-form');
    const canvasForm = document.getElementById('canvas-form');
    const deleteForm = document.getElementById('delete-form');
    const xInput = document.getElementById('x-input');
    const rInput = document.getElementById('r-input');
    const yBoxes = Array.from(document.querySelectorAll('input[name="y"]'));
    const historyBody = document.getElementById('history-body');

    // История берётся из отрендеренной таблицы — один источник для DOM и canvas
    const HISTORY = Array.from(historyBody.querySelectorAll('tr.hist-row')).map(function(row) {
        return {
            id: row.dataset.id,
            x: Number(row.dataset.x),
            y: Number(row.dataset.y),
            r: Number(row.dataset.r),
            hit: row.dataset.hit === 'true'
        };
    });

    let highlight = null;

    function currentR() {
        const s = rInput.value.trim().replace(',', '.');
        const v = Number(s);
        return (s === '' || isNaN(v) || v < 1 || v > 4) ? null : v;
    }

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

    // Область: I — треугольник, IV — четверть круга, III — КВАДРАТ [-R,0]x[-R,0]
    function drawArea(r) {
        const s = scale(), o = origin();
        ctx.fillStyle = '#FFCCCB';

        // I четверть: треугольник (0,0)-(0,R)-(R,0)
        ctx.beginPath();
        ctx.moveTo(o.px, o.py);
        ctx.lineTo(o.px, o.py - r * s);
        ctx.lineTo(o.px + r * s, o.py);
        ctx.closePath();
        ctx.fill();

        // IV четверть: четверть круга радиуса R
        ctx.beginPath();
        ctx.moveTo(o.px, o.py);
        ctx.arc(o.px, o.py, r * s, 0, Math.PI / 2);
        ctx.closePath();
        ctx.fill();

        // III четверть: квадрат [-R,0] x [-R,0]
        const tl = toPx(-r, 0);
        ctx.beginPath();
        ctx.rect(tl.px, tl.py, r * s, r * s);
        ctx.fill();
    }

    function drawAxes(r) {
        const o = origin();
        const xL = toPx(X_MIN, 0), xR = toPx(X_MAX, 0);
        const yB = toPx(0, Y_MIN), yT = toPx(0, Y_MAX);

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(xL.px, o.py); ctx.lineTo(xR.px, o.py); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(o.px, yB.py); ctx.lineTo(o.px, yT.py); ctx.stroke();

        // Стрелки
        ctx.beginPath();
        ctx.moveTo(xR.px, o.py); ctx.lineTo(xR.px - 10, o.py - 5); ctx.lineTo(xR.px - 10, o.py + 5);
        ctx.closePath(); ctx.fillStyle = '#333'; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(o.px, yT.py); ctx.lineTo(o.px - 5, yT.py + 10); ctx.lineTo(o.px + 5, yT.py + 10);
        ctx.closePath(); ctx.fill();

        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('X', xR.px + 10, o.py + 5);
        ctx.fillText('Y', o.px + 8, yT.py - 4);

        if (r === null) return;
        ctx.font = '12px Arial';
        [{v: -r, l: '-R'}, {v: -r / 2, l: '-R/2'}, {v: r / 2, l: 'R/2'}, {v: r, l: 'R'}].forEach(function(m) {
            const p = toPx(m.v, 0);
            ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.px, o.py - 4); ctx.lineTo(p.px, o.py + 4); ctx.stroke();
            ctx.textAlign = 'center'; ctx.fillText(m.l, p.px, o.py + 18);

            const q = toPx(0, m.v);
            ctx.beginPath(); ctx.moveTo(o.px - 4, q.py); ctx.lineTo(o.px + 4, q.py); ctx.stroke();
            ctx.textAlign = 'right'; ctx.fillText(m.l, o.px - 8, q.py + 4);
        });
    }

    function drawPoint(x, y, hit) {
        const p = toPx(x, y);
        ctx.beginPath();
        ctx.arc(p.px, p.py, 5, 0, 2 * Math.PI);
        ctx.fillStyle = hit ? '#800020' : '#666';
        ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    function drawHighlight(p) {
        const q = toPx(p.x, p.y);
        ctx.beginPath();
        ctx.arc(q.px, q.py, 9, 0, 2 * Math.PI);
        ctx.strokeStyle = '#800020'; ctx.lineWidth = 2; ctx.stroke();
    }

    function areaRadius() {
        return highlight ? highlight.r : currentR();
    }

    function redraw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const r = areaRadius();
        if (r !== null) drawArea(r);
        drawAxes(r);
        HISTORY.forEach(function(p) { if (p.r === r) drawPoint(p.x, p.y, p.hit); });
        if (highlight) drawHighlight(highlight);
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        setTimeout(function() { errorMessage.style.display = 'none'; }, 4000);
    }

    // R — текстовое поле: область появляется/исчезает по мере ввода
    rInput.addEventListener('input', function() {
        highlight = null;
        historyBody.querySelectorAll('tr.selected').forEach(function(r) { r.classList.remove('selected'); });
        canvasMessage.textContent = currentR() === null
            ? 'Введите R от 1 до 4, чтобы увидеть область.'
            : 'Клик по графику отправит точку на проверку.';
        redraw();
    });

    // Y — чекбоксы: взаимоисключение
    yBoxes.forEach(function(cb) {
        cb.addEventListener('change', function() {
            if (cb.checked) yBoxes.forEach(function(o) { if (o !== cb) o.checked = false; });
        });
    });

    // Клиентская валидация формы
    form.addEventListener('submit', function(e) {
        const xs = xInput.value.trim().replace(',', '.');
        const xv = Number(xs);
        if (xs === '' || isNaN(xv) || xv < -3 || xv > 5) {
            showError('X должен быть числом от -3 до 5.');
            e.preventDefault();
            return;
        }
        if (!yBoxes.some(function(c) { return c.checked; })) {
            showError('Отметьте одно значение Y.');
            e.preventDefault();
            return;
        }
        const rs = rInput.value.trim().replace(',', '.');
        const rv = Number(rs);
        if (rs === '' || isNaN(rv) || rv < 1 || rv > 4) {
            showError('R должен быть числом от 1 до 4.');
            e.preventDefault();
        }
    });

    // Клик по canvas: вычисляем координаты и отправляем POST-ом
    canvas.addEventListener('click', function(ev) {
        const r = currentR();
        if (r === null) {
            canvasMessage.textContent = 'Радиус не задан: координаты точки определить невозможно.';
            return;
        }
        const rect = canvas.getBoundingClientRect();
        const s = scale(), o = origin();
        const x = Math.round((ev.clientX - rect.left - o.px) / s * 1000) / 1000;
        const y = Math.round((o.py - (ev.clientY - rect.top)) / s * 2) / 2;  // к сетке 0.5
        if (x < -3 || x > 5 || y < -2 || y > 2) {
            canvasMessage.textContent = 'Клик вне допустимых диапазонов: X ∈ [-3; 5], Y ∈ [-2; 2].';
            return;
        }
        document.getElementById('cx').value = x;
        document.getElementById('cy').value = y;
        document.getElementById('cr').value = r;
        canvasForm.submit();
    });

    // Клик по строке истории:
    //   ✕ — удаление через модалку
    //   иначе — подсветка точки на графике
    historyBody.addEventListener('click', function(ev) {
        const del = ev.target.closest('.del-btn');
        if (del) {
            ev.stopPropagation();
            const row = del.closest('tr.hist-row');
            const r = currentR();
            const doDelete = function() {
                document.getElementById('del-id').value = row.dataset.id;
                document.getElementById('del-r').value = r === null ? '' : r;
                deleteForm.submit();
            };
            if (modal) {
                openModal('Удалить точку (' + row.dataset.x + '; ' + row.dataset.y +
                          ') при R = ' + row.dataset.r + '? Действие необратимо.', doDelete);
            } else {
                doDelete();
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

    redraw();   // при загрузке R уже = 2 (значение из модели), область видна сразу
}

// === Страница результата: превью области и проверенной точки ===
const resultCanvas = document.getElementById('result-canvas');
if (resultCanvas) {
    (function() {
        const x = Number(resultCanvas.dataset.x);
        const y = Number(resultCanvas.dataset.y);
        const r = Number(resultCanvas.dataset.r);
        const hit = resultCanvas.dataset.hit === 'true';
        const ctx = resultCanvas.getContext('2d');
        const P = 30, MIN = -5, MAX = 5;
        const s = (Math.min(resultCanvas.width, resultCanvas.height) - 2 * P) / (MAX - MIN);
        const ox = P + (0 - MIN) * s, oy = P + (MAX - 0) * s;
        const px = function(v) { return ox + v * s; };
        const py = function(v) { return oy - v * s; };

        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, resultCanvas.width, resultCanvas.height);

        ctx.fillStyle = 'rgba(128, 0, 32, 0.16)';
        // I — треугольник
        ctx.beginPath();
        ctx.moveTo(px(0), py(0)); ctx.lineTo(px(0), py(r)); ctx.lineTo(px(r), py(0));
        ctx.closePath(); ctx.fill();
        // IV — четверть круга
        ctx.beginPath();
        ctx.moveTo(px(0), py(0)); ctx.arc(px(0), py(0), r * s, 0, Math.PI / 2);
        ctx.closePath(); ctx.fill();
        // III — КВАДРАТ [-R,0]x[-R,0]
        ctx.fillRect(px(-r), py(0), r * s, r * s);

        // Оси
        ctx.strokeStyle = '#4a0015'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px(MIN), py(0)); ctx.lineTo(px(MAX), py(0)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px(0), py(MIN)); ctx.lineTo(px(0), py(MAX)); ctx.stroke();

        // Стрелки
        ctx.beginPath();
        ctx.moveTo(px(MAX), py(0)); ctx.lineTo(px(MAX) - 8, py(0) - 4); ctx.lineTo(px(MAX) - 8, py(0) + 4);
        ctx.closePath(); ctx.fillStyle = '#4a0015'; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px(0), py(MAX)); ctx.lineTo(px(0) - 4, py(MAX) + 8); ctx.lineTo(px(0) + 4, py(MAX) + 8);
        ctx.closePath(); ctx.fill();

        // Подписи
        ctx.fillStyle = '#4a0015'; ctx.font = '11px Segoe UI, Arial';
        [[-r, '-R'], [-r / 2, '-R/2'], [r / 2, 'R/2'], [r, 'R']].forEach(function(t) {
            ctx.textAlign = 'center';
            ctx.fillText(t[1], px(t[0]), py(0) + 14);
            ctx.textAlign = 'right';
            ctx.fillText(t[1], px(0) - 8, py(t[0]) + 4);
        });

        // Точка
        ctx.beginPath(); ctx.arc(px(x), py(y), 10, 0, Math.PI * 2);
        ctx.strokeStyle = hit ? 'rgba(128, 0, 32, 0.5)' : 'rgba(102, 102, 102, 0.4)';
        ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(px(x), py(y), 6, 0, Math.PI * 2);
        ctx.fillStyle = hit ? '#800020' : '#666'; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

        ctx.fillStyle = hit ? '#800020' : '#666';
        ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.textAlign = 'left';
        ctx.fillText('(' + x + '; ' + y + ')', px(x) + 12, py(y) - 10);
    })();
}