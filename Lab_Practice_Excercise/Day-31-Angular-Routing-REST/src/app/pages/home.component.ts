import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="card">
      <h2>Home</h2>
      <p>Routing + REST demo. Student data comes from the Spring Boot API via HttpClient.</p>
      <p><a routerLink="/students">View students</a> &middot; <a routerLink="/add-student">Add a student</a></p>
      <p>If the backend is not running, the Students page shows an honest error
         with a Retry button — it never invents records.</p>
    </section>
  `,
})
export class HomeComponent {}
