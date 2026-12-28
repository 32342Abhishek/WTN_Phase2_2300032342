import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: true,
  template: `
    <section class="card">
      <h2>Home</h2>
      <p>{{ welcomeMessage }}</p>
      <p>This app was scaffolded the way <code>ng new student-angular-app</code> creates it,
         then split into Header, Footer, Home and Student standalone components.</p>
      <ul>
        <li><code>src/</code> - application source code</li>
        <li><code>src/app/</code> - components, services and routes</li>
        <li><code>src/assets/</code> - static files copied as-is (not needed in this lab)</li>
        <li><code>angular.json</code> - workspace and build configuration</li>
        <li><code>package.json</code> - dependencies and npm scripts</li>
        <li><code>src/main.ts</code> - entry point that bootstraps the root component</li>
      </ul>
    </section>
  `,
})
export class HomeComponent {
  welcomeMessage = 'Welcome to the Student Management System.';
}
