package com.wtn.capstone.marks.model;
import jakarta.persistence.*;
import java.time.LocalDateTime;
/** Notification / audit record created for every consumed student event. */
@Entity
@Table(name = "student_event_logs")
public class StudentEventLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 50) private String eventType;
    private Long studentId;
    @Column(length = 1000) private String message;
    @Column(nullable = false) private LocalDateTime receivedAt;
    public StudentEventLog() {}
    public StudentEventLog(String eventType, Long studentId, String message) {
        this.eventType = eventType; this.studentId = studentId; this.message = message;
        this.receivedAt = LocalDateTime.now();
    }
    public Long getId() { return id; }
    public String getEventType() { return eventType; }
    public Long getStudentId() { return studentId; }
    public String getMessage() { return message; }
    public LocalDateTime getReceivedAt() { return receivedAt; }
}
