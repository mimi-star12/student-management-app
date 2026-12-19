import { afterNextRender, Component, ElementRef, input, OnInit, output, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { AbstractControl, ValidatorFn } from '@angular/forms';
import { Student } from '../student.service';

const MIN_SETTLEMENT_DATE = '2020-01-01';
const MAX_SETTLEMENT_DATE = '2035-12-31';
const MAX_DORMITORY_NUMBER = 2147483647;

const positiveInteger: ValidatorFn = ({ value }) =>
  value == null || (Number.isInteger(value) && value >= 1 && value <= MAX_DORMITORY_NUMBER)
    ? null : { positiveInteger: true };

const settlementDate: ValidatorFn = ({ value }) => {
  if (!value) {
    return null;
  }

  const date = new Date(value + 'T00:00:00Z');
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(value)
    && value >= MIN_SETTLEMENT_DATE && value <= MAX_SETTLEMENT_DATE
    && !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  return valid ? null : { settlementDate: true };
};

const settlementOrder: ValidatorFn = group => {
  const start = group.get('settlementStart');
  const end = group.get('settlementEnd');
  return start?.valid && end?.valid && end.value < start.value
    ? { settlementOrder: true } : null;
};

const dateRangeMessage = 'Введите дату от 01.01.2020 до 31.12.2035.';
const numberRangeMessage = 'Введите целое число от 1 до 2 147 483 647.';

const FIELD_MESSAGES = {
  fullName: {
    required: 'Введите ФИО.',
    maxlength: 'ФИО должно быть не длиннее 60 символов.',
    pattern: 'Введите ФИО буквами, разделяя слова одним пробелом.'
  },
  group: {
    required: 'Введите группу.',
    pattern: 'Введите заглавную английскую букву и четыре цифры, например P3222.'
  },
  isuId: {
    required: 'Введите ИСУ.',
    pattern: 'Введите ровно шесть цифр.'
  },
  notes: { maxlength: 'Заметки должны быть не длиннее 500 символов.' },
  'dormitory.dormitoryNumber': { required: 'Введите номер общежития.', positiveInteger: numberRangeMessage },
  'dormitory.roomNumber': { required: 'Введите номер комнаты.', positiveInteger: numberRangeMessage },
  'dormitory.settlementStart': { required: 'Укажите дату заселения.', settlementDate: dateRangeMessage },
  'dormitory.settlementEnd': { required: 'Укажите дату выселения.', settlementDate: dateRangeMessage }
};

@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule],
  templateUrl: './student-form.html',
  styleUrl: './student-form.css'
})
export class StudentFormComponent implements OnInit {
  readonly initialStudent = input<Student | null>(null);
  readonly saving = input(false);
  readonly saveError = input('');
  readonly submitted = output<Student>();
  readonly cancelled = output<void>();

  private readonly nameField = viewChild<ElementRef<HTMLInputElement>>('nameField');

  readonly form = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(60),
        Validators.pattern(/^[A-Za-zА-Яа-яЁё]+( [A-Za-zА-Яа-яЁё]+)*$/)
      ]
    }),
    group: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^[A-Z][0-9]{4}$/)]
    }),
    isuId: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^[0-9]{6}$/)]
    }),
    livesInDormitory: new FormControl(false, { nonNullable: true }),
    isForeign: new FormControl(false, { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
    dormitory: new FormGroup({
      dormitoryNumber: new FormControl<number | null>(null, [Validators.required, positiveInteger]),
      roomNumber: new FormControl<number | null>(null, [Validators.required, positiveInteger]),
      settlementStart: new FormControl<string | null>(null, [Validators.required, settlementDate]),
      settlementEnd: new FormControl<string | null>(null, [Validators.required, settlementDate])
    }, { validators: settlementOrder })
  });

  constructor() {
    const { livesInDormitory, dormitory } = this.form.controls;
    dormitory.disable();

    livesInDormitory.valueChanges.pipe(takeUntilDestroyed()).subscribe(lives => {
      if (lives) {
        dormitory.enable();
      } else {
        dormitory.reset();
        dormitory.disable();
      }
    });

    afterNextRender(() => this.nameField()?.nativeElement.focus());
  }

  ngOnInit(): void {
    const student = this.initialStudent();
    if (!student) {
      return;
    }

    const { dormitoryNumber, roomNumber, settlementStart, settlementEnd, ...fields } = student;
    this.form.setValue({
      ...fields,
      dormitory: { dormitoryNumber, roomNumber, settlementStart, settlementEnd }
    });
  }

  submit(): void {
    if (this.saving()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { dormitory, ...student } = this.form.getRawValue();
    this.submitted.emit({
      ...student,
      ...dormitory,
      notes: student.notes.trim()
    });
  }

  protected fieldError(field: keyof typeof FIELD_MESSAGES): string | undefined {
    const control: AbstractControl | null = this.form.get(field);
    if (control?.touched && control.invalid) {
      return Object.entries(FIELD_MESSAGES[field]).find(([error]) => control.hasError(error))?.[1];
    }

    const dormitory = this.form.controls.dormitory;
    if (field === 'dormitory.settlementEnd' && dormitory.touched && dormitory.hasError('settlementOrder')) {
      return 'Дата выселения не может быть раньше даты заселения.';
    }

    return undefined;
  }
}
