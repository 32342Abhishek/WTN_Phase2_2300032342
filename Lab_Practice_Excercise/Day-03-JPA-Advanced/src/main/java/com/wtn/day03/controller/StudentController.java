package com.wtn.day03.controller;

import com.wtn.day03.dto.PageResponse;
import com.wtn.day03.dto.StudentRequest;
import com.wtn.day03.dto.StudentResponse;
import com.wtn.day03.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @PostMapping
    public ResponseEntity<StudentResponse> createStudent(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.createStudent(request));
    }

    /** Page-by-page display, e.g. /students?page=0&size=2&sortBy=marks&direction=desc */
    @GetMapping
    public ResponseEntity<PageResponse<StudentResponse>> getStudents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        return ResponseEntity.ok(studentService.getStudentsPaged(page, size, sortBy, direction));
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentResponse> getStudentById(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @GetMapping("/sorted/by-name")
    public ResponseEntity<List<StudentResponse>> sortedByName() {
        return ResponseEntity.ok(studentService.getStudentsSortedByName());
    }

    @GetMapping("/sorted/by-marks")
    public ResponseEntity<List<StudentResponse>> sortedByMarks() {
        return ResponseEntity.ok(studentService.getStudentsSortedByMarks());
    }

    @GetMapping("/department/{department}")
    public ResponseEntity<PageResponse<StudentResponse>> byDepartment(
            @PathVariable String department,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        return ResponseEntity.ok(studentService.getStudentsByDepartment(department, page, size));
    }

    // ---- Custom JPQL endpoints ----

    @GetMapping("/jpql/department/{department}")
    public ResponseEntity<List<StudentResponse>> byDepartmentJpql(@PathVariable String department) {
        return ResponseEntity.ok(studentService.getByDepartmentJpql(department));
    }

    @GetMapping("/jpql/marks-above/{minMarks}")
    public ResponseEntity<List<StudentResponse>> marksAbove(@PathVariable Double minMarks) {
        return ResponseEntity.ok(studentService.getStudentsAboveMarks(minMarks));
    }

    @GetMapping("/jpql/department/{department}/average-marks")
    public ResponseEntity<Map<String, Object>> averageMarks(@PathVariable String department) {
        return ResponseEntity.ok(Map.of("department", department,
                "averageMarks", studentService.getAverageMarks(department)));
    }

    @GetMapping("/jpql/search")
    public ResponseEntity<List<StudentResponse>> search(@RequestParam String name) {
        return ResponseEntity.ok(studentService.searchByName(name));
    }
}
