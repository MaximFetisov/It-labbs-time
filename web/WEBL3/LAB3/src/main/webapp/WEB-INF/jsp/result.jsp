<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Результат проверки</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css?v=2">
</head>
<body>

<header id="header">
    <h1>Лабораторная работа №3</h1>
    <p class="student-info">
        Фетисов Максим Владимирович · P3210 · вариант <span class="variant-highlight">456465</span>
    </p>
    <p class="hint">
        Вы вошли как: <b>${pageContext.request.remoteUser}</b>
        · <a href="${pageContext.request.contextPath}/controller?logout=1">Выйти</a>
    </p>
</header>

<main class="layout narrow">
    <section class="card">
        <div class="results-header">
            <h2>Результат проверки</h2>
        </div>

        <c:choose>
            <c:when test="${not empty error}">
                <div class="error-banner visible">${error}</div>
            </c:when>
            <c:otherwise>
                <table>
                    <thead>
                        <tr><th>X</th><th>Y</th><th>R</th></tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>${lastResult.x}</td>
                            <td>${lastResult.y}</td>
                            <td>${lastResult.r}</td>
                        </tr>
                    </tbody>
                </table>
                <p class="verdict ${lastResult.hit ? 'hit' : 'miss'}">
                    ${lastResult.hit ? 'Точка попала в область' : 'Точка не попала в область'}
                </p>
            </c:otherwise>
        </c:choose>

        <a class="btn-primary btn-inline" href="${pageContext.request.contextPath}/controller">Назад к форме</a>
    </section>
</main>

</body>
</html>