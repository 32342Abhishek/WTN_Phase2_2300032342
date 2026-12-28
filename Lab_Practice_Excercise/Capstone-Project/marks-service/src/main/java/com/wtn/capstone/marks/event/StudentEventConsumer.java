package com.wtn.capstone.marks.event;
import com.wtn.capstone.marks.model.Marks;
import com.wtn.capstone.marks.model.StudentEventLog;
import com.wtn.capstone.marks.repository.MarksRepository;
import com.wtn.capstone.marks.repository.StudentEventLogRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
/**
 * Consumes student-registered events from the student-events topic.
 * For each event it stores a notification record and, for a brand-new
 * student, creates a default marks record so the student appears in the
 * marks module immediately after registration.
 */
@Component
public class StudentEventConsumer {
    private static final Logger log = LoggerFactory.getLogger(StudentEventConsumer.class);
    private final MarksRepository marksRepository;
    private final StudentEventLogRepository eventLogs;
    private final ObjectMapper objectMapper;
    public StudentEventConsumer(MarksRepository marksRepository,
                                StudentEventLogRepository eventLogs, ObjectMapper objectMapper) {
        this.marksRepository = marksRepository; this.eventLogs = eventLogs;
        this.objectMapper = objectMapper;
    }
    @KafkaListener(topics = "${app.kafka.student-events-topic:student-events}",
                   groupId = "${spring.kafka.consumer.group-id:marks-service}")
    @Transactional
    public void consume(String payload) {
        try {
            JsonNode event = objectMapper.readTree(payload);
            String eventType = event.path("eventType").asText("STUDENT_REGISTERED");
            Long studentId = event.path("studentId").asLong();
            String studentName = event.path("studentName").asText("");
            Long courseId = event.hasNonNull("courseId") ? event.path("courseId").asLong() : null;
            log.info("Received {} event for student {} ({})", eventType, studentId, studentName);
            eventLogs.save(new StudentEventLog(eventType, studentId,
                    "Welcome notification: student " + studentName + " (id " + studentId
                            + ") registered successfully"));
            if (!marksRepository.existsByStudentId(studentId)) {
                Marks defaults = new Marks(studentId, courseId, "Orientation", 0, 100);
                defaults.setGrade("-");
                marksRepository.save(defaults);
                log.info("Created default marks record for student {}", studentId);
            }
        } catch (Exception e) {
            log.error("Failed to process student event payload: {}", payload, e);
        }
    }
}
