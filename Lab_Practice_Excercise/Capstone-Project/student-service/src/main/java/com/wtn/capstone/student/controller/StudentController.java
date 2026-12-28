package com.wtn.capstone.student.controller;
import com.wtn.capstone.student.dto.CourseSummary;
import com.wtn.capstone.student.dto.StudentRequest;
import com.wtn.capstone.student.dto.StudentResponse;
import com.wtn.capstone.student.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/students")
@Tag(name = "Students", description = "Student registration and management")
public class StudentController {
    private final StudentService service;
    public StudentController(StudentService service) { this.service = service; }
    @GetMapping
    @Operation(summary = "List all students")
    public List<StudentResponse> getAll() { return service.getAllStudents(); }
    @GetMapping("/search")
    @Operation(summary = "Search students by name")
    public List<StudentResponse> search(@RequestParam String name) { return service.searchByName(name); }
    @GetMapping("/{id}")
    @Operation(summary = "Get a student by id")
    @ApiResponse(responseCode = "404", description = "Student not found")
    public StudentResponse getById(@PathVariable Long id) { return service.getStudentById(id); }
    @PostMapping
    @Operation(summary = "Register a student (ADMIN/FACULTY); publishes a Kafka student-registered event")
    @ApiResponse(responseCode = "201", description = "Student created")
    @ApiResponse(responseCode = "409", description = "Duplicate email")
    public ResponseEntity<StudentResponse> create(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createStudent(request));
    }
    @PutMapping("/{id}")
    @Operation(summary = "Update a student (ADMIN/FACULTY)")
    public StudentResponse update(@PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        return service.updateStudent(id, request);
    }
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a student (ADMIN only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/{id}/course")
    @Operation(summary = "Get the student's course via Feign + Resilience4J circuit breaker")
    public CourseSummary getCourse(@PathVariable Long id,
                                   @RequestHeader("Authorization") String authorization) {
        return service.getStudentCourse(id, authorization);
    }
}
