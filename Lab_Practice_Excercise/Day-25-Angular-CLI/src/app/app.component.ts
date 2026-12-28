import { Component } from '@angular/core';
import { HeaderComponent } from './components/header.component';
import { FooterComponent } from './components/footer.component';
import { HomeComponent } from './components/home.component';
import { StudentComponent } from './components/student.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, HomeComponent, StudentComponent, FooterComponent],
  template: `
    <app-header></app-header>
    <main>
      <app-home></app-home>
      <app-student></app-student>
    </main>
    <app-footer></app-footer>
  `,
})
export class AppComponent {}
