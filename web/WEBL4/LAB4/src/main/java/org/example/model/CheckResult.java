package org.example.model;

import java.io.Serializable;
import java.util.concurrent.atomic.AtomicLong;

public class CheckResult implements Serializable {
    private static final AtomicLong SEQ = new AtomicLong();

    private long id;
    private double x;
    private double y;
    private double r;
    private boolean hit;
    private String checkTime;

    public CheckResult() {
    }

    public CheckResult(double x, double y, double r, boolean hit, String checkTime) {
        this.id = SEQ.incrementAndGet();
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.checkTime = checkTime;
    }

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }
    public double getX() { return x; }
    public void setX(double x) { this.x = x; }
    public double getY() { return y; }
    public void setY(double y) { this.y = y; }
    public double getR() { return r; }
    public void setR(double r) { this.r = r; }
    public boolean isHit() { return hit; }
    public void setHit(boolean hit) { this.hit = hit; }
    public String getCheckTime() { return checkTime; }
    public void setCheckTime(String checkTime) { this.checkTime = checkTime; }
}