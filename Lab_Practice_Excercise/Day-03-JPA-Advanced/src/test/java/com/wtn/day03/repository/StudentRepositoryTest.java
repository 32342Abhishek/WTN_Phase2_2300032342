package com.wtn.day03.repository;

import com.wtn.day03.model.Department;
import com.wtn.day03.model.Student;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.ActiveProfiles;
import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class StudentRepositoryTest {

    @Autowired
    private StudentRepository studentRepository;
    @Autowired
    private DepartmentRepository departmentRepository;

    @Test
    void paginationSortingAndJpqlWork() {
        Department cse = departmentRepository.save(new Department("CSE"));
        Student a = new Student("Aarav Sharma", "aarav@example.com", 88.5);
        a.setDepartment(cse);
        Student b = new Student("Rohan Verma", "rohan@example.com", 74.0);
        b.setDepartment(cse);
        studentRepository.saveAll(java.util.List.of(a, b));

        assertThat(studentRepository.findAll(PageRequest.of(0, 1)).getTotalElements()).isEqualTo(2);
        assertThat(studentRepository.findAll(Sort.by("marks").descending()).get(0).getMarks())
                .isEqualTo(88.5);
        assertThat(studentRepository.findByDepartmentNameJpql("CSE")).hasSize(2);
        assertThat(studentRepository.findStudentsWithMarksAbove(80.0)).hasSize(1);
        assertThat(studentRepository.getAverageMarksByDepartment("CSE")).isEqualTo(81.25);
        assertThat(studentRepository.searchByNameJpql("aarav")).hasSize(1);
    }
}
