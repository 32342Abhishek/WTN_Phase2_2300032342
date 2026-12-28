package com.wtn.day13.marks.service;

import com.wtn.day13.marks.model.Marks;
import com.wtn.day13.marks.repository.MarksRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
@Transactional
public class MarksService {

    private final MarksRepository marksRepository;

    public MarksService(MarksRepository marksRepository) {
        this.marksRepository = marksRepository;
    }

    public Marks createMarks(Marks marks) {
        marks.setGrade(gradeFor(marks.getScore()));
        return marksRepository.save(marks);
    }

    @Transactional(readOnly = true)
    public List<Marks> getAllMarks() {
        return marksRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Marks getMarksById(Long id) {
        return marksRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Marks not found with id: " + id));
    }

    public Marks updateMarks(Long id, Marks updated) {
        Marks existing = getMarksById(id);
        existing.setStudentId(updated.getStudentId());
        existing.setCourseId(updated.getCourseId());
        existing.setScore(updated.getScore());
        existing.setGrade(gradeFor(updated.getScore()));
        return marksRepository.save(existing);
    }

    public void deleteMarks(Long id) {
        if (!marksRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Marks not found with id: " + id);
        }
        marksRepository.deleteById(id);
    }

    public static String gradeFor(Double score) {
        if (score == null) return "PENDING";
        if (score >= 90) return "A";
        if (score >= 75) return "B";
        if (score >= 60) return "C";
        if (score >= 40) return "D";
        return "F";
    }

    @Transactional(readOnly = true)
    public List<Marks> getMarksByStudentId(Long studentId) {
        return marksRepository.findByStudentId(studentId);
    }
}
