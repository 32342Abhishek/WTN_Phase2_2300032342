package com.wtn.capstone.marks.repository;
import com.wtn.capstone.marks.model.StudentEventLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface StudentEventLogRepository extends JpaRepository<StudentEventLog, Long> {
    List<StudentEventLog> findAllByOrderByReceivedAtDesc();
}
