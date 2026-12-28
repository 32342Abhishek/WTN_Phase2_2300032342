package com.wtn.day12.student.service;

import com.wtn.day12.student.kafka.StudentEventProducer;
import com.wtn.day12.student.model.Student;
import com.wtn.day12.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentServiceKafkaTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private StudentEventProducer studentEventProducer;

    @InjectMocks
    private StudentService studentService;

    @Test
    void registeringStudentPublishesKafkaEvent() {
        Student saved = new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5);
        saved.setStudentId(1L);
        when(studentRepository.save(any(Student.class))).thenReturn(saved);

        Student created = studentService.createStudent(
                new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5));

        assertThat(created.getStudentId()).isEqualTo(1L);
        verify(studentEventProducer).publishStudentRegistered(saved);
    }
}
