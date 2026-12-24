<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Лабораторная работа №3 — проверка попадания точки</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css?v=3">
</head>
<body>

<header id="header">
    <h1>Лабораторная работа №3</h1>
    <p class="student-info">
        Фетисов Максим Владимирович · P3210 · вариант <span class="variant-highlight">456465</span>
    </p>
    <p class="hint">
        Вы вошли как: <b>${pageContext.request.remoteUser}</b>
        (роль: <c:choose>
            <c:when test="${pageContext.request.isUserInRole(initParam['role.admin'])}">админ</c:when>
            <c:otherwise>пользователь</c:otherwise>
        </c:choose>)
        <a class="btn-ghost logout-btn" href="${pageContext.request.contextPath}/controller?logout=1">Выйти</a>
    </p>
</header>

<main class="layout">

    <!-- Форма -->
    <section class="card form-card">
        <div class="results-header">
            <h2>Ввод точки</h2>
        </div>

        <form id="check-form" method="get" action="${pageContext.request.contextPath}/controller">
            <div class="field">
                <label>Координата X <span class="hint">(целое от -4 до 4, отметьте одну)</span></label>
                <div class="chips">
                    <label class="chip"><input type="checkbox" name="x" value="-4"><span>-4</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="-3"><span>-3</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="-2"><span>-2</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="-1"><span>-1</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="0"><span>0</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="1"><span>1</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="2"><span>2</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="3"><span>3</span></label>
                    <label class="chip"><input type="checkbox" name="x" value="4"><span>4</span></label>
                </div>
            </div>

            <div class="field">
                <label for="y-input">Координата Y <span class="hint">(от -5 до 5)</span></label>
                <input type="text" id="y-input" name="y" placeholder="Например, 1.5 или -2,5" autocomplete="off">
            </div>

            <fieldset class="field">
                <legend>Радиус R:</legend>
                <div class="chips">
                    <input type="hidden" name="r" id="r-hidden" value="">
                    <button type="button" class="chip-btn" data-r="1">1</button>
                    <button type="button" class="chip-btn" data-r="1.5">1.5</button>
                    <button type="button" class="chip-btn" data-r="2">2</button>
                    <button type="button" class="chip-btn" data-r="2.5">2.5</button>
                    <button type="button" class="chip-btn" data-r="3">3</button>
                </div>
            </fieldset>

            <div id="error-message" class="error-banner" role="alert"></div>

            <button type="submit" class="btn-primary">Проверить попадание</button>
        </form>
    </section>

    <!-- График -->
    <section class="card canvas-card">
        <canvas id="graph" width="460" height="460"></canvas>
        <p id="canvas-message">На графике — область и точки для выбранного радиуса. Повторный клик по кнопке радиуса снимает выбор. Клик по строке таблицы подсвечивает точку и показывает её радиус.</p>
    </section>

    <!-- История: ОДНА секция, внутри main, данные из request-атрибута visibleResults -->
    <section class="card history-card">
        <div class="results-header">
            <h2>История проверок</h2>
            <span class="hint">клик по строке — показать точку · ✎ — редактировать · ✕ — удалить</span>
        </div>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Владелец</th>
                        <th>X</th>
                        <th>Y</th>
                        <th>R</th>
                        <th>Попадание</th>
                        <th>Время проверки</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody id="history-body">
                    <c:forEach var="res" items="${visibleResults}">
                        <tr class="hist-row"
                            data-x="${res.x}" data-y="${res.y}" data-r="${res.r}"
                            data-hit="${res.hit}" data-owner="${res.owner}">
                            <td>${res.owner}</td>
                            <td>${res.x}</td>
                            <td>${res.y}</td>
                            <td>${res.r}</td>
                            <td class="${res.hit ? 'hit-yes' : 'hit-no'}">${res.hit ? 'Попала' : 'Не попала'}</td>
                            <td>${res.checkTime}</td>
                            <td class="actions">
                                <c:if test="${pageContext.request.isUserInRole(initParam['role.admin'])}">
                                    <a class="edit-btn" title="Редактировать"
                                       href="${pageContext.request.contextPath}/controller?edit=${res.id}">✎</a>
                                    <a class="del-btn" title="Удалить"
                                       href="${pageContext.request.contextPath}/controller?delete=${res.id}">✕</a>
                                </c:if>
                            </td>
                        </tr>
                    </c:forEach>
                </tbody>
            </table>
        </div>
    </section>

</main>
<div class="modal-overlay" id="confirm-modal">
    <div class="modal">
        <h3>Подтверждение удаления</h3>
        <p id="modal-message">Удалить точку?</p>
        <div class="modal-actions">
            <button type="button" id="modal-cancel" class="btn-ghost">Отмена</button>
            <button type="button" id="modal-ok" class="btn-danger">Удалить</button>
        </div>
    </div>
</div>
<script>
    // Серверные данные для внешнего скрипта: история (уже отфильтрованная по роли)
    // и путь контекста. Точек нет — массив пустой, это валидный JS
    const HISTORY = [
        <c:forEach var="res" items="${visibleResults}">{x: ${res.x}, y: ${res.y}, r: ${res.r}, hit: ${res.hit}},</c:forEach>
    ];
    const CONTEXT_PATH = '${pageContext.request.contextPath}';
</script>
<script src="${pageContext.request.contextPath}/js/app.js?v=3"></script>
</body>
</html>