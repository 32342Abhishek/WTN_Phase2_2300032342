package com.wtn.capstone.student.service;
import com.wtn.capstone.student.client.CourseClient;
import com.wtn.capstone.student.dto.*;
import com.wtn.capstone.student.event.StudentEventProducer;
import com.wtn.capstone.student.event.StudentRegisteredEvent;
import com.wtn.capstone.student.exception.DuplicateResourceException;
import com.wtn.capstone.student.exception.ResourceNotFoundException;
import com.wtn.capstone.student.model.Student;
import com.wtn.capstone.student.repository.StudentRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service
public class StudentService {
    private static final Logger log = LoggerFactory.getLogger(StudentService.class);
    private final StudentRepository repository;
    private final StudentEventProducer eventProducer;
    private final CourseClient courseClient;
    public StudentService(StudentRepository repository, StudentEventProducer eventProducer,
                          CourseClient courseClient) {
        this.repository = repository; this.eventProducer = eventProducer; this.courseClient = courseClient;
    }
    public List<StudentResponse> getAllStudents() {
        return repository.findAll().stream().map(StudentResponse::from).toList();
    }
    public StudentResponse getStudentById(Long id) {
        return StudentResponse.from(findOrThrow(id));
    }
    public List<StudentResponse> searchByName(String name) {
        return repository.findByStudentNameContainingIgnoreCase(name).stream()
                .map(StudentResponse::from).toList();
    }
    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        if (repository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("Student already exists with email: " + request.email());
        }
        Student saved = repository.save(new Student(request.studentName(), request.department(),
                request.email(), request.marks(), request.courseId()));
        eventProducer.publishStudentRegistered(StudentRegisteredEvent.of(saved.getStudentId(),
                saved.getStudentName(), saved.getDepartment(), saved.getEmail(), saved.getCourseId()));
        return StudentResponse.from(saved);
    }
    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = findOrThrow(id);
        student.setStudentName(request.studentName());
        student.setDepartment(request.department());
        student.setEmail(request.email());
        student.setMarks(request.marks());
        student.setCourseId(request.courseId());
        return StudentResponse.from(repository.save(student));
    }
    @Transactional
    public void deleteStudent(Long id) {
        repository.delete(findOrThrow(id));
    }
    /**
     * Feign call to course-service protected by a Resilience4J circuit breaker.
     * If course-service is down (or the breaker is OPEN), the fallback is returned
     * instead of failing the request.
     */
    @CircuitBreaker(name = "courseService", fallbackMethod = "courseFallback")
    public CourseSummary getStudentCourse(Long studentId, String authorization) {
        Student student = findOrThrow(studentId);
        if (student.getCourseId() == null) {
            throw new ResourceNotFoundException("Student " + studentId + " is not enrolled in a course");
        }
        CourseSummary course = courseClient.getCourseById(student.getCourseId(), authorization);
        return new CourseSummary(course.courseId(), course.courseCode(), course.courseName(),
                course.department(), course.credits(), "course-service");
    }
    public CourseSummary courseFallback(Long studentId, String authorization, Throwable ex) {
        log.warn("Circuit breaker fallback for student {}: {}", studentId, ex.toString());
        Long courseId = repository.findById(studentId).map(Student::getCourseId).orElse(null);
        return CourseSummary.fallback(courseId);
    }
    private Student findOrThrow(Long id) {
        return repository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Student not found with id: " + id));
    }
}
