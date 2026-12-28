package com.wtn.capstone.student.dto;
import com.wtn.capstone.student.model.Student;
public record StudentResponse(Long studentId, String studentName, String department,
                              String email, double marks, Long courseId) {
    public static StudentResponse from(Student s) {
        return new StudentResponse(s.getStudentId(), s.getStudentName(), s.getDepartment(),
                s.getEmail(), s.getMarks(), s.getCourseId());
    }
}
