import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import type { Observable } from 'rxjs';
import type { Student } from '../student.service';

export const studentFieldOptions = [
  { field: 'fullName', label: 'ФИО' },
  { field: 'group', label: 'Группа' },
  { field: 'isuId', label: 'ИСУ' },
  { field: 'dormitoryNumber', label: 'Номер общежития' },
  { field: 'roomNumber', label: 'Комната' },
  { field: 'settlementStart', label: 'Дата заселения' },
  { field: 'settlementEnd', label: 'Дата выселения' },
  { field: 'livesInDormitory', label: 'Проживание' },
  { field: 'isForeign', label: 'Иностранный студент' },
  { field: 'notes', label: 'Заметки' }
] as const satisfies ReadonlyArray<{ field: keyof Student; label: string }>;

export type StudentField = typeof studentFieldOptions[number]['field'];
export type StudentSearchField = StudentField | '';
export type SortDirection = 'asc' | 'desc';

const collator = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });

export function studentSearchTerms(values: Observable<string>): Observable<string> {
  return values.pipe(
    map(normalizeSearch),
    debounceTime(250),
    distinctUntilChanged()
  );
}

function normalizeSearch(value: string): string {
  return value.trim().toLocaleLowerCase('ru').replace(/\s+/g, ' ');
}

function searchableValue(student: Student, field: StudentField): string {
  const value = student[field];
  if (typeof value === 'boolean') {
    return value ? 'да' : 'нет';
  }
  if (typeof value === 'string' && (field === 'settlementStart' || field === 'settlementEnd')) {
    return value + ' ' + value.split('-').reverse().join('.');
  }
  return String(value ?? '');
}

export function selectStudents(
  students: readonly Student[],
  search: string,
  searchField: StudentSearchField,
  sortField: StudentField,
  direction: SortDirection
): Student[] {
  const terms = search ? search.split(' ') : [];

  const result = students.filter(student => {
    if (terms.length === 0) {
      return true;
    }

    if (searchField === 'livesInDormitory' || searchField === 'isForeign') {
      return searchableValue(student, searchField) === search;
    }

    const values = searchField
      ? [searchableValue(student, searchField)]
      : studentFieldOptions.map(({ field }) => searchableValue(student, field));
    const searchable = normalizeSearch(values.join(' '));
    return terms.every(term => searchable.includes(term));
  });

  return result.sort((left, right) => {
    const a = left[sortField];
    const b = right[sortField];
    const aEmpty = a === null || a === '';
    const bEmpty = b === null || b === '';
    if (aEmpty !== bEmpty) {
      return aEmpty ? 1 : -1;
    }

    const comparison = collator.compare(String(a), String(b));
    return (direction === 'asc' ? comparison : -comparison)
      || left.isuId.localeCompare(right.isuId);
  });
}
