package org.example.model;

import java.io.Serializable;
import java.util.UUID;

public class CheckResult implements Serializable {
    private String id;
    private String owner;
    private double x;
    private double y;
    private double r;
    private String checkTime;
    private boolean hit;

    public CheckResult() {
    }

    public CheckResult(String owner, double x, double y, double r, boolean hit, String checkTime) {
        this.id = UUID.randomUUID().toString();
        this.owner = owner;
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.checkTime = checkTime;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOwner() { return owner; }
    public void setOwner(String owner) { this.owner = owner; }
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