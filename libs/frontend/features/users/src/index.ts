import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { apiError, UsersApi } from '@workspace/frontend-core';
import type { User } from '@workspace/shared-contracts';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Utilisateurs</h1>
    <form (submit)="save($event)" aria-labelledby="user-form-title">
      <h2 id="user-form-title">{{ editing() === null ? 'Ajouter un utilisateur' : 'Modifier un utilisateur' }}</h2>
      <label for="name">Nom</label>
      <input id="name" #nameInput required maxlength="120" [value]="name()" (input)="name.set(nameInput.value)">
      <label for="email">Adresse e-mail</label>
      <input id="email" #emailInput type="email" required maxlength="254" [value]="email()" (input)="email.set(emailInput.value)">
      <div class="actions">
        <button type="submit" [disabled]="busy()">Enregistrer</button>
        @if (editing() !== null) {
          <button type="button" [disabled]="busy()" (click)="reset()">Annuler</button>
        }
      </div>
    </form>
    @if (error(); as message) { <p role="alert">{{ message }}</p> }
    @if (users.error()) {
      <p role="alert">Impossible de charger les utilisateurs.</p>
      <button (click)="users.reload()">Réessayer</button>
    } @else if (users.hasValue()) {
      <ul>
        @for (user of users.value(); track user.id) {
          <li>
            <span><strong>{{ user.name }}</strong><br>{{ user.email }}</span>
            <div class="actions">
              <button [disabled]="busy()" (click)="edit(user)" [attr.aria-label]="'Modifier ' + user.name">Modifier</button>
              <button [disabled]="busy()" (click)="remove(user)" [attr.aria-label]="'Supprimer ' + user.name">Supprimer</button>
            </div>
          </li>
        } @empty { <li>Aucun utilisateur.</li> }
      </ul>
    } @else {
      <p role="status">Chargement…</p>
    }
  `,
})
export class UsersPage {
  private readonly api = inject(UsersApi);
  protected readonly users = httpResource<User[]>(() => this.api.url);
  protected readonly editing = signal<number | null>(null);
  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected edit(user: User) {
    this.error.set('');
    this.editing.set(user.id);
    this.name.set(user.name);
    this.email.set(user.email);
  }

  protected reset() {
    this.editing.set(null);
    this.name.set('');
    this.email.set('');
  }

  protected async save(event: Event) {
    event.preventDefault();
    await this.run(async () => {
      await this.api.save(this.editing(), { name: this.name(), email: this.email() });
      this.reset();
    });
  }

  protected async remove(user: User) {
    if (!window.confirm(`Supprimer ${user.name} ?`)) return;
    await this.run(async () => {
      await this.api.delete(user.id);
      if (this.editing() === user.id) this.reset();
    });
  }

  private async run(action: () => Promise<void>) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
      this.users.reload();
    } catch (error) {
      this.error.set(apiError(error));
    } finally {
      this.busy.set(false);
    }
  }
}
