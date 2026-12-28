package com.wtn.capstone.course.dto;
import com.wtn.capstone.course.model.Course;
import jakarta.validation.constraints.*;
public final class CourseDtos {
    private CourseDtos() {}
    public record CourseRequest(
            @NotBlank(message = "Course code cannot be empty") String courseCode,
            @NotBlank(message = "Course name cannot be empty") String courseName,
            @NotBlank(message = "Department cannot be empty") String department,
            @Min(value = 1, message = "Credits must be between 1 and 10")
            @Max(value = 10, message = "Credits must be between 1 and 10") int credits,
            @Min(value = 1, message = "Duration must be at least 1 week") int durationWeeks,
            String description) {}
    public record CourseResponse(Long courseId, String courseCode, String courseName,
                                 String department, int credits, int durationWeeks,
                                 String description) {
        public static CourseResponse from(Course c) {
            return new CourseResponse(c.getCourseId(), c.getCourseCode(), c.getCourseName(),
                    c.getDepartment(), c.getCredits(), c.getDurationWeeks(), c.getDescription());
        }
    }
}
