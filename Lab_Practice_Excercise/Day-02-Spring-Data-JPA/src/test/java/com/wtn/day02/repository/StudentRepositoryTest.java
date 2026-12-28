package com.wtn.day02.repository;

import com.wtn.day02.model.Student;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;
import java.util.List;
import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class StudentRepositoryTest {

    @Autowired
    private StudentRepository studentRepository;

    @Test
    void saveFindAndCustomFindersWork() {
        studentRepository.save(new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5));
        studentRepository.save(new Student("Priya Nair", "ECE", "priya@example.com", 92.0));

        assertThat(studentRepository.findAll()).hasSize(2);
        assertThat(studentRepository.findByDepartment("CSE")).hasSize(1);
        assertThat(studentRepository.findByStudentName("Priya Nair")).hasSize(1);
        List<Student> above80 = studentRepository.findByMarksGreaterThan(80.0);
        assertThat(above80).hasSize(2);
    }

    @Test
    void deleteByIdRemovesRecord() {
        Student saved = studentRepository.save(
                new Student("Rohan Verma", "CSE", "rohan@example.com", 74.0));
        studentRepository.deleteById(saved.getStudentId());
        assertThat(studentRepository.findById(saved.getStudentId())).isEmpty();
    }
}
