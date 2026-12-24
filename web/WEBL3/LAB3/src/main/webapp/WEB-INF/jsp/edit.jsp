<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <title>Редактирование точки</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css?v=3">
</head>
<body>
<header id="header">
    <h1>Лабораторная работа №3</h1>
    <p class="student-info">
        Редактирование точки · ${editResult.owner}
    </p>
</header>
<main class="layout narrow">
    <section class="card">
        <div class="results-header"><h2>Редактирование точки #${editResult.id}</h2></div>

        <c:if test="${not empty error}">
            <div class="error-banner visible">${error}</div>
        </c:if>

        <form method="get" action="${pageContext.request.contextPath}/controller">
            <input type="hidden" name="update" value="${editResult.id}">

            <div class="field">
                <label for="x-input">X (от -4 до 4)</label>
                <input type="text" id="x-input" name="x" value="${editResult.x}">
            </div>
            <div class="field">
                <label for="y-input">Y (от -5 до 5)</label>
                <input type="text" id="y-input" name="y" value="${editResult.y}">
            </div>
            <div class="field">
                <label for="r-input">R (одно из: 1, 1.5, 2, 2.5, 3)</label>
                <input type="text" id="r-input" name="r" value="${editResult.r}">
            </div>

            <button type="submit" class="btn-primary">Сохранить</button>
            <a class="btn-primary btn-inline" href="${pageContext.request.contextPath}/controller">Отмена</a>
        </form>
    </section>
</main>
</body>
</html>