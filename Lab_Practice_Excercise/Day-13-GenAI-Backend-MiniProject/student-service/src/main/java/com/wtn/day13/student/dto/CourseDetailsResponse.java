package com.wtn.day13.student.dto;

public record CourseDetailsResponse(Long studentId, String studentName, Long courseId,
                                    String courseName, String source, String message) {
}
