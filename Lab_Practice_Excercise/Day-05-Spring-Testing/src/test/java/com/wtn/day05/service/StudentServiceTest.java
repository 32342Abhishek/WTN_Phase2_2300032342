package com.wtn.day05.service;

import com.wtn.day05.exception.StudentNotFoundException;
import com.wtn.day05.model.Student;
import com.wtn.day05.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.List;
import java.util.Optional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentService studentService;

    private Student sampleStudent() {
        Student student = new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5);
        student.setStudentId(1L);
        return student;
    }

    @Test
    void createStudentSavesAndReturnsStudent() {
        Student input = new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5);
        when(studentRepository.save(any(Student.class))).thenReturn(sampleStudent());

        Student created = studentService.createStudent(input);

        assertThat(created.getStudentId()).isEqualTo(1L);
        assertThat(created.getStudentName()).isEqualTo("Aarav Sharma");
        verify(studentRepository).save(input);
    }

    @Test
    void getStudentByIdReturnsStudent() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent()));

        Student found = studentService.getStudentById(1L);

        assertThat(found.getEmail()).isEqualTo("aarav@example.com");
        verify(studentRepository).findById(1L);
    }

    @Test
    void getAllStudentsReturnsList() {
        when(studentRepository.findAll()).thenReturn(List.of(sampleStudent()));
        assertThat(studentService.getAllStudents()).hasSize(1);
        verify(studentRepository).findAll();
    }

    @Test
    void getStudentByIdThrowsWhenNotFound() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.getStudentById(99L))
                .isInstanceOf(StudentNotFoundException.class)
                .hasMessageContaining("99");
        verify(studentRepository).findById(99L);
    }

    @Test
    void deleteStudentDeletesExistingRecord() {
        when(studentRepository.existsById(1L)).thenReturn(true);

        studentService.deleteStudent(1L);

        verify(studentRepository).deleteById(1L);
    }

    @Test
    void deleteStudentThrowsWhenNotFound() {
        when(studentRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> studentService.deleteStudent(99L))
                .isInstanceOf(StudentNotFoundException.class);
        verify(studentRepository, never()).deleteById(99L);
    }
}
