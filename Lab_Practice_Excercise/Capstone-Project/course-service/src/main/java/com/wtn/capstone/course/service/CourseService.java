package com.wtn.capstone.course.service;
import com.wtn.capstone.course.dto.CourseDtos;
import com.wtn.capstone.course.exception.DuplicateResourceException;
import com.wtn.capstone.course.exception.ResourceNotFoundException;
import com.wtn.capstone.course.model.Course;
import com.wtn.capstone.course.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service
public class CourseService {
    private final CourseRepository repository;
    public CourseService(CourseRepository repository) { this.repository = repository; }
    public List<CourseDtos.CourseResponse> getAllCourses() {
        return repository.findAll().stream().map(CourseDtos.CourseResponse::from).toList();
    }
    public CourseDtos.CourseResponse getCourseById(Long id) {
        return CourseDtos.CourseResponse.from(findOrThrow(id));
    }
    public List<CourseDtos.CourseResponse> getByDepartment(String department) {
        return repository.findByDepartment(department).stream()
                .map(CourseDtos.CourseResponse::from).toList();
    }
    @Transactional
    public CourseDtos.CourseResponse createCourse(CourseDtos.CourseRequest request) {
        if (repository.existsByCourseCode(request.courseCode())) {
            throw new DuplicateResourceException("Course already exists with code: " + request.courseCode());
        }
        Course saved = repository.save(new Course(request.courseCode(), request.courseName(),
                request.department(), request.credits(), request.durationWeeks(), request.description()));
        return CourseDtos.CourseResponse.from(saved);
    }
    @Transactional
    public CourseDtos.CourseResponse updateCourse(Long id, CourseDtos.CourseRequest request) {
        Course course = findOrThrow(id);
        course.setCourseCode(request.courseCode());
        course.setCourseName(request.courseName());
        course.setDepartment(request.department());
        course.setCredits(request.credits());
        course.setDurationWeeks(request.durationWeeks());
        course.setDescription(request.description());
        return CourseDtos.CourseResponse.from(repository.save(course));
    }
    @Transactional
    public void deleteCourse(Long id) { repository.delete(findOrThrow(id)); }
    private Course findOrThrow(Long id) {
        return repository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Course not found with id: " + id));
    }
}
