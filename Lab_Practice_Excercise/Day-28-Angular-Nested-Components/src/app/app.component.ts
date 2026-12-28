import { Component } from '@angular/core';
import { ParentComponent } from './parent/parent.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ParentComponent],
  template: `
    <main>
      <h1>Day 28 — Nested Components and Component Communication</h1>
      <app-parent></app-parent>
    </main>
  `,
})
export class AppComponent {}
