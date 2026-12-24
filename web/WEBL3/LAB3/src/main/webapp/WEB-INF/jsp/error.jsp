<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ошибка</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css?v=4">
</head>
<body>

<header id="header">
    <h1>Лабораторная работа №3</h1>
    <p class="student-info">
        Фетисов Максим Владимирович · P3210 · вариант <span class="variant-highlight">456465</span>
    </p>
</header>

<main class="layout narrow">
    <section class="card">
        <c:set var="code" value="${requestScope['jakarta.servlet.error.status_code']}"/>
        <div class="results-header">
            <h2>Ошибка ${code}</h2>
        </div>
        <p class="verdict miss">
            <c:choose>
                <c:when test="${code == 403}">Доступ запрещён: это действие доступно только роли «админ».</c:when>
                <c:when test="${code == 404}">Запрошенная страница не найдена.</c:when>
                <c:otherwise>Что-то пошло не так.</c:otherwise>
            </c:choose>
        </p>
        <p class="hint">Код: ${code} · Сообщение: ${requestScope['jakarta.servlet.error.message']}</p>
        <a class="btn-primary btn-inline" href="${pageContext.request.contextPath}/controller">Вернуться к форме</a>
    </section>
</main>

</body>
</html>