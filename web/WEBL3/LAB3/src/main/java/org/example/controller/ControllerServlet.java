package org.example.controller;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.example.bean.PointStore;
import org.example.model.CheckResult;
import org.example.model.HitChecker;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@WebServlet("/controller")
public class ControllerServlet extends HttpServlet {
    private static final List<Double> ALLOWED_R = List.of(1.0, 1.5, 2.0, 2.5, 3.0);

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        // Имена ролей читаем из context-param — единственная точка правки
        // при переименовании ролей (вместе с web.xml и Keycloak)
        String adminRole = Roles.admin(getServletContext());

        //  Logout
        if (req.getParameter("logout") != null) {
            req.logout();
            req.getSession().invalidate();
            String back = "http://localhost:8080" + req.getContextPath() + "/";
            resp.sendRedirect("http://localhost:8090/realms/lab3/protocol/openid-connect/logout"
                    + "?client_id=lab3-app"
                    + "&post_logout_redirect_uri=" + URLEncoder.encode(back, StandardCharsets.UTF_8));
            return;
        }

        //  Delete (только админ)
        String delete = req.getParameter("delete");
        if (delete != null) {
            if (!req.isUserInRole(adminRole)) {
                resp.sendError(HttpServletResponse.SC_FORBIDDEN,
                        "Только администратор может удалять точки");
                return;
            }
            StoreHolder.get(req.getServletContext()).remove(delete);
            resp.sendRedirect(req.getContextPath() + "/controller");
            return;
        }

        //  Update (только админ, GET с параметрами)
        String update = req.getParameter("update");
        if (update != null) {
            if (!req.isUserInRole(adminRole)) {
                resp.sendError(HttpServletResponse.SC_FORBIDDEN,
                        "Только администратор может редактировать точки");
                return;
            }
            PointStore store = StoreHolder.get(req.getServletContext());
            CheckResult old = store.getById(update);
            if (old == null) {
                resp.sendRedirect(req.getContextPath() + "/controller");
                return;
            }
            Double x = parse(req.getParameter("x"));
            Double y = parse(req.getParameter("y"));
            Double r = parse(req.getParameter("r"));
            String error = validate(x, y, r);
            if (error != null) {
                req.setAttribute("error", error);
                req.setAttribute("editResult", old);
                req.getRequestDispatcher("/WEB-INF/jsp/edit.jsp").forward(req, resp);
                return;
            }
            boolean hit = HitChecker.checkHit(x, y, r);
            String time = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"));
            CheckResult updated = new CheckResult(old.getOwner(), x, y, r, hit, time);
            updated.setId(old.getId());     // сохраняем id, владелец не меняется
            store.update(updated);
            resp.sendRedirect(req.getContextPath() + "/controller");
            return;
        }

        //  Edit
        String edit = req.getParameter("edit");
        if (edit != null) {
            if (!req.isUserInRole(adminRole)) {
                resp.sendError(HttpServletResponse.SC_FORBIDDEN,
                        "Только администратор может редактировать точки");
                return;
            }
            CheckResult target = StoreHolder.get(req.getServletContext()).getById(edit);
            if (target == null) {
                resp.sendRedirect(req.getContextPath() + "/controller");
                return;
            }
            req.setAttribute("editResult", target);
            req.getRequestDispatcher("/WEB-INF/jsp/edit.jsp").forward(req, resp);
            return;
        }

        // Обычная проверка координат
        boolean hasCoords = req.getParameter("x") != null
                && req.getParameter("y") != null
                && req.getParameter("r") != null;
        String target = hasCoords ? "/area-check" : "/WEB-INF/jsp/form.jsp";

        PointStore store = StoreHolder.get(req.getServletContext());
        String user = req.getRemoteUser();
        List<CheckResult> visible = req.isUserInRole(adminRole)
                ? store.all()
                : store.allOf(user == null ? "" : user);
        req.setAttribute("visibleResults", visible);
        req.getRequestDispatcher(target).forward(req, resp);
    }

    private Double parse(String s) {
        try {
            return Double.parseDouble(s.trim().replace(',', '.'));
        } catch (Exception e) {
            return null;
        }
    }

    private String validate(Double x, Double y, Double r) {
        if (x == null || y == null || r == null) return "Параметры x, y, r должны быть числами";
        if (x < -4 || x > 4) return "X должен быть в диапазоне от -4 до 4";
        if (y < -5 || y > 5) return "Y должен быть в диапазоне от -5 до 5";
        if (!ALLOWED_R.contains(r)) return "R должен быть одним из: 1, 1.5, 2, 2.5, 3";
        return null;
    }
}