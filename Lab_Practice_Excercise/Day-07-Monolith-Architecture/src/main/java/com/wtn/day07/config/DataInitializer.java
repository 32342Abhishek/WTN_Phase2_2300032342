package com.wtn.day07.config;

import com.wtn.day07.course.model.Course;
import com.wtn.day07.course.repository.CourseRepository;
import com.wtn.day07.department.model.Department;
import com.wtn.day07.department.repository.DepartmentRepository;
import com.wtn.day07.marks.model.Marks;
import com.wtn.day07.marks.repository.MarksRepository;
import com.wtn.day07.student.model.Student;
import com.wtn.day07.student.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedMonolith(StudentRepository students, CourseRepository courses,
                                   MarksRepository marks, DepartmentRepository departments) {
        return args -> {
            if (students.count() > 0) {
                return;
            }
            departments.save(new Department("CSE", "Dr. Rao"));
            departments.save(new Department("ECE", "Dr. Menon"));
            students.save(new Student("Aarav Sharma", "CSE", "aarav@example.com", 88.5));
            students.save(new Student("Priya Nair", "ECE", "priya@example.com", 92.0));
            courses.save(new Course("Spring Boot", "CS501", "CSE", 4));
            courses.save(new Course("React", "CS502", "CSE", 3));
            Marks sample = new Marks(1L, 1L, 88.5, "B");
            marks.save(sample);
        };
    }
}
