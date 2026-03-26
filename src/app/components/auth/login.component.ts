import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="card w-full max-w-md">
        <h1 class="text-2xl font-bold mb-6 text-center">PathFinder Login</h1>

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
            {{ loading() ? 'Loading...' : 'Login' }}
          </button>
        </form>

        <p class="mt-4 text-center text-gray-600">
          Don't have an account?
          <a routerLink="/register" class="text-blue-600 hover:underline">Register</a>
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  username = '';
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

    this.api.login(this.username, this.password).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.error.set(response.message);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Login failed');
        this.loading.set(false);
      },
    });
  }
}
