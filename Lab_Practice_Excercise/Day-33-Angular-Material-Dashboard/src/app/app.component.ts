import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { DashboardComponent } from './dashboard/dashboard.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MatToolbarModule, MatSidenavModule, MatListModule, MatButtonModule, DashboardComponent],
  template: `
    <mat-toolbar color="primary">
      <button mat-button (click)="sidenav.toggle()">Menu</button>
      <span>Student Management System</span>
    </mat-toolbar>
    <mat-sidenav-container class="shell">
      <mat-sidenav #sidenav mode="side" opened>
        <mat-nav-list>
          <a mat-list-item href="#" (click)="$event.preventDefault()">Dashboard</a>
          <a mat-list-item href="#" (click)="$event.preventDefault()">Students</a>
          <a mat-list-item href="#" (click)="$event.preventDefault()">Courses</a>
          <a mat-list-item href="#" (click)="$event.preventDefault()">Marks</a>
        </mat-nav-list>
        <p class="side-note">Day 33 — Angular Material evaluation. Dashboard is the working page.</p>
      </mat-sidenav>
      <mat-sidenav-content>
        <main>
          <app-dashboard></app-dashboard>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell { min-height: calc(100vh - 64px); }
    mat-sidenav { width: 220px; padding: 12px; }
    .side-note { color: #5a6480; font-size: 13px; padding: 0 8px; }
  `],
})
export class AppComponent {}
