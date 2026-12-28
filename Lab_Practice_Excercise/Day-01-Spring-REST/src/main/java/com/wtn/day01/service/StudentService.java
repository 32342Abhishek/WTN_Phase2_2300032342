package com.wtn.day01.service;

import com.wtn.day01.exception.StudentNotFoundException;
import com.wtn.day01.model.Student;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory store for Day 01: the focus is REST/HTTP, not persistence.
 * Day 02 replaces this map with Spring Data JPA + MySQL.
 */
@Service
public class StudentService {

    private final Map<Long, Student> students = new ConcurrentHashMap<>();
    private final AtomicLong idSequence = new AtomicLong(0);

    public StudentService() {
        createStudent(new Student(null, "Aarav Sharma", "CSE", "aarav@example.com", 88.5));
        createStudent(new Student(null, "Priya Nair", "ECE", "priya@example.com", 92.0));
        createStudent(new Student(null, "Rohan Verma", "CSE", "rohan@example.com", 74.0));
    }

    public List<Student> getAllStudents() {
        return new ArrayList<>(students.values());
    }

    public Student getStudentById(Long id) {
        Student student = students.get(id);
        if (student == null) {
            throw new StudentNotFoundException(id);
        }
        return student;
    }

    public Student createStudent(Student student) {
        long id = idSequence.incrementAndGet();
        student.setStudentId(id);
        students.put(id, student);
        return student;
    }

    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);
        existing.setStudentName(updated.getStudentName());
        existing.setDepartment(updated.getDepartment());
        existing.setEmail(updated.getEmail());
        existing.setMarks(updated.getMarks());
        return existing;
    }

    public void deleteStudent(Long id) {
        if (students.remove(id) == null) {
            throw new StudentNotFoundException(id);
        }
    }
}
