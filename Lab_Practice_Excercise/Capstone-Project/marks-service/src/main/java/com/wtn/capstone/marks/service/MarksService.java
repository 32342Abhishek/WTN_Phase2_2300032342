package com.wtn.capstone.marks.service;
import com.wtn.capstone.marks.dto.MarksDtos;
import com.wtn.capstone.marks.exception.ResourceNotFoundException;
import com.wtn.capstone.marks.model.Marks;
import com.wtn.capstone.marks.repository.MarksRepository;
import com.wtn.capstone.marks.repository.StudentEventLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service
public class MarksService {
    private final MarksRepository repository;
    private final StudentEventLogRepository eventLogs;
    public MarksService(MarksRepository repository, StudentEventLogRepository eventLogs) {
        this.repository = repository; this.eventLogs = eventLogs;
    }
    public List<MarksDtos.MarksResponse> getAllMarks() {
        return repository.findAll().stream().map(MarksDtos.MarksResponse::from).toList();
    }
    public MarksDtos.MarksResponse getMarksById(Long id) {
        return MarksDtos.MarksResponse.from(findOrThrow(id));
    }
    public List<MarksDtos.MarksResponse> getMarksByStudent(Long studentId) {
        return repository.findByStudentId(studentId).stream().map(MarksDtos.MarksResponse::from).toList();
    }
    @Transactional
    public MarksDtos.MarksResponse createMarks(MarksDtos.MarksRequest request) {
        validateMarks(request);
        Marks saved = repository.save(new Marks(request.studentId(), request.courseId(),
                request.subject(), request.marksObtained(), request.maxMarks()));
        return MarksDtos.MarksResponse.from(saved);
    }
    @Transactional
    public MarksDtos.MarksResponse updateMarks(Long id, MarksDtos.MarksRequest request) {
        validateMarks(request);
        Marks marks = findOrThrow(id);
        marks.setStudentId(request.studentId());
        marks.setCourseId(request.courseId());
        marks.setSubject(request.subject());
        marks.setMaxMarks(request.maxMarks());
        marks.setMarksObtained(request.marksObtained());
        return MarksDtos.MarksResponse.from(repository.save(marks));
    }
    @Transactional
    public void deleteMarks(Long id) { repository.delete(findOrThrow(id)); }
    public List<MarksDtos.NotificationResponse> getNotifications() {
        return eventLogs.findAllByOrderByReceivedAtDesc().stream()
                .map(MarksDtos.NotificationResponse::from).toList();
    }
    private void validateMarks(MarksDtos.MarksRequest request) {
        if (request.marksObtained() > request.maxMarks()) {
            throw new IllegalArgumentException("Marks obtained cannot exceed max marks");
        }
    }
    private Marks findOrThrow(Long id) {
        return repository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Marks not found with id: " + id));
    }
}
