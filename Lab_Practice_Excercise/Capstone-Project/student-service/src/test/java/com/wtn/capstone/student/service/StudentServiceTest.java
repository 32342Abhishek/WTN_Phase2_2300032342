package com.wtn.capstone.student.service;
import com.wtn.capstone.student.client.CourseClient;
import com.wtn.capstone.student.dto.CourseSummary;
import com.wtn.capstone.student.dto.StudentRequest;
import com.wtn.capstone.student.dto.StudentResponse;
import com.wtn.capstone.student.event.StudentEventProducer;
import com.wtn.capstone.student.exception.DuplicateResourceException;
import com.wtn.capstone.student.exception.ResourceNotFoundException;
import com.wtn.capstone.student.model.Student;
import com.wtn.capstone.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class)
class StudentServiceTest {
    @Mock StudentRepository repository;
    @Mock StudentEventProducer eventProducer;
    @Mock CourseClient courseClient;
    @InjectMocks StudentService service;
    private Student sample() {
        Student s = new Student("Asha Verma", "CSE", "asha@example.com", 88.5, 1L);
        s.setStudentId(1L);
        return s;
    }
    @Test void createStudent_savesAndPublishesEvent() {
        when(repository.existsByEmail("asha@example.com")).thenReturn(false);
        when(repository.save(any(Student.class))).thenReturn(sample());
        StudentResponse res = service.createStudent(
                new StudentRequest("Asha Verma", "CSE", "asha@example.com", 88.5, 1L));
        assertEquals(1L, res.studentId());
        assertEquals("Asha Verma", res.studentName());
        verify(eventProducer).publishStudentRegistered(any());
    }
    @Test void createStudent_duplicateEmail_throws() {
        when(repository.existsByEmail("asha@example.com")).thenReturn(true);
        assertThrows(DuplicateResourceException.class, () -> service.createStudent(
                new StudentRequest("Asha Verma", "CSE", "asha@example.com", 88.5, 1L)));
        verify(repository, never()).save(any());
    }
    @Test void getStudentById_notFound_throws() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getStudentById(99L));
    }
    @Test void deleteStudent_existing_deletes() {
        when(repository.findById(1L)).thenReturn(Optional.of(sample()));
        service.deleteStudent(1L);
        verify(repository).delete(any(Student.class));
    }
    @Test void getStudentCourse_callsCourseService() {
        when(repository.findById(1L)).thenReturn(Optional.of(sample()));
        when(courseClient.getCourseById(1L, "Bearer token")).thenReturn(
                new CourseSummary(1L, "CS101", "Java Programming", "CSE", 4, null));
        CourseSummary res = service.getStudentCourse(1L, "Bearer token");
        assertEquals("Java Programming", res.courseName());
        assertEquals("course-service", res.source());
    }
    @Test void courseFallback_returnsFallbackResponse() {
        when(repository.findById(1L)).thenReturn(Optional.of(sample()));
        CourseSummary res = service.courseFallback(1L, "Bearer token", new RuntimeException("down"));
        assertEquals("fallback", res.source());
    }
}
