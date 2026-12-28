import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SAMPLE_STUDENTS, Student } from '../models/student.model';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="card">
      <h2>Student List with Department Filtering</h2>
      <label>
        Filter by department
        <select [(ngModel)]="selectedDepartment" name="department">
          <option value="ALL">All departments</option>
          @for (dept of departments; track dept) {
            <option [value]="dept">{{ dept }}</option>
          }
        </select>
      </label>
      <label>
        <input type="checkbox" [(ngModel)]="showDetails" name="showDetails" style="width:auto">
        Show fee / joined-date details (pipes demo)
      </label>

      <!-- New built-in control flow: @if / @for / @switch -->
      @if (filteredStudents.length === 0) {
        <p>No students in {{ selectedDepartment }}.</p>
      } @else {
        <table>
          <thead>
            <tr><th>Name</th><th>Dept</th><th>Marks</th><th>Band</th>
              @if (showDetails) { <th>Fee</th><th>Joined</th><th>Score %</th> }</tr>
          </thead>
          <tbody>
            @for (student of filteredStudents; track student.studentId) {
              <tr [ngClass]="{ topper: student.marks >= 90, average: student.marks < 70 }"
                  [ngStyle]="{ 'font-weight': student.marks >= 90 ? 'bold' : 'normal' }">
                <td>{{ student.studentName | uppercase }}</td>
                <td>{{ student.department | lowercase }}</td>
                <td>{{ student.marks }}</td>
                <td>
                  @switch (bandFor(student.marks)) {
                    @case ('Distinction') { Distinction }
                    @case ('First class') { First class }
                    @default { Pass }
                  }
                </td>
                @if (showDetails) {
                  <td>{{ fee | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td>{{ joinedDate | date:'dd-MMM-yyyy' }}</td>
                  <td>{{ student.marks / 100 | percent:'1.0-0' }} ({{ student.marks | number:'2.1-1' }})</td>
                }
              </tr>
            }
          </tbody>
        </table>
      }
    </section>

    <section class="card">
      <h2>Same list, traditional structural directives</h2>
      <p><code>*ngIf</code>, <code>*ngFor</code> and <code>[ngSwitch]</code> do the same job as
         <code>&#64;if</code>/<code>&#64;for</code>/<code>&#64;switch</code>; the new syntax is
         preferred in Angular 17+ because it needs no directive import and tracks items explicitly.</p>
      <p *ngIf="filteredStudents.length > 0">Showing {{ filteredStudents.length }} student(s).</p>
      <ul>
        <li *ngFor="let student of filteredStudents">
          {{ student.studentName }} —
          <span [ngSwitch]="bandFor(student.marks)">
            <span *ngSwitchCase="'Distinction'">Distinction</span>
            <span *ngSwitchCase="'First class'">First class</span>
            <span *ngSwitchDefault>Pass</span>
          </span>
        </li>
      </ul>
    </section>
  `,
  styles: [`
    .topper { background: #e6f4ea; }
    .average { background: #fdf3e3; }
  `],
})
export class StudentListComponent {
  students: Student[] = SAMPLE_STUDENTS;
  departments: string[] = [...new Set(SAMPLE_STUDENTS.map((s) => s.department))];
  selectedDepartment = 'ALL';
  showDetails = true;
  fee = 45000;
  joinedDate = new Date(2026, 0, 15);

  get filteredStudents(): Student[] {
    return this.selectedDepartment === 'ALL'
      ? this.students
      : this.students.filter((s) => s.department === this.selectedDepartment);
  }

  bandFor(marks: number): string {
    if (marks >= 85) return 'Distinction';
    if (marks >= 70) return 'First class';
    return 'Pass';
  }
}
