import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header>
      <h1>Day 31 — Routing and REST API Integration</h1>
      <nav>
        <a routerLink="/home" routerLinkActive="active">Home</a>
        <a routerLink="/students" routerLinkActive="active">Students</a>
        <a routerLink="/add-student" routerLinkActive="active">Add Student</a>
      </nav>
    </header>
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    header { background:#3f51b5; color:#fff; padding:16px; }
    h1 { margin:0 0 10px; font-size:22px; }
    nav a { color:#dbe1ff; margin-right:16px; text-decoration:none; }
    nav a.active { color:#fff; font-weight:bold; text-decoration:underline; }
  `],
})
export class AppComponent {}
