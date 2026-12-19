import {
  afterNextRender, Component, computed, DestroyRef, ElementRef, inject, Injector, OnInit, signal, viewChild
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { DatePipe, NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, distinctUntilChanged, EMPTY, finalize, map, switchMap } from 'rxjs';
import { AuthService } from '../../auth/auth.service';
import { LogoutButtonComponent } from '../../auth/logout-button/logout-button';
import { StudentFormComponent } from '../student-form/student-form';
import { Student, StudentService } from '../student.service';
import { studentErrorMessage } from '../student-api-error';

@Component({
  selector: 'app-student-detail',
  imports: [DatePipe, NgOptimizedImage, RouterLink, StudentFormComponent, LogoutButtonComponent],

  templateUrl: './student-detail.html',

  styleUrl: './student-detail.css'
})
export class StudentDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly studentService = inject(StudentService);
  private readonly cardTitle = viewChild<ElementRef<HTMLHeadingElement>>('cardTitle');

  readonly canEdit = inject(AuthService).isAdmin;
  private readonly editMode = toSignal(
    this.route.queryParamMap.pipe(map(params => params.get('mode') === 'edit')),
    { initialValue: false }
  );
  readonly editing = computed(() => this.canEdit() && this.editMode());
  readonly student = signal<Student | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly saving = signal(false);
  readonly saveError = signal('');
  readonly notice = signal('');

  ngOnInit(): void {
    this.route.paramMap.pipe(
      map(params => params.get('isuId')),
      distinctUntilChanged(),
      switchMap(isuId => {
        if (!isuId) {
          this.student.set(null);
          this.errorMessage.set('В адресе не указан ИСУ студента.');
          this.loading.set(false);
          return EMPTY;
        }

        // После PATCH у нас уже есть обновлённая карточка.
        if (this.student()?.isuId === isuId) {
          return EMPTY;
        }

        this.student.set(null);
        this.errorMessage.set('');
        this.saveError.set('');
        this.notice.set('');
        this.loading.set(true);

        return this.studentService.getStudent(isuId).pipe(
          catchError((error: HttpErrorResponse) => {
            this.errorMessage.set(studentErrorMessage(error, 'Не удалось загрузить студента.'));
            return EMPTY;
          }),
          finalize(() => this.loading.set(false))
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(student => this.student.set(student));
  }

  openEditor(): void {
    this.saveError.set('');
    this.notice.set('');
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: 'edit' },
      replaceUrl: true
    });
  }

  cancelEdit(): void {
    const current = this.student();
    if (current && !this.saving()) {
      this.showCard(current.isuId);
    }
  }

  saveStudent(draft: Student): void {
    const originalIsuId = this.student()?.isuId;
    if (!this.editing() || this.saving() || !originalIsuId) {
      return;
    }

    this.saving.set(true);
    this.saveError.set('');
    this.studentService.updateStudent(originalIsuId, draft).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.saving.set(false))
    ).subscribe({
      next: saved => {
        if (this.student()?.isuId !== originalIsuId) {
          return;
        }

        this.student.set(saved);
        this.notice.set('Изменения сохранены.');
        this.showCard(saved.isuId);
      },
      error: (error: HttpErrorResponse) => {
        if (this.student()?.isuId === originalIsuId) {
          this.saveError.set(studentErrorMessage(
            error, 'Не удалось сохранить изменения.', 'Редактировать студентов может только администратор.'
          ));
        }
      }
    });
  }

  private showCard(isuId: string): void {
    void this.router.navigate(['/students', isuId], { replaceUrl: true }).then(navigated => {
      if (navigated) {
        afterNextRender(() => this.cardTitle()?.nativeElement.focus(), { injector: this.injector });
      }
    });
  }

}
