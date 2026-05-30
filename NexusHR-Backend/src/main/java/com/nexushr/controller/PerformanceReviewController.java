package com.nexushr.controller;

import com.nexushr.dto.PerformanceReviewDto;
import com.nexushr.service.PerformanceReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/performance")
@RequiredArgsConstructor
public class PerformanceReviewController {

    private final PerformanceReviewService performanceReviewService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('HR_MANAGER')")
    public ResponseEntity<List<PerformanceReviewDto>> getAllReviews() {
        return ResponseEntity.ok(performanceReviewService.getAllReviews());
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<PerformanceReviewDto>> getReviewsByEmployeeId(@PathVariable Long employeeId) {
        return ResponseEntity.ok(performanceReviewService.getReviewsByEmployeeId(employeeId));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('HR_MANAGER')")
    public ResponseEntity<PerformanceReviewDto> createReview(@RequestBody PerformanceReviewDto reviewDto) {
        return new ResponseEntity<>(performanceReviewService.createReview(reviewDto), HttpStatus.CREATED);
    }
}
