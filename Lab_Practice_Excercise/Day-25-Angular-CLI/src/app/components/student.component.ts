import { Component } from '@angular/core';
import { SAMPLE_STUDENTS, Student } from '../models/student.model';

@Component({
  selector: 'app-student',
  standalone: true,
  template: `
    <section class="card">
      <h2>Students</h2>
      <table>
        <thead>
          <tr><th>ID</th><th>Name</th><th>Department</th><th>Email</th><th>Marks</th></tr>
        </thead>
        <tbody>
          @for (student of students; track student.studentId) {
            <tr>
              <td>{{ student.studentId }}</td>
              <td>{{ student.studentName }}</td>
              <td>{{ student.department }}</td>
              <td>{{ student.email }}</td>
              <td>{{ student.marks }}</td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
export class StudentComponent {
  students: Student[] = SAMPLE_STUDENTS;
}
