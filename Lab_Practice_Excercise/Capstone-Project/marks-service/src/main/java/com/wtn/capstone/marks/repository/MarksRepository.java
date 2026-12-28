package com.wtn.capstone.marks.repository;
import com.wtn.capstone.marks.model.Marks;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MarksRepository extends JpaRepository<Marks, Long> {
    List<Marks> findByStudentId(Long studentId);
    boolean existsByStudentId(Long studentId);
}
