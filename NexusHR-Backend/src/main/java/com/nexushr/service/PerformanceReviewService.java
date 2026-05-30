package com.nexushr.service;

import com.nexushr.dto.PerformanceReviewDto;
import com.nexushr.entity.Employee;
import com.nexushr.entity.PerformanceReview;
import com.nexushr.entity.User;
import com.nexushr.exception.ResourceNotFoundException;
import com.nexushr.repository.EmployeeRepository;
import com.nexushr.repository.PerformanceReviewRepository;
import com.nexushr.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PerformanceReviewService {

    private final PerformanceReviewRepository performanceReviewRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public List<PerformanceReviewDto> getAllReviews() {
        return performanceReviewRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<PerformanceReviewDto> getReviewsByEmployeeId(Long employeeId) {
        return performanceReviewRepository.findByEmployeeId(employeeId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public PerformanceReviewDto createReview(PerformanceReviewDto reviewDto) {
        Employee employee = employeeRepository.findById(reviewDto.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + reviewDto.getEmployeeId()));
                
        User reviewer = userRepository.findById(reviewDto.getReviewerId())
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found with id: " + reviewDto.getReviewerId()));

        PerformanceReview review = new PerformanceReview();
        review.setEmployee(employee);
        review.setReviewer(reviewer);
        review.setReviewDate(reviewDto.getReviewDate());
        review.setRating(reviewDto.getRating());
        review.setComments(reviewDto.getComments());
        review.setKpis(reviewDto.getKpis());

        PerformanceReview saved = performanceReviewRepository.save(review);
        return mapToDto(saved);
    }

    private PerformanceReviewDto mapToDto(PerformanceReview review) {
        return PerformanceReviewDto.builder()
                .id(review.getId())
                .employeeId(review.getEmployee().getId())
                .employeeName(review.getEmployee().getFirstName() + " " + review.getEmployee().getLastName())
                .reviewerId(review.getReviewer().getId())
                .reviewerName(review.getReviewer().getEmail())
                .reviewDate(review.getReviewDate())
                .rating(review.getRating())
                .comments(review.getComments())
                .kpis(review.getKpis())
                .build();
    }
}
