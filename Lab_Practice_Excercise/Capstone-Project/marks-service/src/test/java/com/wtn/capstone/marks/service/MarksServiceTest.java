package com.wtn.capstone.marks.service;
import com.wtn.capstone.marks.dto.MarksDtos;
import com.wtn.capstone.marks.exception.ResourceNotFoundException;
import com.wtn.capstone.marks.model.Marks;
import com.wtn.capstone.marks.repository.MarksRepository;
import com.wtn.capstone.marks.repository.StudentEventLogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class)
class MarksServiceTest {
    @Mock MarksRepository repository;
    @Mock StudentEventLogRepository eventLogs;
    @InjectMocks MarksService service;
    @Test void createMarks_calculatesGrade() {
        when(repository.save(any(Marks.class))).thenAnswer(inv -> inv.getArgument(0));
        var res = service.createMarks(new MarksDtos.MarksRequest(1L, 1L, "Java", 92, 100));
        assertEquals("A+", res.grade());
    }
    @Test void createMarks_obtainedAboveMax_throws() {
        assertThrows(IllegalArgumentException.class, () ->
                service.createMarks(new MarksDtos.MarksRequest(1L, 1L, "Java", 120, 100)));
    }
    @Test void getMarksById_notFound_throws() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getMarksById(99L));
    }
}
