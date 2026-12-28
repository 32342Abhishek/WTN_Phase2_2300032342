package com.wtn.capstone.student.repository;
import com.wtn.capstone.student.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByEmail(String email);
    List<Student> findByDepartment(String department);
    List<Student> findByStudentNameContainingIgnoreCase(String studentName);
}
