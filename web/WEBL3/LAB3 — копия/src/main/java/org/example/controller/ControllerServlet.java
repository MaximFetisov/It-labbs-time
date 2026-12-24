package org.example.controller;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.example.bean.ResultBean;

import java.io.IOException;

@WebServlet("/controller")
public class ControllerServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String delete = req.getParameter("delete");
        if (delete != null) {
            ResultBean bean = (ResultBean) req.getSession().getAttribute("resultBean");
            try {
                if (bean != null) {
                    bean.removeResult(Integer.parseInt(delete));
                }
            } catch (NumberFormatException ignored) {
            }
            resp.sendRedirect(req.getContextPath() + "/controller");
            return;
        }

        boolean hasCoords = req.getParameter("x") != null
                && req.getParameter("y") != null
                && req.getParameter("r") != null;
        String target = hasCoords ? "/area-check" : "/WEB-INF/jsp/form.jsp";
        req.getRequestDispatcher(target).forward(req, resp);
    }
}