package com.wtn.capstone.course.repository;
import com.wtn.capstone.course.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface CourseRepository extends JpaRepository<Course, Long> {
    boolean existsByCourseCode(String courseCode);
    List<Course> findByDepartment(String department);
}
