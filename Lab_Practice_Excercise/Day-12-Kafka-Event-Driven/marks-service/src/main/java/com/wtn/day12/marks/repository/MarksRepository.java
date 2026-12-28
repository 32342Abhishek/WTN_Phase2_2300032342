package com.wtn.day12.marks.repository;

import com.wtn.day12.marks.model.Marks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MarksRepository extends JpaRepository<Marks, Long> {

    java.util.List<Marks> findByStudentId(Long studentId);

    boolean existsByStudentId(Long studentId);
}
