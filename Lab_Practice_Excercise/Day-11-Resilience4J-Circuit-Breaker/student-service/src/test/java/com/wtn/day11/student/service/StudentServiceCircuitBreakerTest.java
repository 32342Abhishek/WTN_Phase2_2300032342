package com.wtn.day11.student.service;

import com.wtn.day11.student.client.CourseClient;
import com.wtn.day11.student.dto.CourseDetailsResponse;
import com.wtn.day11.student.dto.CourseResponse;
import com.wtn.day11.student.model.Student;
import com.wtn.day11.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentServiceCircuitBreakerTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private CourseClient courseClient;

    @InjectMocks
    private StudentService studentService;

    @Test
    void returnsCourseFromCourseServiceWhenHealthy() {
        Student student = new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5);
        student.setStudentId(1L);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseClient.getCourseById(1L)).thenReturn(
                new CourseResponse(1L, "Spring Boot", "CS501", "CSE", 4));

        CourseDetailsResponse response = studentService.getCourseDetails(1L, 1L, false);

        assertThat(response.source()).isEqualTo("course-service");
        assertThat(response.courseName()).isEqualTo("Spring Boot");
    }

    @Test
    void fallbackReturnsFriendlyMessage() {
        CourseDetailsResponse response = studentService.courseDetailsFallback(
                1L, 1L, true, new RuntimeException("connection refused"));

        assertThat(response.source()).isEqualTo("fallback");
        assertThat(response.message()).contains("unavailable");
    }
}
