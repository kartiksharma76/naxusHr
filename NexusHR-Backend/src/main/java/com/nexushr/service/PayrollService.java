package com.nexushr.service;

import com.nexushr.dto.PayrollDto;
import com.nexushr.entity.Employee;
import com.nexushr.entity.Payroll;
import com.nexushr.entity.PayrollStatus;
import com.nexushr.exception.ResourceNotFoundException;
import com.nexushr.repository.EmployeeRepository;
import com.nexushr.repository.PayrollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    public List<PayrollDto> getAllPayrolls() {
        return payrollRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<PayrollDto> getPayrollsByEmployeeId(Long employeeId) {
        return payrollRepository.findByEmployeeId(employeeId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public PayrollDto generatePayroll(Long employeeId, LocalDate periodStart, LocalDate periodEnd, BigDecimal bonus, BigDecimal deductions) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        BigDecimal basicSalary = employee.getSalary();
        if (basicSalary == null) basicSalary = BigDecimal.ZERO;
        if (bonus == null) bonus = BigDecimal.ZERO;
        if (deductions == null) deductions = BigDecimal.ZERO;

        // Simple tax and PF calculation for demonstration (e.g., 10% tax, 12% PF)
        BigDecimal tax = basicSalary.multiply(new BigDecimal("0.10"));
        BigDecimal pfEsi = basicSalary.multiply(new BigDecimal("0.12"));
        
        BigDecimal netSalary = basicSalary.add(bonus).subtract(deductions).subtract(tax).subtract(pfEsi);

        Payroll payroll = new Payroll();
        payroll.setEmployee(employee);
        payroll.setBasicSalary(basicSalary);
        payroll.setBonus(bonus);
        payroll.setDeductions(deductions);
        payroll.setTax(tax);
        payroll.setPfEsi(pfEsi);
        payroll.setNetSalary(netSalary);
        payroll.setPayPeriodStart(periodStart);
        payroll.setPayPeriodEnd(periodEnd);
        payroll.setStatus(PayrollStatus.DRAFT);

        Payroll saved = payrollRepository.save(payroll);
        return mapToDto(saved);
    }

    @Transactional
    public PayrollDto updatePayrollStatus(Long payrollId, PayrollStatus status) {
        Payroll payroll = payrollRepository.findById(payrollId)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll not found with id: " + payrollId));
        
        payroll.setStatus(status);
        if (status == PayrollStatus.PROCESSED) {
            payroll.setPaymentDate(LocalDate.now());
        }

        Payroll updated = payrollRepository.save(payroll);
        return mapToDto(updated);
    }

    private PayrollDto mapToDto(Payroll payroll) {
        return PayrollDto.builder()
                .id(payroll.getId())
                .employeeId(payroll.getEmployee().getId())
                .employeeName(payroll.getEmployee().getFirstName() + " " + payroll.getEmployee().getLastName())
                .basicSalary(payroll.getBasicSalary())
                .bonus(payroll.getBonus())
                .deductions(payroll.getDeductions())
                .tax(payroll.getTax())
                .pfEsi(payroll.getPfEsi())
                .netSalary(payroll.getNetSalary())
                .payPeriodStart(payroll.getPayPeriodStart())
                .payPeriodEnd(payroll.getPayPeriodEnd())
                .paymentDate(payroll.getPaymentDate())
                .status(payroll.getStatus())
                .build();
    }
}
