import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header>
      <h1>Student Management System</h1>
      <p>Wipro TalentNext &middot; Angular track</p>
    </header>
  `,
  styles: [`
    header { background: #3f51b5; color: #fff; padding: 20px 16px; text-align: center; }
    h1 { margin: 0 0 4px; font-size: 26px; }
    p { margin: 0; opacity: 0.85; }
  `],
})
export class HeaderComponent {}
