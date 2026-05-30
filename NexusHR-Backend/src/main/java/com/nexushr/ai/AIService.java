package com.nexushr.ai;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class AIService {

    public Map<String, String> generateEmployeeInsights(Long employeeId) {
        // Mocking an AI generation response for the employee insights
        Map<String, String> insights = new HashMap<>();
        insights.put("employeeId", employeeId.toString());
        insights.put("performance_summary", "Based on recent KPIs, this employee shows strong leadership potential but needs to improve time management.");
        insights.put("flight_risk", "Low");
        insights.put("recommended_training", "Advanced Communication Skills, Time Management");
        
        return insights;
    }

    public Map<String, Object> analyzeDepartmentTurnover(Long departmentId) {
        // Mocking an AI response for department turnover prediction
        Map<String, Object> analysis = new HashMap<>();
        analysis.put("departmentId", departmentId);
        analysis.put("predicted_turnover_rate", "12%");
        analysis.put("key_factors", new String[]{"Compensation Below Market", "High Workload"});
        analysis.put("suggested_actions", "Review salary bands for this department and consider hiring 2 more junior staff to distribute workload.");
        
        return analysis;
    }
}
