import {
  AfterContentChecked, AfterContentInit, AfterViewChecked, AfterViewInit,
  Component, DoCheck, Input, OnChanges, OnDestroy, OnInit, SimpleChanges,
} from '@angular/core';
import { SAMPLE_STUDENTS, Student } from '../models/student.model';

/**
 * Implements every lifecycle hook. Watch the browser console: the checked
 * hooks (ngDoCheck / ngAfterContentChecked / ngAfterViewChecked) run on every
 * change-detection cycle, so they only console.log - writing to view-bound
 * state inside them would throw ExpressionChangedAfterItHasBeenCheckedError.
 */
@Component({
  selector: 'app-lifecycle-demo',
  standalone: true,
  template: `
    <section class="card">
      <h2>Lifecycle Demo — input value: {{ counter }}</h2>
      <p>Projected content from the parent:</p>
      <ng-content></ng-content>
      <p>Timer ticks since ngOnInit: {{ ticks }} (interval cleared in ngOnDestroy)</p>

      <h3>Student records loaded in ngOnInit</h3>
      <ul>
        @for (student of students; track student.studentId) {
          <li>{{ student.studentName }} — {{ student.department }}, {{ student.marks }} marks</li>
        }
      </ul>

      <h3>Visible hook log (full log is in the console)</h3>
      <ol>
        @for (entry of visibleLog; track $index) {
          <li>{{ entry }}</li>
        }
      </ol>
    </section>
  `,
})
export class LifecycleDemoComponent implements
  OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked,
  AfterViewInit, AfterViewChecked, OnDestroy {

  @Input() counter = 0;
  students: Student[] = [];
  ticks = 0;
  visibleLog: string[] = [];
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    console.log('[lifecycle] constructor - dependencies injected, inputs not set yet');
  }

  ngOnChanges(changes: SimpleChanges): void {
    const change = changes['counter'];
    if (change) {
      const msg = `ngOnChanges - counter ${change.previousValue} -> ${change.currentValue}` +
        (change.firstChange ? ' (first change)' : '');
      console.log('[lifecycle]', msg);
      this.visibleLog.push(msg);
    }
  }

  ngOnInit(): void {
    console.log('[lifecycle] ngOnInit - loading student records');
    this.visibleLog.push('ngOnInit - student records loaded, timer started');
    this.students = SAMPLE_STUDENTS;
    this.timerId = setInterval(() => {
      this.ticks++;
      console.log('[lifecycle] timer tick', this.ticks);
    }, 2000);
  }

  ngDoCheck(): void {
    console.log('[lifecycle] ngDoCheck - change detection running');
  }

  ngAfterContentInit(): void {
    console.log('[lifecycle] ngAfterContentInit - projected <ng-content> ready');
    queueMicrotask(() => this.visibleLog.push('ngAfterContentInit - projected content ready'));
  }

  ngAfterContentChecked(): void {
    console.log('[lifecycle] ngAfterContentChecked');
  }

  ngAfterViewInit(): void {
    console.log('[lifecycle] ngAfterViewInit - own view and child views ready');
    queueMicrotask(() => this.visibleLog.push('ngAfterViewInit - view ready'));
  }

  ngAfterViewChecked(): void {
    console.log('[lifecycle] ngAfterViewChecked');
  }

  ngOnDestroy(): void {
    console.log('[lifecycle] ngOnDestroy - clearing timer, releasing resources');
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.students = [];
  }
}
