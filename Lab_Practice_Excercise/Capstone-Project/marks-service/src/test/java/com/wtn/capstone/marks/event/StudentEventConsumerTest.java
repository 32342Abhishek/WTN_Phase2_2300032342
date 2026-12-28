package com.wtn.capstone.marks.event;
import com.wtn.capstone.marks.model.Marks;
import com.wtn.capstone.marks.model.StudentEventLog;
import com.wtn.capstone.marks.repository.MarksRepository;
import com.wtn.capstone.marks.repository.StudentEventLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class)
class StudentEventConsumerTest {
    @Mock MarksRepository marksRepository;
    @Mock StudentEventLogRepository eventLogs;
    @Spy ObjectMapper objectMapper = new ObjectMapper();
    @InjectMocks StudentEventConsumer consumer;
    @Test void consume_newStudent_createsNotificationAndDefaultMarks() {
        when(marksRepository.existsByStudentId(5L)).thenReturn(false);
        consumer.consume("{\"eventType\":\"STUDENT_REGISTERED\",\"studentId\":5,"
                + "\"studentName\":\"Asha Verma\",\"courseId\":1}");
        verify(eventLogs).save(any(StudentEventLog.class));
        verify(marksRepository).save(any(Marks.class));
    }
    @Test void consume_existingStudent_skipsDefaultMarks() {
        when(marksRepository.existsByStudentId(5L)).thenReturn(true);
        consumer.consume("{\"eventType\":\"STUDENT_REGISTERED\",\"studentId\":5,"
                + "\"studentName\":\"Asha Verma\",\"courseId\":1}");
        verify(eventLogs).save(any(StudentEventLog.class));
        verify(marksRepository, never()).save(any(Marks.class));
    }
}
