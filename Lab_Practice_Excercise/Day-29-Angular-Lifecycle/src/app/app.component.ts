import { Component } from '@angular/core';
import { LifecycleDemoComponent } from './lifecycle-demo/lifecycle-demo.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LifecycleDemoComponent],
  template: `
    <main>
      <h1>Day 29 — Angular Lifecycle Methods</h1>
      <p>Open the browser console (F12) before clicking — every hook logs there.</p>
      <p>
        <button type="button" (click)="counter = counter + 1">Change @Input (counter = {{ counter }})</button>
        <button type="button" class="secondary" (click)="showDemo = !showDemo">
          {{ showDemo ? 'Destroy component (ngOnDestroy)' : 'Create component again' }}
        </button>
      </p>
      @if (showDemo) {
        <app-lifecycle-demo [counter]="counter">
          <em>Hello from the parent — I am projected content.</em>
        </app-lifecycle-demo>
      } @else {
        <p class="card">Component destroyed. Check the console for ngOnDestroy; the timer has stopped.</p>
      }
    </main>
  `,
  styles: [`button { margin-right: 8px; }`],
})
export class AppComponent {
  counter = 0;
  showDemo = true;
}
