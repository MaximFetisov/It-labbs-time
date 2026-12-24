package org.example.bean;

import org.example.model.CheckResult;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;
// как носиь изменения в проект, так чтобы они отображались. JSP -- жизненный цикл
public class ResultBean implements Serializable {
    private final List<CheckResult> results = new ArrayList<>();

    public List<CheckResult> getResults(){
        return results;
    }
    public void addResult(CheckResult result){
        results.add(result);
    }
    public void removeResult(int index) {
        if (index >= 0 && index < results.size()) {
            results.remove(index);
        }
    }
}
