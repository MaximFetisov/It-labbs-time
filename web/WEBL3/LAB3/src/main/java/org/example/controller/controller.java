package org.example.controller;

import jakarta.servlet.ServletContext;
import org.example.bean.PointStore;

final class StoreHolder {
    private StoreHolder() {}

    static PointStore get(ServletContext ctx) {
        PointStore store = (PointStore) ctx.getAttribute("pointStore");
        if (store == null) {
            synchronized (ctx) {
                store = (PointStore) ctx.getAttribute("pointStore");
                if (store == null) {
                    store = new PointStore();
                    ctx.setAttribute("pointStore", store);
                }
            }
        }
        return store;
    }
}