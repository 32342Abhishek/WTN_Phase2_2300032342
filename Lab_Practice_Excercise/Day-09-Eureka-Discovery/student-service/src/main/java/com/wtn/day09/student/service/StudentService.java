package com.wtn.day09.student.service;

import com.wtn.day09.student.exception.StudentNotFoundException;
import com.wtn.day09.student.model.Student;
import com.wtn.day09.student.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import com.wtn.day09.student.client.CourseClient;
import com.wtn.day09.student.dto.CourseResponse;
import com.wtn.day09.student.dto.StudentCourseResponse;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;

    private final CourseClient courseClient;

    public StudentService(StudentRepository studentRepository, CourseClient courseClient) {
        this.studentRepository = studentRepository;
        this.courseClient = courseClient;
    }

    public Student createStudent(Student student) {
        student.setStudentId(null);
        Student saved = studentRepository.save(student);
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

    /** Service-to-service call: Student Service -> (Feign + LoadBalancer) -> Course Service. */
    @Transactional(readOnly = true)
    public StudentCourseResponse getStudentWithCourse(Long studentId, Long courseId) {
        Student student = getStudentById(studentId);
        CourseResponse course = courseClient.getCourseById(courseId);
        return new StudentCourseResponse(student.getStudentId(), student.getStudentName(), course);
    }
}
