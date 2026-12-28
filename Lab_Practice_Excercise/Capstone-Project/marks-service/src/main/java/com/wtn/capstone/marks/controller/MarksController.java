package com.wtn.capstone.marks.controller;
import com.wtn.capstone.marks.dto.MarksDtos;
import com.wtn.capstone.marks.service.MarksService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/marks")
@Tag(name = "Marks", description = "Marks management and registration notifications")
public class MarksController {
    private final MarksService service;
    public MarksController(MarksService service) { this.service = service; }
    @GetMapping
    @Operation(summary = "List all marks records")
    public List<MarksDtos.MarksResponse> getAll() { return service.getAllMarks(); }
    @GetMapping("/student/{studentId}")
    @Operation(summary = "List marks for one student")
    public List<MarksDtos.MarksResponse> byStudent(@PathVariable Long studentId) {
        return service.getMarksByStudent(studentId);
    }
    @GetMapping("/notifications")
    @Operation(summary = "Registration notifications created from Kafka student-events")
    public List<MarksDtos.NotificationResponse> notifications() { return service.getNotifications(); }
    @GetMapping("/{id}")
    @Operation(summary = "Get a marks record by id")
    @ApiResponse(responseCode = "404", description = "Marks not found")
    public MarksDtos.MarksResponse getById(@PathVariable Long id) { return service.getMarksById(id); }
    @PostMapping
    @Operation(summary = "Create a marks record (ADMIN/FACULTY)")
    @ApiResponse(responseCode = "201", description = "Marks created")
    public ResponseEntity<MarksDtos.MarksResponse> create(@Valid @RequestBody MarksDtos.MarksRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createMarks(request));
    }
    @PutMapping("/{id}")
    @Operation(summary = "Update a marks record (ADMIN/FACULTY)")
    public MarksDtos.MarksResponse update(@PathVariable Long id,
                                          @Valid @RequestBody MarksDtos.MarksRequest request) {
        return service.updateMarks(id, request);
    }
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a marks record (ADMIN only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteMarks(id);
        return ResponseEntity.noContent().build();
    }
}
