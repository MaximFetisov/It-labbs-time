package org.example.bean;

import org.example.model.CheckResult;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Singleton-бин (scope по умолчанию): одно состояние на всё приложение,
 * поэтому статистика общая для всех вкладок и пользователей.
 */
@Component
public class PointStore {
    private final List<CheckResult> points = Collections.synchronizedList(new ArrayList<>());
    private volatile LocalDateTime lastClear = null;   // null = ещё не очищалось

    public void add(CheckResult p) {
        points.add(p);
    }

    public List<CheckResult> all() {
        synchronized (points) {
            return new ArrayList<>(points);
        }
    }

    public int total() {
        return points.size();
    }

    public long hits() {
        synchronized (points) {
            return points.stream().filter(CheckResult::isHit).count();
        }
    }

    public long misses() {
        return total() - hits();
    }

    public String lastClearFormatted() {
        return lastClear == null
                ? "ещё не очищалось"
                : lastClear.format(DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm:ss"));
    }

    public void clear() {
        points.clear();
        lastClear = LocalDateTime.now();
    }

    public boolean removeById(long id) {
        synchronized (points) {
            return points.removeIf(p -> p.getId() == id);
        }
    }
}