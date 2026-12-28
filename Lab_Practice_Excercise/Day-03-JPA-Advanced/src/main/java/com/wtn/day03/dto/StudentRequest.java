package com.wtn.day03.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public record StudentRequest(
        @NotBlank(message = "Student name cannot be empty") String studentName,
        @NotBlank(message = "Department cannot be empty") String department,
        @NotBlank(message = "Email cannot be empty") @Email(message = "Email must be valid") String email,
        @NotNull(message = "Marks cannot be null")
        @DecimalMin(value = "0.0", message = "Marks must be between 0 and 100")
        @DecimalMax(value = "100.0", message = "Marks must be between 0 and 100") Double marks,
        String city, String state, String pincode,
        List<String> courseNames) {
}
