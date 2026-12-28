package com.wtn.capstone.course.model;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity
@Table(name = "courses", uniqueConstraints = @UniqueConstraint(columnNames = "course_code"))
public class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long courseId;
    @NotBlank @Column(name = "course_code", nullable = false, length = 20)
    private String courseCode;
    @NotBlank @Column(nullable = false, length = 120)
    private String courseName;
    @NotBlank @Column(nullable = false, length = 60)
    private String department;
    @Min(1) @Max(10) private int credits;
    @Min(1) private int durationWeeks;
    @Column(length = 500) private String description;
    public Course() {}
    public Course(String courseCode, String courseName, String department, int credits,
                  int durationWeeks, String description) {
        this.courseCode = courseCode; this.courseName = courseName; this.department = department;
        this.credits = credits; this.durationWeeks = durationWeeks; this.description = description;
    }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public String getCourseCode() { return courseCode; }
    public void setCourseCode(String courseCode) { this.courseCode = courseCode; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public int getCredits() { return credits; }
    public void setCredits(int credits) { this.credits = credits; }
    public int getDurationWeeks() { return durationWeeks; }
    public void setDurationWeeks(int durationWeeks) { this.durationWeeks = durationWeeks; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
