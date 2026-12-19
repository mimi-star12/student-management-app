import type { HttpErrorResponse } from '@angular/common/http';

export function studentErrorMessage(
  error: HttpErrorResponse,
  fallback: string,
  forbidden = 'Недостаточно прав для просмотра.',
  notFound = 'Студент не найден.'
): string {
  const body = error.error as { error?: { code?: unknown; message?: unknown; issues?: unknown } } | null;

  switch (error.status) {
    case 0:
      return 'Не удалось связаться с сервером. Проверьте подключение.';
    case 400: {
      const issues = body?.error?.issues;
      if (Array.isArray(issues)) {
        const messages = issues
          .map((issue: { message?: unknown } | null) => issue?.message)
          .filter(message => typeof message === 'string' && message.length > 0);
        if (messages.length > 0) {
          return messages.join('\n');
        }
      }
      return typeof body?.error?.message === 'string' ? body.error.message : fallback;
    }
    case 401:
      return 'Нужно войти заново.';
    case 403:
      return forbidden;
    case 404:
      return body?.error?.code === 'STUDENT_NOT_FOUND' ? notFound : fallback;
    case 409:
      return body?.error?.code === 'DUPLICATE_ISU' ? 'Студент с таким ИСУ уже существует.' : fallback;
    default:
      return fallback;
  }
}
