import { provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<main><router-outlet /></main>',
})
class App {}

bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    provideRouter([
      { path: 'users', loadComponent: () => import('@workspace/frontend-users').then(m => m.UsersPage) },
      { path: '', pathMatch: 'full', redirectTo: 'users' },
      { path: '**', redirectTo: 'users' },
    ]),
  ],
}).catch((error: unknown) => console.error(error));
