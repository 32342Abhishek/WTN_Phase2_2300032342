package com.wtn.day13.marks.kafka;

import com.wtn.day13.marks.event.StudentRegisteredEvent;
import com.wtn.day13.marks.model.Marks;
import com.wtn.day13.marks.repository.MarksRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class MarksEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(MarksEventConsumer.class);

    private final MarksRepository marksRepository;
    private final ObjectMapper objectMapper;

    public MarksEventConsumer(MarksRepository marksRepository, ObjectMapper objectMapper) {
        this.marksRepository = marksRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * Consumes student registration events and creates an initial
     * (pending) marks record for the new student.
     */
    @KafkaListener(topics = "${app.kafka.student-events-topic:student-events}",
            groupId = "marks-service-group")
    public void consumeStudentRegistered(String payload) {
        try {
            StudentRegisteredEvent event =
                    objectMapper.readValue(payload, StudentRegisteredEvent.class);
            log.info("Received student registration event: {}", event);
            if (!marksRepository.existsByStudentId(event.studentId())) {
                Marks initial = new Marks(event.studentId(), null, 0.0, "PENDING");
                marksRepository.save(initial);
                log.info("Created initial marks record for student {}", event.studentId());
            } else {
                log.info("Marks record already exists for student {}, skipping",
                        event.studentId());
            }
        } catch (JsonProcessingException e) {
            log.error("Could not parse student event payload: {}", payload, e);
        }
    }
}
