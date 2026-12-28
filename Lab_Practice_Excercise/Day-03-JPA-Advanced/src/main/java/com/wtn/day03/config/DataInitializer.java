package com.wtn.day03.config;

import com.wtn.day03.dto.StudentRequest;
import com.wtn.day03.repository.StudentRepository;
import com.wtn.day03.service.StudentService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
public class DataInitializer {

    /** Seeds sample rows (with address/department/courses) only when the table is empty. */
    @Bean
    CommandLineRunner seedStudents(StudentRepository studentRepository, StudentService studentService) {
        return args -> {
            if (studentRepository.count() > 0) {
                return;
            }
            studentService.createStudent(new StudentRequest("Aarav Sharma", "CSE",
                    "aarav@example.com", 88.5, "Pune", "Maharashtra", "411001",
                    List.of("Java", "Spring Boot")));
            studentService.createStudent(new StudentRequest("Priya Nair", "ECE",
                    "priya@example.com", 92.0, "Kochi", "Kerala", "682001",
                    List.of("Java", "React")));
            studentService.createStudent(new StudentRequest("Rohan Verma", "CSE",
                    "rohan@example.com", 74.0, "Delhi", "Delhi", "110001",
                    List.of("Spring Boot")));
            studentService.createStudent(new StudentRequest("Meera Iyer", "IT",
                    "meera@example.com", 81.0, "Chennai", "Tamil Nadu", "600001",
                    List.of("React", "Angular")));
        };
    }
}
