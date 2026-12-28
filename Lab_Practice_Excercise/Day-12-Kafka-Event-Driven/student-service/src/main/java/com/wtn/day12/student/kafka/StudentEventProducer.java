package com.wtn.day12.student.kafka;

import com.wtn.day12.student.event.StudentRegisteredEvent;
import com.wtn.day12.student.model.Student;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
public class StudentEventProducer {

    private static final Logger log = LoggerFactory.getLogger(StudentEventProducer.class);

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topic;

    public StudentEventProducer(KafkaTemplate<String, String> kafkaTemplate,
                                ObjectMapper objectMapper,
                                @Value("${app.kafka.student-events-topic:student-events}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.topic = topic;
    }

    public void publishStudentRegistered(Student student) {
        StudentRegisteredEvent event = new StudentRegisteredEvent(
                student.getStudentId(), student.getStudentName(), student.getEmail(),
                student.getDepartment(), "STUDENT_REGISTERED", LocalDateTime.now());
        try {
            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(topic, String.valueOf(student.getStudentId()), payload)
                    .whenComplete((result, ex) -> {
                        if (ex != null) {
                            log.error("Failed to publish {} to {}", event, topic, ex);
                        } else {
                            log.info("Published {} to topic {} partition {} offset {}",
                                    event, topic,
                                    result.getRecordMetadata().partition(),
                                    result.getRecordMetadata().offset());
                        }
                    });
        } catch (Exception e) {
            throw new IllegalStateException("Could not serialise student event", e);
        }
    }
}
