package com.wtn.day13.student.dto;

public record CourseResponse(Long courseId, String courseName, String courseCode,
                             String department, Integer credits) {
}
