package org.example.model;

public final class HitChecker {
    private HitChecker() {
    }

    public static boolean checkHit(double x, double y, double r) {
        if (x >= 0 && y >= 0 && x + y <= r) return true;
        if (x >= 0 && y <= 0 && x * x + y * y <= r * r) return true;
        return x <= 0 && x >= -r && y <= 0 && y >= -r;
    }
}