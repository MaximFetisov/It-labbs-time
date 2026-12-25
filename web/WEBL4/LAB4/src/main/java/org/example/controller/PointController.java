package org.example.controller;

import org.example.bean.PointStore;
import org.example.model.CheckResult;
import org.example.model.HitChecker;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Controller
public class PointController {
    private static final List<Double> ALLOWED_Y =
            List.of(-2.0, -1.5, -1.0, -0.5, 0.0, 0.5, 1.0, 1.5, 2.0);

    private final PointStore store;

    public PointController(PointStore store) {
        this.store = store;
    }

    @GetMapping("/form")
    public String form(@RequestParam(required = false) String r, Model model) {
        Double rv = parse(r);
        if (rv == null || rv < 1 || rv > 4) rv = 2.0;
        model.addAttribute("rValue", rv);
        model.addAttribute("yValues", ALLOWED_Y);
        model.addAttribute("results", store.all());
        return "form";
    }

    @GetMapping("/result")
    public String result(Model model) {
        model.addAttribute("total", store.total());
        model.addAttribute("hits", store.hits());
        model.addAttribute("misses", store.misses());
        model.addAttribute("lastClear", store.lastClearFormatted());
        return "result";
    }

    @PostMapping("/check")
    public String check(@RequestParam String x,
                        @RequestParam String y,
                        @RequestParam String r,
                        RedirectAttributes ra) {
        Double xd = parse(x), yd = parse(y), rd = parse(r);
        String error = validate(xd, yd, rd);
        if (error != null) {
            ra.addFlashAttribute("error", error);
            return "redirect:/form";
        }
        boolean hit = HitChecker.checkHit(xd, yd, rd);
        String time = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"));
        CheckResult result = new CheckResult(xd, yd, rd, hit, time);
        store.add(result);
        ra.addFlashAttribute("lastResult", result);
        return "redirect:/result";
    }

    @PostMapping("/delete")
    public String delete(@RequestParam long id,
                         @RequestParam(required = false) String r) {
        store.removeById(id);
        if (r != null && !r.isBlank()) {
            return "redirect:/form?r=" + r;
        }
        return "redirect:/form";
    }

    private Double parse(String s) {
        try {
            return Double.parseDouble(s.trim().replace(',', '.'));
        } catch (Exception e) {
            return null;
        }
    }

    private String validate(Double x, Double y, Double r) {
        if (x == null || y == null || r == null) return "X, Y, R должны быть числами";
        if (x < -3 || x > 5) return "X должен быть в диапазоне от -3 до 5";
        if (!ALLOWED_Y.contains(y)) return "Y должен быть одним из: -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2";
        if (r < 1 || r > 4) return "R должен быть в диапазоне от 1 до 4";
        return null;
    }
}