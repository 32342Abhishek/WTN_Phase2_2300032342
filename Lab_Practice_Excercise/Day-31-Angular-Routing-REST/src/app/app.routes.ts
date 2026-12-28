import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { StudentListComponent } from './pages/student-list.component';
import { StudentDetailsComponent } from './pages/student-details.component';
import { AddStudentComponent } from './pages/add-student.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'students', component: StudentListComponent },
  { path: 'students/:id', component: StudentDetailsComponent },
  { path: 'add-student', component: AddStudentComponent },
  { path: '**', redirectTo: 'home' },
];
