package com.wtn.capstone.course.service;
import com.wtn.capstone.course.dto.CourseDtos;
import com.wtn.capstone.course.exception.DuplicateResourceException;
import com.wtn.capstone.course.exception.ResourceNotFoundException;
import com.wtn.capstone.course.model.Course;
import com.wtn.capstone.course.repository.CourseRepository;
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
class CourseServiceTest {
    @Mock CourseRepository repository;
    @InjectMocks CourseService service;
    private Course sample() {
        Course c = new Course("CS101", "Java Programming", "CSE", 4, 12, "Core Java");
        c.setCourseId(1L);
        return c;
    }
    @Test void createCourse_saves() {
        when(repository.existsByCourseCode("CS101")).thenReturn(false);
        when(repository.save(any(Course.class))).thenReturn(sample());
        var res = service.createCourse(new CourseDtos.CourseRequest(
                "CS101", "Java Programming", "CSE", 4, 12, "Core Java"));
        assertEquals("CS101", res.courseCode());
    }
    @Test void createCourse_duplicateCode_throws() {
        when(repository.existsByCourseCode("CS101")).thenReturn(true);
        assertThrows(DuplicateResourceException.class, () -> service.createCourse(
                new CourseDtos.CourseRequest("CS101", "Java", "CSE", 4, 12, "")));
    }
    @Test void getCourseById_notFound_throws() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getCourseById(99L));
    }
}
