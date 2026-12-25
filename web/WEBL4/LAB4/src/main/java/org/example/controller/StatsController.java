package org.example.controller;

import org.example.bean.PointStore;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class StatsController {
    private final PointStore store;

    public StatsController(PointStore store) {
        this.store = store;
    }

    @GetMapping({"/", "/stats"})
    public String stats(Model model) {
        model.addAttribute("total", store.total());
        model.addAttribute("hits", store.hits());
        model.addAttribute("misses", store.misses());
        model.addAttribute("lastClear", store.lastClearFormatted());
        return "stats";
    }

    @PostMapping("/clear")
    public String clear() {
        store.clear();
        return "redirect:/stats";
    }
}