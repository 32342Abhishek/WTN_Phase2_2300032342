import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Student } from '../models/student.model';
import { StudentService } from '../services/student.service';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="card">
      <h2>Students (data from StudentService)</h2>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Dept</th><th>Email</th><th>Marks</th><th>Actions</th></tr></thead>
        <tbody>
          @for (student of students; track student.studentId) {
            <tr>
              <td>{{ student.studentId }}</td><td>{{ student.studentName }}</td>
              <td>{{ student.department }}</td><td>{{ student.email }}</td><td>{{ student.marks }}</td>
              <td>
                <button type="button" class="secondary" (click)="edit(student.studentId)">Edit</button>
                <button type="button" class="secondary" (click)="remove(student.studentId)">Delete</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
      @if (students.length === 0) { <p>No students left. Add one below.</p> }
    </section>

    <section class="card">
      <h2>{{ editingId === null ? 'Add Student' : 'Update Student #' + editingId }}</h2>
      <form (ngSubmit)="save()">
        <label>Name <input [(ngModel)]="form.studentName" name="studentName" required></label>
        <label>Department <input [(ngModel)]="form.department" name="department" required></label>
        <label>Email <input type="email" [(ngModel)]="form.email" name="email" required></label>
        <label>Marks <input type="number" min="0" max="100" [(ngModel)]="form.marks" name="marks" required></label>
        <button type="submit">{{ editingId === null ? 'Add via service' : 'Update via service' }}</button>
        @if (editingId !== null) {
          <button type="button" class="secondary" (click)="cancelEdit()">Cancel</button>
        }
      </form>
      @if (message) { <p class="success">{{ message }}</p> }
    </section>
  `,
  styles: [`td button { margin-right: 6px; } form button { margin-right: 8px; }`],
})
export class StudentComponent implements OnInit {
  students: Student[] = [];
  form: Omit<Student, 'studentId'> = { studentName: '', department: 'CSE', email: '', marks: 0 };
  editingId: number | null = null;
  message = '';

  // Dependency injection: Angular supplies the shared StudentService instance.
  constructor(private studentService: StudentService) {}

  ngOnInit(): void {
    this.refresh();
  }

  private refresh(): void {
    this.students = this.studentService.getStudents();
  }

  edit(id: number): void {
    const student = this.studentService.getStudentById(id);
    if (student) {
      this.editingId = id;
      this.form = {
        studentName: student.studentName, department: student.department,
        email: student.email, marks: student.marks,
      };
    }
  }

  save(): void {
    if (this.editingId === null) {
      const created = this.studentService.addStudent(this.form);
      this.message = `Added ${created.studentName} with ID ${created.studentId}.`;
    } else {
      const ok = this.studentService.updateStudent({ ...this.form, studentId: this.editingId });
      this.message = ok ? `Updated student #${this.editingId}.` : 'Update failed: student not found.';
      this.editingId = null;
    }
    this.form = { studentName: '', department: 'CSE', email: '', marks: 0 };
    this.refresh();
  }

  remove(id: number): void {
    this.message = this.studentService.deleteStudent(id)
      ? `Deleted student #${id}.` : 'Delete failed: student not found.';
    if (this.editingId === id) this.cancelEdit();
    this.refresh();
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = { studentName: '', department: 'CSE', email: '', marks: 0 };
  }
}
