import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { User, UserInput } from '@workspace/shared-contracts';

@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);
  readonly url = '/api/users';

  save(id: number | null, body: UserInput) {
    return firstValueFrom(id === null
      ? this.http.post<User>(this.url, body)
      : this.http.patch<User>(`${this.url}/${id}`, body));
  }

  delete(id: number) {
    return firstValueFrom(this.http.delete<void>(`${this.url}/${id}`));
  }
}

export function apiError(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500
    && typeof error.error?.message === 'string') return error.error.message;
  return 'La requête a échoué. Réessayez dans un instant.';
}
