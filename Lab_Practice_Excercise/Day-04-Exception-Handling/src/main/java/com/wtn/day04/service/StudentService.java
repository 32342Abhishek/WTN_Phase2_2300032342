package com.wtn.day04.service;

import com.wtn.day04.exception.DuplicateStudentException;
import com.wtn.day04.exception.InvalidMarksException;
import com.wtn.day04.exception.StudentNotFoundException;
import com.wtn.day04.model.Student;
import com.wtn.day04.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student createStudent(Student student) {
        validateMarks(student.getMarks());
        if (studentRepository.existsByEmail(student.getEmail())) {
            throw new DuplicateStudentException(student.getEmail());
        }
        student.setStudentId(null);
        return studentRepository.save(student);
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
        validateMarks(updated.getMarks());
        Student existing = getStudentById(id);
        if (studentRepository.existsByEmailAndStudentIdNot(updated.getEmail(), id)) {
            throw new DuplicateStudentException(updated.getEmail());
        }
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

    /** Defence in depth: @Valid catches bad marks at the API boundary,
     *  this guard protects any non-HTTP caller of the service. */
    private void validateMarks(Double marks) {
        if (marks == null || marks < 0 || marks > 100) {
            throw new InvalidMarksException(marks);
        }
    }
}
