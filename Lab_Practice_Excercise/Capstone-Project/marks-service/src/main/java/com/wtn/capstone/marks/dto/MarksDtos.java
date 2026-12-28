package com.wtn.capstone.marks.dto;
import com.wtn.capstone.marks.model.Marks;
import com.wtn.capstone.marks.model.StudentEventLog;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
public final class MarksDtos {
    private MarksDtos() {}
    public record MarksRequest(
            @NotNull(message = "Student id is required") Long studentId,
            Long courseId,
            @NotBlank(message = "Subject cannot be empty") String subject,
            @Min(value = 0, message = "Marks obtained cannot be negative") double marksObtained,
            @Min(value = 1, message = "Max marks must be at least 1") double maxMarks) {}
    public record MarksResponse(Long marksId, Long studentId, Long courseId, String subject,
                                double marksObtained, double maxMarks, String grade) {
        public static MarksResponse from(Marks m) {
            return new MarksResponse(m.getMarksId(), m.getStudentId(), m.getCourseId(),
                    m.getSubject(), m.getMarksObtained(), m.getMaxMarks(), m.getGrade());
        }
    }
    public record NotificationResponse(Long id, String eventType, Long studentId,
                                       String message, LocalDateTime receivedAt) {
        public static NotificationResponse from(StudentEventLog e) {
            return new NotificationResponse(e.getId(), e.getEventType(), e.getStudentId(),
                    e.getMessage(), e.getReceivedAt());
        }
    }
}
