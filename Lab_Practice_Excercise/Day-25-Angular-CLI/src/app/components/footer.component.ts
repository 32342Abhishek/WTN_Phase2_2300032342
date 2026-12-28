import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer>
      <p>Day 25 &middot; Angular Overview and Angular CLI &middot; Built with Angular 18 standalone components</p>
    </footer>
  `,
  styles: [`
    footer { text-align: center; color: #5a6480; padding: 20px 16px; border-top: 1px solid #d9e0ef; }
  `],
})
export class FooterComponent {}
