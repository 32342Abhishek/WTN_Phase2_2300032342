package com.wtn.capstone.student.dto;
import jakarta.validation.constraints.*;
public record StudentRequest(
        @NotBlank(message = "Student name cannot be empty") String studentName,
        @NotBlank(message = "Department cannot be empty") String department,
        @NotBlank @Email(message = "Email must be valid") String email,
        @Min(value = 0, message = "Marks must be between 0 and 100")
        @Max(value = 100, message = "Marks must be between 0 and 100") double marks,
        Long courseId) {}
