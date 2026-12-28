package com.wtn.day03.service;

import com.wtn.day03.dto.PageResponse;
import com.wtn.day03.dto.StudentRequest;
import com.wtn.day03.dto.StudentResponse;
import com.wtn.day03.exception.StudentNotFoundException;
import com.wtn.day03.model.Address;
import com.wtn.day03.model.Course;
import com.wtn.day03.model.Department;
import com.wtn.day03.model.Student;
import com.wtn.day03.repository.CourseRepository;
import com.wtn.day03.repository.DepartmentRepository;
import com.wtn.day03.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;

    public StudentService(StudentRepository studentRepository,
                          DepartmentRepository departmentRepository,
                          CourseRepository courseRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
    }

    public StudentResponse createStudent(StudentRequest request) {
        Department department = departmentRepository.findByDepartmentName(request.department())
                .orElseGet(() -> departmentRepository.save(new Department(request.department())));
        Student student = new Student(request.studentName(), request.email(), request.marks());
        student.setDepartment(department);
        if (request.city() != null) {
            student.setAddress(new Address(request.city(), request.state(), request.pincode()));
        }
        if (request.courseNames() != null) {
            for (String courseName : request.courseNames()) {
                Course course = courseRepository.findByCourseName(courseName)
                        .orElseGet(() -> courseRepository.save(new Course(courseName, 3)));
                student.getCourses().add(course);
            }
        }
        return StudentResponse.from(studentRepository.save(student));
    }

    /** Pagination + sorting (Exercise 1). sortBy: studentName | marks | studentId. */
    @Transactional(readOnly = true)
    public PageResponse<StudentResponse> getStudentsPaged(int page, int size,
                                                          String sortBy, String direction) {
        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<StudentResponse> result = studentRepository.findAll(pageable).map(StudentResponse::from);
        return PageResponse.from(result);
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsSortedByName() {
        return studentRepository.findAll(Sort.by("studentName").ascending())
                .stream().map(StudentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsSortedByMarks() {
        return studentRepository.findAll(Sort.by("marks").descending())
                .stream().map(StudentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<StudentResponse> getStudentsByDepartment(String department, int page, int size) {
        Page<StudentResponse> result = studentRepository
                .findByDepartmentDepartmentName(department, PageRequest.of(page, size))
                .map(StudentResponse::from);
        return PageResponse.from(result);
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        return StudentResponse.from(studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id)));
    }

    // ---- JPQL-backed queries (Exercise 3) ----

    @Transactional(readOnly = true)
    public List<StudentResponse> getByDepartmentJpql(String department) {
        return studentRepository.findByDepartmentNameJpql(department)
                .stream().map(StudentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsAboveMarks(Double minMarks) {
        return studentRepository.findStudentsWithMarksAbove(minMarks)
                .stream().map(StudentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public Double getAverageMarks(String department) {
        Double average = studentRepository.getAverageMarksByDepartment(department);
        return average == null ? 0.0 : average;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> searchByName(String name) {
        return studentRepository.searchByNameJpql(name)
                .stream().map(StudentResponse::from).toList();
    }
}
