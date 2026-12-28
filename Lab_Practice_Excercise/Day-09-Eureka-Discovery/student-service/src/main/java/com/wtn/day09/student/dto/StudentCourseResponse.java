package com.wtn.day09.student.dto;

public record StudentCourseResponse(Long studentId, String studentName,
                                    CourseResponse course) {
}
