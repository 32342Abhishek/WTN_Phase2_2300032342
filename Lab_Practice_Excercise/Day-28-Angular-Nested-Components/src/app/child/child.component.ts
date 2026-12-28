import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Student } from '../models/student.model';

/** ChildComponent: shows the student the parent passed in, and can send it back. */
@Component({
  selector: 'app-child',
  standalone: true,
  template: `
    <section class="card">
      <h2>Child Component (detail panel)</h2>
      @if (student) {
        <p>Parent passed me: <strong>{{ student.studentName }}</strong>
           ({{ student.department }}, {{ student.marks }} marks)</p>
        <button type="button" (click)="sendToParent()">Send selected student to parent</button>
      } @else {
        <p>No student selected yet — click Select on a card above.</p>
      }
    </section>
  `,
})
export class ChildComponent {
  @Input() student: Student | null = null;
  @Output() studentSelected = new EventEmitter<Student>();

  sendToParent(): void {
    if (this.student) {
      this.studentSelected.emit(this.student);
    }
  }
}
