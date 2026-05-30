package com.nexushr.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIController {

    private final AIService aiService;

    @GetMapping("/insights/employee/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('HR_MANAGER')")
    public ResponseEntity<Map<String, String>> getEmployeeInsights(@PathVariable Long id) {
        return ResponseEntity.ok(aiService.generateEmployeeInsights(id));
    }

    @GetMapping("/insights/department/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('HR_MANAGER')")
    public ResponseEntity<Map<String, Object>> getDepartmentInsights(@PathVariable Long id) {
        return ResponseEntity.ok(aiService.analyzeDepartmentTurnover(id));
    }
}
