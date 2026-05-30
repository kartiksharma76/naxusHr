package com.nexushr.config;

import com.nexushr.entity.*;
import com.nexushr.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PayrollRepository payrollRepository;
    private final PerformanceReviewRepository performanceReviewRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (departmentRepository.count() == 0) {
            seedDatabase();
        }
    }

    private void seedDatabase() {
        // 1. Create Departments
        Department engineering = departmentRepository.save(Department.builder()
                .name("Engineering")
                .description("Software Development and Engineering")
                .build());

        Department hr = departmentRepository.save(Department.builder()
                .name("Human Resources")
                .description("HR and Talent Acquisition")
                .build());

        Department marketing = departmentRepository.save(Department.builder()
                .name("Marketing")
                .description("Digital Marketing and Sales")
                .build());

        // 2. Create Users & Employees
        Employee emp1 = createEmployee("john.doe@nexushr.com", "John", "Doe", Role.EMPLOYEE, engineering, "Senior Developer", new BigDecimal("120000"));
        Employee emp2 = createEmployee("jane.smith@nexushr.com", "Jane", "Smith", Role.HR_MANAGER, hr, "HR Manager", new BigDecimal("95000"));
        Employee emp3 = createEmployee("mike.ross@nexushr.com", "Mike", "Ross", Role.EMPLOYEE, marketing, "Marketing Specialist", new BigDecimal("85000"));
        Employee emp4 = createEmployee("sarah.connor@nexushr.com", "Sarah", "Connor", Role.ADMIN, engineering, "Engineering Lead", new BigDecimal("150000"));

        List<Employee> employees = Arrays.asList(emp1, emp2, emp3, emp4);

        // 3. Create Attendance Records
        LocalDate today = LocalDate.now();
        for (Employee emp : employees) {
            attendanceRepository.save(Attendance.builder()
                    .employee(emp)
                    .date(today.minusDays(1))
                    .checkInTime(LocalTime.of(9, 0))
                    .checkOutTime(LocalTime.of(17, 30))
                    .totalHours(8.5)
                    .status(AttendanceStatus.PRESENT)
                    .build());

            attendanceRepository.save(Attendance.builder()
                    .employee(emp)
                    .date(today)
                    .checkInTime(LocalTime.of(8, 45))
                    .status(AttendanceStatus.PRESENT)
                    .build());
        }

        // 4. Create Leave Requests
        leaveRequestRepository.save(LeaveRequest.builder()
                .employee(emp1)
                .type(LeaveType.PAID_LEAVE)
                .startDate(today.plusDays(5))
                .endDate(today.plusDays(10))
                .reason("Family Vacation")
                .status(LeaveStatus.PENDING)
                .build());

        leaveRequestRepository.save(LeaveRequest.builder()
                .employee(emp3)
                .type(LeaveType.SICK_LEAVE)
                .startDate(today.minusDays(2))
                .endDate(today.minusDays(1))
                .reason("Fever and cold")
                .status(LeaveStatus.APPROVED)
                .build());

        // 5. Create Payrolls
        payrollRepository.save(Payroll.builder()
                .employee(emp1)
                .payPeriodStart(LocalDate.of(2026, 5, 1))
                .payPeriodEnd(LocalDate.of(2026, 5, 31))
                .basicSalary(new BigDecimal("10000"))
                .bonus(new BigDecimal("2000"))
                .deductions(new BigDecimal("500"))
                .tax(new BigDecimal("1500"))
                .pfEsi(new BigDecimal("300"))
                .netSalary(new BigDecimal("9700"))
                .paymentDate(LocalDate.of(2026, 5, 31))
                .status(PayrollStatus.PROCESSED)
                .build());

        payrollRepository.save(Payroll.builder()
                .employee(emp2)
                .payPeriodStart(LocalDate.of(2026, 5, 1))
                .payPeriodEnd(LocalDate.of(2026, 5, 31))
                .basicSalary(new BigDecimal("7900"))
                .bonus(new BigDecimal("1000"))
                .deductions(new BigDecimal("300"))
                .tax(new BigDecimal("800"))
                .pfEsi(new BigDecimal("200"))
                .netSalary(new BigDecimal("7600"))
                .status(PayrollStatus.DRAFT)
                .build());

        // 6. Create Performance Reviews
        performanceReviewRepository.save(PerformanceReview.builder()
                .employee(emp1)
                .reviewer(emp4.getUser())
                .reviewDate(LocalDate.now().minusDays(10))
                .rating(5)
                .comments("Excellent performance this quarter. Delivered features ahead of schedule.")
                .kpis("Lead the next major frontend architecture revamp.")
                .build());

        performanceReviewRepository.save(PerformanceReview.builder()
                .employee(emp3)
                .reviewer(emp2.getUser())
                .reviewDate(LocalDate.now().minusDays(20))
                .rating(4)
                .comments("Solid work on the recent marketing campaign. Needs to improve communication with the design team.")
                .kpis("Increase campaign conversion rate by 5%.")
                .build());
    }

    private Employee createEmployee(String email, String firstName, String lastName, Role role, Department department, String designation, BigDecimal salary) {
        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode("password"))
                .role(role)
                .build();
        userRepository.save(user);

        Employee employee = Employee.builder()
                .user(user)
                .firstName(firstName)
                .lastName(lastName)
                .department(department)
                .designation(designation)
                .salary(salary)
                .phoneNumber("555-0100")
                .joiningDate(LocalDate.now().minusYears(1).plusMonths((long)(Math.random() * 10)))
                .skills("Java, React, SQL")
                .build();
        return employeeRepository.save(employee);
    }
}
