import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="card w-full max-w-md">
        <h1 class="text-2xl font-bold mb-6 text-center">Create Account</h1>

        @if (error()) {
          <div class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {{ error() }}
          </div>
        }

        <form (ngSubmit)="onSubmit()">
          <div class="mb-4">
            <label class="label">Username</label>
            <input
              type="text"
              [(ngModel)]="username"
              name="username"
              class="input"
              placeholder="Username"
              required
            />
          </div>

          <div class="mb-4">
            <label class="label">Email</label>
            <input
              type="email"
              [(ngModel)]="email"
              name="email"
              class="input"
              placeholder="your@email.com"
              required
            />
          </div>

          <div class="mb-6">
            <label class="label">Password</label>
            <input
              type="password"
              [(ngModel)]="password"
              name="password"
              class="input"
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" class="btn btn-primary w-full" [disabled]="loading()">
            {{ loading() ? 'Creating...' : 'Register' }}
          </button>
        </form>

        <p class="mt-4 text-center text-gray-600">
          Already have an account?
          <a routerLink="/login" class="text-blue-600 hover:underline">Login</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  username = '';
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  constructor(
    private api: ApiService,
    private router: Router,
  ) {}

  onSubmit() {
    this.loading.set(true);
    this.error.set('');

    this.api
      .register({ username: this.username, email: this.email, password: this.password })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.router.navigate(['/dashboard']);
          } else {
            this.error.set(response.message);
          }
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(err.message || 'Registration failed');
          this.loading.set(false);
        },
      });
  }
}
