package com.wtn.day13.student.service;

import com.wtn.day13.student.client.CourseClient;
import com.wtn.day13.student.kafka.StudentEventProducer;
import com.wtn.day13.student.model.Student;
import com.wtn.day13.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;
    @Mock
    private CourseClient courseClient;
    @Mock
    private StudentEventProducer studentEventProducer;

    @InjectMocks
    private StudentService studentService;

    @Test
    void createStudentSavesAndPublishesEvent() {
        Student saved = new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5);
        saved.setStudentId(1L);
        when(studentRepository.save(any(Student.class))).thenReturn(saved);

        Student created = studentService.createStudent(
                new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5));

        assertThat(created.getStudentId()).isEqualTo(1L);
        verify(studentEventProducer).publishStudentRegistered(saved);
    }

    @Test
    void getStudentByIdReturnsStudent() {
        Student saved = new Student("Priya Nair", "ECE", "priya@example.com", 92.0);
        saved.setStudentId(2L);
        when(studentRepository.findById(2L)).thenReturn(Optional.of(saved));
        assertThat(studentService.getStudentById(2L).getStudentName()).isEqualTo("Priya Nair");
    }
}
