package com.wtn.day07.marks.model;

import jakarta.persistence.*;

@Entity
@Table(name = "markss")
public class Marks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long marksId;

    @Column(nullable = false)
    private Long studentId;

    @Column(nullable = true)
    private Long courseId;

    @Column(nullable = false)
    private Double score;

    @Column(nullable = true)
    private String grade;

    public Marks() {
    }

    public Marks(Long studentId, Long courseId, Double score, String grade) {
        this.studentId = studentId;
        this.courseId = courseId;
        this.score = score;
        this.grade = grade;
    }

    public Long getMarksId() { return marksId; }
    public void setMarksId(Long marksId) { this.marksId = marksId; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public Double getScore() { return score; }
    public void setScore(Double score) { this.score = score; }
    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
}
