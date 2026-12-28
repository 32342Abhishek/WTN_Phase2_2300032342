package com.wtn.capstone.student.event;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
@Component
public class StudentEventProducer {
    private static final Logger log = LoggerFactory.getLogger(StudentEventProducer.class);
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topic;
    public StudentEventProducer(KafkaTemplate<String, String> kafkaTemplate, ObjectMapper objectMapper,
                                @Value("${app.kafka.student-events-topic:student-events}") String topic) {
        this.kafkaTemplate = kafkaTemplate; this.objectMapper = objectMapper; this.topic = topic;
    }
    public void publishStudentRegistered(StudentRegisteredEvent event) {
        try {
            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(topic, String.valueOf(event.studentId()), payload)
                    .whenComplete((result, ex) -> {
                        if (ex != null) log.error("Failed to publish event to {}", topic, ex);
                        else log.info("Published STUDENT_REGISTERED for student {} to topic {}",
                                event.studentId(), topic);
                    });
        } catch (Exception e) {
            log.error("Could not serialize student event", e);
        }
    }
}
