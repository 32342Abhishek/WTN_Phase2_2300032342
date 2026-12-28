package com.wtn.capstone.course.controller;
import com.wtn.capstone.course.dto.CourseDtos;
import com.wtn.capstone.course.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/courses")
@Tag(name = "Courses", description = "Course management")
public class CourseController {
    private final CourseService service;
    public CourseController(CourseService service) { this.service = service; }
    @GetMapping
    @Operation(summary = "List all courses")
    public List<CourseDtos.CourseResponse> getAll() { return service.getAllCourses(); }
    @GetMapping("/department/{department}")
    @Operation(summary = "List courses by department")
    public List<CourseDtos.CourseResponse> byDepartment(@PathVariable String department) {
        return service.getByDepartment(department);
    }
    @GetMapping("/{id}")
    @Operation(summary = "Get a course by id")
    @ApiResponse(responseCode = "404", description = "Course not found")
    public CourseDtos.CourseResponse getById(@PathVariable Long id) { return service.getCourseById(id); }
    @PostMapping
    @Operation(summary = "Create a course (ADMIN/FACULTY)")
    @ApiResponse(responseCode = "201", description = "Course created")
    @ApiResponse(responseCode = "409", description = "Duplicate course code")
    public ResponseEntity<CourseDtos.CourseResponse> create(@Valid @RequestBody CourseDtos.CourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createCourse(request));
    }
    @PutMapping("/{id}")
    @Operation(summary = "Update a course (ADMIN/FACULTY)")
    public CourseDtos.CourseResponse update(@PathVariable Long id,
                                            @Valid @RequestBody CourseDtos.CourseRequest request) {
        return service.updateCourse(id, request);
    }
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a course (ADMIN only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }
}
