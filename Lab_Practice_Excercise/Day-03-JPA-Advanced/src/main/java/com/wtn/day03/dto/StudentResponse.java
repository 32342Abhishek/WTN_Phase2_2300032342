package com.wtn.day03.dto;

import com.wtn.day03.model.Course;
import com.wtn.day03.model.Student;
import java.util.List;

public record StudentResponse(Long studentId, String studentName, String department,
                              String email, Double marks, String city,
                              List<String> courses) {
    public static StudentResponse from(Student s) {
        return new StudentResponse(
                s.getStudentId(), s.getStudentName(),
                s.getDepartment() == null ? null : s.getDepartment().getDepartmentName(),
                s.getEmail(), s.getMarks(),
                s.getAddress() == null ? null : s.getAddress().getCity(),
                s.getCourses().stream().map(Course::getCourseName).toList());
    }
}
