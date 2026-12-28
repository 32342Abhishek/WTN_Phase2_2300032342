package com.wtn.day10.student.service;

import com.wtn.day10.student.model.Student;
import com.wtn.day10.student.repository.StudentRepository;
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

    @InjectMocks
    private StudentService studentService;

    @Test
    void createAndRetrieveStudent() {
        Student saved = new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5);
        saved.setStudentId(1L);
        when(studentRepository.save(any(Student.class))).thenReturn(saved);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(saved));

        assertThat(studentService.createStudent(
                new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5))
                .getStudentId()).isEqualTo(1L);
        assertThat(studentService.getStudentById(1L).getStudentName())
                .isEqualTo("Aarav Sharma");
        verify(studentRepository).findById(1L);
    }
}
