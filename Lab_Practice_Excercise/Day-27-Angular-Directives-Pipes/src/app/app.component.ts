import { Component } from '@angular/core';
import { StudentListComponent } from './student-list/student-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StudentListComponent],
  template: `
    <main>
      <h1>Day 27 — Directives and Pipes</h1>
      <app-student-list></app-student-list>
    </main>
  `,
})
export class AppComponent {}
