import { Component } from '@angular/core';
import { StudentComponent } from './student/student.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StudentComponent],
  template: `
    <main>
      <h1>Day 30 — Services and Dependency Injection</h1>
      <app-student></app-student>
    </main>
  `,
})
export class AppComponent {}
