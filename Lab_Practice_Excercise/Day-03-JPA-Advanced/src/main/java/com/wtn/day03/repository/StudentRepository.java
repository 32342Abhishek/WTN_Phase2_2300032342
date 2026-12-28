package com.wtn.day03.repository;

import com.wtn.day03.model.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Page<Student> findByDepartmentDepartmentName(String departmentName, Pageable pageable);

    // ---- Custom JPQL queries (Exercise 3) ----

    @Query("SELECT s FROM Student s WHERE s.department.departmentName = :departmentName ORDER BY s.marks DESC")
    List<Student> findByDepartmentNameJpql(@Param("departmentName") String departmentName);

    @Query("SELECT s FROM Student s WHERE s.marks > :minMarks ORDER BY s.marks DESC")
    List<Student> findStudentsWithMarksAbove(@Param("minMarks") Double minMarks);

    @Query("SELECT AVG(s.marks) FROM Student s WHERE s.department.departmentName = :departmentName")
    Double getAverageMarksByDepartment(@Param("departmentName") String departmentName);

    @Query("SELECT s FROM Student s WHERE LOWER(s.studentName) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Student> searchByNameJpql(@Param("name") String name);
}
