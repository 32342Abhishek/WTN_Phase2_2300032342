package com.wtn.capstone.marks.model;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity
@Table(name = "marks")
public class Marks {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long marksId;
    @NotNull @Column(nullable = false) private Long studentId;
    private Long courseId;
    @NotBlank @Column(nullable = false, length = 100) private String subject;
    @Min(0) private double marksObtained;
    @Min(1) private double maxMarks;
    @Column(length = 20) private String grade;
    public Marks() {}
    public Marks(Long studentId, Long courseId, String subject, double marksObtained, double maxMarks) {
        this.studentId = studentId; this.courseId = courseId; this.subject = subject;
        this.marksObtained = marksObtained; this.maxMarks = maxMarks;
        this.grade = calculateGrade(marksObtained, maxMarks);
    }
    public static String calculateGrade(double obtained, double max) {
        if (max <= 0) return "-";
        double pct = obtained * 100.0 / max;
        if (pct >= 90) return "A+";
        if (pct >= 80) return "A";
        if (pct >= 70) return "B";
        if (pct >= 60) return "C";
        if (pct >= 50) return "D";
        if (pct >= 40) return "E";
        return "F";
    }
    public Long getMarksId() { return marksId; }
    public void setMarksId(Long marksId) { this.marksId = marksId; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public double getMarksObtained() { return marksObtained; }
    public void setMarksObtained(double marksObtained) {
        this.marksObtained = marksObtained;
        this.grade = calculateGrade(marksObtained, this.maxMarks);
    }
    public double getMaxMarks() { return maxMarks; }
    public void setMaxMarks(double maxMarks) {
        this.maxMarks = maxMarks;
        this.grade = calculateGrade(this.marksObtained, maxMarks);
    }
    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
}
