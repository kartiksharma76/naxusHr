package com.nexushr.service;

import com.nexushr.dto.EmployeeDto;
import com.nexushr.entity.Department;
import com.nexushr.entity.Employee;
import com.nexushr.entity.User;
import com.nexushr.entity.Role;
import com.nexushr.exception.ResourceNotFoundException;
import com.nexushr.repository.DepartmentRepository;
import com.nexushr.repository.EmployeeRepository;
import com.nexushr.repository.UserRepository;
import com.nexushr.notification.EmailService;
import org.springframework.security.crypto.password.PasswordEncoder;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Cacheable(value = "employees")
    public List<EmployeeDto> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Cacheable(value = "employee", key = "#id")
    public EmployeeDto getEmployeeById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return mapToDto(employee);
    }

    @Transactional
    @CacheEvict(value = {"employees", "employee"}, allEntries = true)
    public EmployeeDto createEmployee(EmployeeDto employeeDto) {
        User user;
        boolean isNewUser = false;
        if (employeeDto.getUserId() != null && employeeDto.getUserId() > 0) {
            user = userRepository.findById(employeeDto.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + employeeDto.getUserId()));
        } else {
            if (userRepository.existsByEmail(employeeDto.getEmail())) {
                throw new RuntimeException("Email is already in use!");
            }
            user = User.builder()
                    .email(employeeDto.getEmail())
                    .password(passwordEncoder.encode("Welcome@123"))
                    .role(Role.EMPLOYEE)
                    .build();
            user = userRepository.save(user);
            isNewUser = true;
        }

        Department department = null;
        if (employeeDto.getDepartmentId() != null) {
            department = departmentRepository.findById(employeeDto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + employeeDto.getDepartmentId()));
        }

        Employee employee = new Employee();
        employee.setUser(user);
        employee.setFirstName(employeeDto.getFirstName());
        employee.setLastName(employeeDto.getLastName());
        employee.setPhoneNumber(employeeDto.getPhoneNumber());
        employee.setDesignation(employeeDto.getDesignation());
        employee.setSalary(employeeDto.getSalary());
        employee.setJoiningDate(employeeDto.getJoiningDate());
        employee.setSkills(employeeDto.getSkills());
        employee.setProfileImageUrl(employeeDto.getProfileImageUrl());
        employee.setDepartment(department);

        Employee saved = employeeRepository.save(employee);

        if (isNewUser) {
            String emailBody = "Hello " + saved.getFirstName() + ",\n\n" +
                    "Welcome to NexusHR! Your account has been created.\n" +
                    "Login Email: " + user.getEmail() + "\n" +
                    "Default Password: Welcome@123\n\n" +
                    "Please login and change your password.\n\n" +
                    "Regards,\nNexusHR Team";
            emailService.sendSimpleEmail(user.getEmail(), "Welcome to NexusHR", emailBody);
        }

        return mapToDto(saved);
    }

    @Transactional
    @CacheEvict(value = {"employees", "employee"}, allEntries = true)
    public EmployeeDto updateEmployee(Long id, EmployeeDto employeeDto) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (employeeDto.getDepartmentId() != null) {
            Department department = departmentRepository.findById(employeeDto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + employeeDto.getDepartmentId()));
            employee.setDepartment(department);
        } else {
            employee.setDepartment(null);
        }

        employee.setFirstName(employeeDto.getFirstName());
        employee.setLastName(employeeDto.getLastName());
        employee.setPhoneNumber(employeeDto.getPhoneNumber());
        employee.setDesignation(employeeDto.getDesignation());
        employee.setSalary(employeeDto.getSalary());
        employee.setJoiningDate(employeeDto.getJoiningDate());
        employee.setSkills(employeeDto.getSkills());
        employee.setProfileImageUrl(employeeDto.getProfileImageUrl());

        Employee updated = employeeRepository.save(employee);
        return mapToDto(updated);
    }

    @Transactional
    @CacheEvict(value = {"employees", "employee"}, allEntries = true)
    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        employeeRepository.deleteById(id);
    }

    private EmployeeDto mapToDto(Employee employee) {
        return EmployeeDto.builder()
                .id(employee.getId())
                .userId(employee.getUser().getId())
                .email(employee.getUser().getEmail())
                .firstName(employee.getFirstName())
                .lastName(employee.getLastName())
                .phoneNumber(employee.getPhoneNumber())
                .designation(employee.getDesignation())
                .salary(employee.getSalary())
                .joiningDate(employee.getJoiningDate())
                .skills(employee.getSkills())
                .profileImageUrl(employee.getProfileImageUrl())
                .departmentId(employee.getDepartment() != null ? employee.getDepartment().getId() : null)
                .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : null)
                .build();
    }
}
