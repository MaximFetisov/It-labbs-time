package org.example.controller;

import jakarta.servlet.ServletContext;

/**
 * Имена ролей берутся из context-param веб-приложения
 * Переименование роли = правка web.xml и Keycloak, код не трогается
 * Значения по умолчанию — страховка на случай пустого конфига
 */
final class Roles {
    private Roles() {
    }

    static String admin(ServletContext ctx) {
        return param(ctx, "role.admin", "admin");
    }

    static String user(ServletContext ctx) {
        return param(ctx, "role.user", "user");
    }

    private static String param(ServletContext ctx, String name, String def) {
        String v = ctx.getInitParameter(name);
        return (v == null || v.isBlank()) ? def : v.trim();
    }
}