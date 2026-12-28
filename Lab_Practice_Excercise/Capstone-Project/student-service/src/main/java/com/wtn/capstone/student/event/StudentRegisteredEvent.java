package com.wtn.capstone.student.event;
import java.time.LocalDateTime;
public record StudentRegisteredEvent(String eventType, Long studentId, String studentName,
                                     String department, String email, Long courseId,
                                     LocalDateTime occurredAt) {
    public static StudentRegisteredEvent of(Long id, String name, String dept, String email, Long courseId) {
        return new StudentRegisteredEvent("STUDENT_REGISTERED", id, name, dept, email, courseId, LocalDateTime.now());
    }
}
