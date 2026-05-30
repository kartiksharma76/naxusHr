package com.nexushr.controller;

import com.nexushr.dto.PayrollDto;
import com.nexushr.entity.PayrollStatus;
import com.nexushr.service.PayrollService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payroll")
@RequiredArgsConstructor
public class PayrollController {

    private final PayrollService payrollService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('HR_MANAGER')")
    public ResponseEntity<List<PayrollDto>> getAllPayrolls() {
        return ResponseEntity.ok(payrollService.getAllPayrolls());
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<PayrollDto>> getPayrollsByEmployeeId(@PathVariable Long employeeId) {
        return ResponseEntity.ok(payrollService.getPayrollsByEmployeeId(employeeId));
    }

    @PostMapping("/generate/{employeeId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('HR_MANAGER')")
    public ResponseEntity<PayrollDto> generatePayroll(
            @PathVariable Long employeeId,
            @RequestParam LocalDate periodStart,
            @RequestParam LocalDate periodEnd,
            @RequestParam(required = false) BigDecimal bonus,
            @RequestParam(required = false) BigDecimal deductions) {
        return new ResponseEntity<>(payrollService.generatePayroll(employeeId, periodStart, periodEnd, bonus, deductions), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('HR_MANAGER')")
    public ResponseEntity<PayrollDto> updatePayrollStatus(
            @PathVariable Long id,
            @RequestParam PayrollStatus status) {
        return ResponseEntity.ok(payrollService.updatePayrollStatus(id, status));
    }
}
