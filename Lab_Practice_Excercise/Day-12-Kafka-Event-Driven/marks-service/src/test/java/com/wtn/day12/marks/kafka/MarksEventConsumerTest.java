package com.wtn.day12.marks.kafka;

import com.wtn.day12.marks.model.Marks;
import com.wtn.day12.marks.repository.MarksRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MarksEventConsumerTest {

    @Mock
    private MarksRepository marksRepository;

    @Test
    void consumerCreatesInitialMarksRecord() {
        ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
        MarksEventConsumer consumer = new MarksEventConsumer(marksRepository, objectMapper);
        when(marksRepository.existsByStudentId(1L)).thenReturn(false);

        consumer.consumeStudentRegistered(
                "{\"studentId\":1,\"studentName\":\"Aarav Sharma\","
                        + "\"email\":\"aarav@example.com\",\"department\":\"CSE\","
                        + "\"eventType\":\"STUDENT_REGISTERED\","
                        + "\"registeredAt\":\"2026-12-27T10:15:30\"}");

        ArgumentCaptor<Marks> captor = ArgumentCaptor.forClass(Marks.class);
        verify(marksRepository).save(captor.capture());
        assertThat(captor.getValue().getStudentId()).isEqualTo(1L);
        assertThat(captor.getValue().getGrade()).isEqualTo("PENDING");
    }
}
