package com.wtn.capstone.student.dto;
/** Shape returned by course-service GET /api/courses/{id} (subset used here). */
public record CourseSummary(Long courseId, String courseCode, String courseName,
                            String department, int credits, String source) {
    public static CourseSummary fallback(Long courseId) {
        return new CourseSummary(courseId, "N/A",
                "Course service unavailable - fallback response", "N/A", 0, "fallback");
    }
}
