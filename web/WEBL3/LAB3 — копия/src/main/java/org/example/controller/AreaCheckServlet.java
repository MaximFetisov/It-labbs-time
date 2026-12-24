package org.example.controller;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import org.example.bean.ResultBean;
import org.example.model.CheckResult;
import org.example.model.HitChecker;

import java.io.IOException;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@WebServlet("/area-check")
public class AreaCheckServlet extends HttpServlet {
    private static final List<Double> ALLOWED_R = List.of(1.0, 1.5, 2.0, 2.5, 3.0);

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        Double x = parse(req.getParameter("x"));
        Double y = parse(req.getParameter("y"));
        Double r = parse(req.getParameter("r"));

        String error = validate(x, y, r);
        if (error != null) {
            req.setAttribute("error", error);
            req.getRequestDispatcher("/WEB-INF/jsp/result.jsp").forward(req, resp);
            return;
        }

        boolean hit = HitChecker.checkHit(x, y, r);
        String time = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"));
        CheckResult result = new CheckResult(x, y, r, hit, time);

        HttpSession session = req.getSession();
        ResultBean bean = (ResultBean) session.getAttribute("resultBean");
        if (bean == null) {
            bean = new ResultBean();
            session.setAttribute("resultBean", bean);
        }
        bean.addResult(result);

        req.setAttribute("lastResult", result);
        req.getRequestDispatcher("/WEB-INF/jsp/result.jsp").forward(req, resp);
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