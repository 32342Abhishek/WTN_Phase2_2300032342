package com.wtn.day02.service;

import com.wtn.day02.exception.StudentNotFoundException;
import com.wtn.day02.model.Student;
import com.wtn.day02.repository.StudentRepository;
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

    @Transactional(readOnly = true)
    public List<Student> getStudentsByDepartment(String department) {
        return studentRepository.findByDepartment(department);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByName(String studentName) {
        return studentRepository.findByStudentName(studentName);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsWithMarksGreaterThan(Double marks) {
        return studentRepository.findByMarksGreaterThan(marks);
    }
}
