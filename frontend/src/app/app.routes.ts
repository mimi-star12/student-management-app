import { Routes } from '@angular/router';
import { requireAdmin, requireSession } from './auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login'
  },
  {
    path: 'login',
    title: 'Вход · Управление студентами',
    loadComponent: () => import('./auth/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    title: 'Регистрация · Управление студентами',
    loadComponent: () => import('./auth/register/register').then(m => m.RegisterComponent)
  },
  {
    path: 'profile',
    title: 'Мой профиль · Управление студентами',
    canActivate: [requireSession],
    loadComponent: () => import('./auth/profile/profile').then(m => m.UserProfileComponent)
  },
  {
    path: 'admin/users',
    title: 'Пользователи',
    canActivate: [requireAdmin],
    loadComponent: () => import('./admin/admin-users/admin-users').then(m => m.AdminUsersComponent)
  },
  {
    path: 'students',
    title: 'Список студентов',
    canActivate: [requireSession],
    loadComponent: () => import('./students/student-list/student-list').then(m => m.StudentsComponent)
  },
  {
    path: 'students/:isuId',
    title: 'Карточка студента · Управление студентами',
    canActivate: [requireSession],
    loadComponent: () => import('./students/student-detail/student-detail').then(m => m.StudentDetailComponent)
  }
];
