import { Component } from '@angular/core';
import { TemplateFormComponent } from './template-form/template-form.component';
import { ReactiveFormComponent } from './reactive-form/reactive-form.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TemplateFormComponent, ReactiveFormComponent],
  template: `
    <main>
      <h1>Day 32 — Angular Forms</h1>
      <p>Same registration form built both ways. Both submit to the Spring Boot
         REST API and only report success when the backend confirms.</p>
      <app-template-form></app-template-form>
      <app-reactive-form></app-reactive-form>
    </main>
  `,
})
export class AppComponent {}
