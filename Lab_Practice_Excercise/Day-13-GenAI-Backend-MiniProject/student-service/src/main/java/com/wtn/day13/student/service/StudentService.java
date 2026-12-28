package com.wtn.day13.student.service;

import com.wtn.day13.student.exception.StudentNotFoundException;
import com.wtn.day13.student.model.Student;
import com.wtn.day13.student.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import com.wtn.day13.student.client.CourseClient;
import com.wtn.day13.student.dto.CourseDetailsResponse;
import com.wtn.day13.student.dto.CourseResponse;
import com.wtn.day13.student.kafka.StudentEventProducer;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;

    private final CourseClient courseClient;
    private final StudentEventProducer studentEventProducer;

    public StudentService(StudentRepository studentRepository, CourseClient courseClient, StudentEventProducer studentEventProducer) {
        this.studentRepository = studentRepository;
        this.courseClient = courseClient;
        this.studentEventProducer = studentEventProducer;
    }

    public Student createStudent(Student student) {
        student.setStudentId(null);
        Student saved = studentRepository.save(student);
        studentEventProducer.publishStudentRegistered(saved);
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));
    }

    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);
        existing.setStudentName(updated.getStudentName());
        existing.setDepartment(updated.getDepartment());
        existing.setEmail(updated.getEmail());
        existing.setMarks(updated.getMarks());
        return studentRepository.save(existing);
    }

    public void deleteStudent(Long id) {
        if (!studentRepository.existsById(id)) {
            throw new StudentNotFoundException(id);
        }
        studentRepository.deleteById(id);
    }

    /**
     * Calls Course Service through a Resilience4J circuit breaker.
     * After 5 calls with >=50% failures the breaker OPENs and calls fail
     * fast into the fallback; after 10s it goes HALF_OPEN and lets trial
     * calls through; success closes it again.
     */
    @CircuitBreaker(name = "courseService", fallbackMethod = "courseDetailsFallback")
    public CourseDetailsResponse getCourseDetails(Long studentId, Long courseId,
                                                  boolean simulateFailure) {
        Student student = getStudentById(studentId);
        if (simulateFailure) {
            courseClient.simulateFailure();
        }
        CourseResponse course = courseClient.getCourseById(courseId);
        return new CourseDetailsResponse(student.getStudentId(), student.getStudentName(),
                course.courseId(), course.courseName(), "course-service",
                "Course fetched from Course Service");
    }

    public CourseDetailsResponse courseDetailsFallback(Long studentId, Long courseId,
                                                       boolean simulateFailure, Throwable throwable) {
        return new CourseDetailsResponse(studentId, null, courseId, null, "fallback",
                "Course Service is unavailable right now ("
                        + throwable.getClass().getSimpleName()
                        + "). Please try again later.");
    }
}
