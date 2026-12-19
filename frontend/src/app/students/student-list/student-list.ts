import { NgOptimizedImage } from '@angular/common';
import { Component, computed, DestroyRef, ElementRef, inject, linkedSignal, OnInit, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, tap } from 'rxjs';
import { AuthService } from '../../auth/auth.service';
import { LogoutButtonComponent } from '../../auth/logout-button/logout-button';
import { StudentFormComponent } from '../student-form/student-form';
import { Student, StudentFilters, StudentService } from '../student.service';
import { studentErrorMessage } from '../student-api-error';
import {
  selectStudents, SortDirection, StudentField, StudentSearchField, studentFieldOptions, studentSearchTerms
} from './student-list-view';

@Component({
  selector: 'app-students',
  imports: [NgOptimizedImage, RouterLink, ReactiveFormsModule, StudentFormComponent, LogoutButtonComponent],

  templateUrl: './student-list.html',

  styleUrls: ['./student-list.css', './student-list-tools.css']
})
export class StudentsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly studentService = inject(StudentService);

  private readonly addButton = viewChild<ElementRef<HTMLButtonElement>>('addButton');
  private readonly listTitle = viewChild<ElementRef<HTMLHeadingElement>>('listTitle');
  private appliedFilters: StudentFilters = {};

  readonly canManageStudents = inject(AuthService).isAdmin;
  readonly panel = signal<'add' | 'filters' | null>(null);
  readonly saving = signal(false);
  readonly saveError = signal('');
  readonly notice = signal('');
  readonly deleting = signal(false);
  readonly deleteError = signal('');
  readonly filters = new FormGroup({
    fullName: new FormControl('', { nonNullable: true }),
    group: new FormControl('', { nonNullable: true }),
    isuId: new FormControl('', { nonNullable: true }),
    dormitoryNumber: new FormControl<number | null>(null),
    livesInDormitory: new FormControl<boolean | null>(null),
    isForeign: new FormControl<boolean | null>(null)
  });

  readonly students = signal<Student[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly tableBusy = computed(() => this.loading() || this.saving() || this.deleting());


  readonly fieldOptions = studentFieldOptions;
  readonly pageSizes = [5, 10, 20];

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly searchFieldControl = new FormControl<StudentSearchField>('', { nonNullable: true });
  readonly sortFieldControl = new FormControl<StudentField>('fullName', { nonNullable: true });
  readonly sortDirectionControl = new FormControl<SortDirection>('asc', { nonNullable: true });
  readonly pageSizeControl = new FormControl(10, { nonNullable: true });

  readonly search = toSignal(studentSearchTerms(this.searchControl.valueChanges).pipe(
    tap(() => this.page.set(1))
  ), { initialValue: '' });

  private readonly searchField = toSignal(this.searchFieldControl.valueChanges.pipe(
    tap(() => this.page.set(1))
  ), { initialValue: this.searchFieldControl.value });

  readonly searchPlaceholder = computed(() => {
    switch (this.searchField()) {
      case 'livesInDormitory':
      case 'isForeign':
        return 'Да или нет';
      case 'settlementStart':
      case 'settlementEnd':
        return 'ДД.ММ.ГГГГ';
      case '':
        return 'ФИО, группа, ИСУ или заметка';
      default:
        return 'Введите значение';
    }
  });

  private readonly sortField = toSignal(this.sortFieldControl.valueChanges.pipe(
    tap(() => this.page.set(1))
  ), { initialValue: this.sortFieldControl.value });

  private readonly sortDirection = toSignal(this.sortDirectionControl.valueChanges.pipe(
    tap(() => this.page.set(1))
  ), { initialValue: this.sortDirectionControl.value });

  private readonly pageSize = toSignal(this.pageSizeControl.valueChanges.pipe(
    tap(() => this.page.set(1))
  ), { initialValue: this.pageSizeControl.value });

  readonly visibleStudents = computed(() => selectStudents(
    this.students(), this.search(), this.searchField(), this.sortField(), this.sortDirection()
  ));

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.visibleStudents().length / this.pageSize())));
  readonly page = linkedSignal<number, number>({
    source: this.pageCount,
    computation: (count, previous) => Math.min(previous?.value ?? 1, count)
  });
  readonly pageStart = computed(() => (this.page() - 1) * this.pageSize());
  readonly displayedStudents = computed(() => {
    const start = this.pageStart();
    return this.visibleStudents().slice(start, start + this.pageSize());
  });

  constructor() {
    const { livesInDormitory, dormitoryNumber } = this.filters.controls;

    livesInDormitory.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(lives => {
        if (lives === false) {
          dormitoryNumber.reset(null, { emitEvent: false });
          dormitoryNumber.disable({ emitEvent: false });
        } else {
          dormitoryNumber.enable({ emitEvent: false });
        }
      });
  }

  ngOnInit(): void {
    this.loadStudents();
  }

  openAddForm(): void {
    this.saveError.set('');
    this.notice.set('');
    this.panel.set('add');
  }

  closeAddForm(): void {
    this.panel.set(null);
    this.addButton()?.nativeElement.focus();
  }

  createStudent(student: Student): void {
    if (!this.canManageStudents() || this.tableBusy()) {
      return;
    }

    this.saving.set(true);
    this.saveError.set('');

    this.studentService.createStudent(student)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false))
      )
      .subscribe({
        next: () => {
          this.panel.set(null);
          this.notice.set('Студент добавлен.');
          this.listTitle()?.nativeElement.focus();
          this.loadStudents();
        },
        error: (error: HttpErrorResponse) => {
          this.saveError.set(studentErrorMessage(
            error, 'Не удалось добавить студента.', 'Добавлять студентов может только администратор.'
          ));
        }
      });
  }

  deleteStudent(student: Student): void {
    if (!this.canManageStudents() || this.tableBusy()) {
      return;
    }

    if (!window.confirm(`Удалить студента ${student.fullName} (ИСУ ${student.isuId})?`)) {
      return;
    }

    this.notice.set('');
    this.deleteError.set('');
    this.deleting.set(true);

    this.studentService.deleteStudent(student.isuId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.deleting.set(false))
      )
      .subscribe({
        next: () => {
          this.notice.set('Студент удалён.');
          this.listTitle()?.nativeElement.focus();
          this.loadStudents();
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 404) {
            this.loadStudents();
          }
          this.deleteError.set(studentErrorMessage(
            error, 'Не удалось удалить студента.', 'Удалять студентов может только администратор.', 'Студент уже удалён.'
          ));
        }
      });
  }

  applyFilters(): void {
    if (this.tableBusy() || this.filters.invalid) {
      return;
    }

    this.appliedFilters = this.filters.value;
    this.page.set(1);
    this.loadStudents();
  }

  resetFilters(): void {
    if (this.tableBusy()) {
      return;
    }

    this.filters.reset();
    this.appliedFilters = {};
    this.page.set(1);
    this.loadStudents();
  }

  private loadStudents(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.studentService.getStudents(this.appliedFilters)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: students => {
          this.students.set(students);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(studentErrorMessage(error, 'Не удалось загрузить студентов.'));
        }
      });
  }
}
