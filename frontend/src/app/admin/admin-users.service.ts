import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { UserProfile } from '../auth/auth.service';

export interface AdminUser {
  id: number;
  username: string;
  role: UserProfile['role'];
}

@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/admin/users';

  listUsers() {
    return this.http.get<AdminUser[]>(this.url);
  }

  promoteUser(userId: number) {
    return this.http.post<AdminUser>(`${this.url}/${userId}/promote`, null);
  }
}
