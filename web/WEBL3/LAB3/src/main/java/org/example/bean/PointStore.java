package org.example.bean;

import org.example.model.CheckResult;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Хранилище точек уровня приложения (ServletContext).
 * Одно на всё приложение, доступно всем пользователям.
 * Внутренние мапы синхронизированы через ConcurrentHashMap.
 */
public class PointStore implements Serializable {
    private final Map<String, CheckResult> byId = new ConcurrentHashMap<>();
    private final Map<String, List<CheckResult>> byOwner = new ConcurrentHashMap<>();

    public synchronized void add(CheckResult r) {
        byId.put(r.getId(), r);
        byOwner.computeIfAbsent(r.getOwner(), k -> new ArrayList<>()).add(r);
    }

    public List<CheckResult> allOf(String owner) {
        List<CheckResult> list = byOwner.get(owner);
        return list == null ? List.of() : List.copyOf(list);
    }

    public List<CheckResult> all() {
        return List.copyOf(byId.values());
    }

    public CheckResult getById(String id) {
        return byId.get(id);
    }

    public synchronized boolean remove(String id) {
        CheckResult r = byId.remove(id);
        if (r == null) return false;
        List<CheckResult> list = byOwner.get(r.getOwner());
        if (list != null) {
            list.removeIf(x -> x.getId().equals(id));
            if (list.isEmpty()) byOwner.remove(r.getOwner());
        }
        return true;
    }

    public synchronized boolean update(CheckResult r) {
        if (!byId.containsKey(r.getId())) return false;
        // удаляем старую запись и кладём обновлённую с тем же id
        remove(r.getId());
        byId.put(r.getId(), r);
        byOwner.computeIfAbsent(r.getOwner(), k -> new ArrayList<>()).add(r);
        return true;
    }
}