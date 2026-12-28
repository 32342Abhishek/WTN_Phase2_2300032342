import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Student } from '../models/student.model';
import { StudentResult, StudentService } from '../services/student.service';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatDialogModule,
  ],
  template: `
    <section>
      <h2>Student Management Dashboard</h2>

      @if (loading) {
        <p>Loading students...</p>
      }
      @if (source === 'fallback') {
        <p class="fallback-banner">
          Backend unreachable — showing IN-MEMORY FALLBACK data for demo only.
          Changes here are NOT saved to MySQL. Start the Spring Boot API and reload.
        </p>
      } @else if (source === 'api') {
        <p class="success">Connected to the backend API — changes are saved through REST.</p>
      }
      @if (message) { <p>{{ message }}</p> }

      <div class="toolbar-row">
        <mat-form-field appearance="outline">
          <mat-label>Filter students</mat-label>
          <input matInput (keyup)="applyFilter($event)" placeholder="Name, department, email...">
        </mat-form-field>
        <button mat-raised-button color="primary" (click)="openAddDialog()">Add Student</button>
      </div>

      <table mat-table [dataSource]="dataSource" matSort class="mat-elevation-z2">
        <ng-container matColumnDef="studentId">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th>
          <td mat-cell *matCellDef="let student">{{ student.studentId }}</td>
        </ng-container>
        <ng-container matColumnDef="studentName">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
          <td mat-cell *matCellDef="let student">{{ student.studentName }}</td>
        </ng-container>
        <ng-container matColumnDef="department">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th>
          <td mat-cell *matCellDef="let student">{{ student.department }}</td>
        </ng-container>
        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
          <td mat-cell *matCellDef="let student">{{ student.email }}</td>
        </ng-container>
        <ng-container matColumnDef="marks">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Marks</th>
          <td mat-cell *matCellDef="let student">{{ student.marks }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let student">
            <button mat-button color="primary" (click)="openEditDialog(student)">Edit</button>
            <button mat-button color="warn" (click)="confirmDelete(student)">Delete</button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        <tr class="mat-row" *matNoDataRow>
          <td class="mat-cell" [attr.colspan]="displayedColumns.length">
            No students match the current filter.
          </td>
        </tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="5"
                     showFirstLastButtons aria-label="Select page of students">
      </mat-paginator>
    </section>
  `,
  styles: [`
    table { width: 100%; }
    .toolbar-row { display: flex; gap: 16px; align-items: flex-start; }
    .toolbar-row mat-form-field { flex: 1; }
    .fallback-banner {
      background: #fdf3e3; border: 1px solid #e0a800; border-radius: 8px; padding: 12px;
    }
  `],
})
export class DashboardComponent implements OnInit, AfterViewInit {
  displayedColumns = ['studentId', 'studentName', 'department', 'email', 'marks', 'actions'];
  dataSource = new MatTableDataSource<Student>([]);
  loading = false;
  source: 'api' | 'fallback' | null = null;
  message = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private studentService: StudentService,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  load(): void {
    this.loading = true;
    this.studentService.getStudents().subscribe((result) => {
      this.applyResult(result, '');
      this.loading = false;
    });
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  openAddDialog(): void {
    const ref = this.dialog.open(StudentDialogComponent, { data: null });
    ref.afterClosed().subscribe((value: Omit<Student, 'studentId'> | undefined) => {
      if (!value) return;
      this.studentService.addStudent(value).subscribe((result) =>
        this.afterMutation(result, `Added ${value.studentName}.`));
    });
  }

  openEditDialog(student: Student): void {
    const ref = this.dialog.open(StudentDialogComponent, { data: student });
    ref.afterClosed().subscribe((value: Omit<Student, 'studentId'> | undefined) => {
      if (!value) return;
      this.studentService.updateStudent({ ...value, studentId: student.studentId })
        .subscribe((result) => this.afterMutation(result, `Updated ${value.studentName}.`));
    });
  }

  confirmDelete(student: Student): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { studentId: student.studentId, studentName: student.studentName },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.studentService.deleteStudent(student.studentId).subscribe((result) =>
        this.afterMutation(result, `Deleted ${student.studentName}.`));
    });
  }

  /** API mutations return no list, so reload; fallback returns the local list. */
  private afterMutation(result: StudentResult, message: string): void {
    if (result.source === 'api') {
      this.message = message;
      this.load();
    } else {
      this.applyResult(result, `${message} (fallback only — not saved to the database)`);
    }
  }

  private applyResult(result: StudentResult, message: string): void {
    this.source = result.source;
    this.message = message;
    this.dataSource.data = result.students;
    // Paginator/sort are attached in ngAfterViewInit; re-attach after data loads.
    if (this.paginator) this.dataSource.paginator = this.paginator;
    if (this.sort) this.dataSource.sort = this.sort;
  }
}
