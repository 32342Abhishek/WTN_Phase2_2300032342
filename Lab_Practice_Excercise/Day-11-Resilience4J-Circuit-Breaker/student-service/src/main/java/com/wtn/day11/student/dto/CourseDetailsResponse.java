package com.wtn.day11.student.dto;

public record CourseDetailsResponse(Long studentId, String studentName, Long courseId,
                                    String courseName, String source, String message) {
}
