import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Student {
  fullName: string;
  group: string;
  isuId: string;
  livesInDormitory: boolean;
  dormitoryNumber: number | null;
  roomNumber: number | null;
  settlementStart: string | null;
  settlementEnd: string | null;
  isForeign: boolean;
  notes: string;
}

export type StudentFilters = {
  fullName?: string;
  group?: string;
  isuId?: string;
  dormitoryNumber?: number | null;
  livesInDormitory?: boolean | null;
  isForeign?: boolean | null;
};

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/students';

  getStudents(filters: StudentFilters = {}) {
    const params: Record<string, string | number | boolean> = {};

    for (const [key, value] of Object.entries(filters)) {
      const normalized = typeof value === 'string' ? value.trim() : value;
      if (normalized != null && normalized !== '') {
        params[key] = normalized;
      }
    }

    return this.http.get<Student[]>(this.baseUrl, { params });
  }

  createStudent(student: Student) {
    return this.http.post<Student>(this.baseUrl, student);
  }

  updateStudent(isuId: string, student: Student) {
    return this.http.patch<Student>(`${this.baseUrl}/${encodeURIComponent(isuId)}`, student);
  }

  deleteStudent(isuId: string) {
    return this.http.delete<void>(`${this.baseUrl}/${encodeURIComponent(isuId)}`);
  }

  getStudent(isuId: string) {
    return this.http.get<Student>(`${this.baseUrl}/${encodeURIComponent(isuId)}`);
  }
}