package com.wtn.day13.student.event;

import java.time.LocalDateTime;

/**
 * Event published to the `student-events` Kafka topic when a student registers.
 * The same JSON shape is consumed by Marks Service (its own copy of this record).
 */
public record StudentRegisteredEvent(Long studentId, String studentName, String email,
                                     String department, String eventType,
                                     LocalDateTime registeredAt) {
}
