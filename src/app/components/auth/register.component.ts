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
    <div class="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <div
            class="w-16 h-16 bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-4"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5a1 1 0 011-1h4a1 1 0 011 1v6.586l2.447-1.658A1 1 0 0112 8v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h1a1 1 0 011 1v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h4a1 1 0 011 1v10a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1.382a1 1 0 01.553-1.176L12 12.618V13a1 1 0 01-1 1h-1a1 1 0 01-1-1z"
              />
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-white">Create Account</h1>
          <p class="text-gray-400 mt-2">Join PathFinder today</p>
        </div>

        <div class="bg-gray-800 rounded-xl border border-gray-700 p-6">
          @if (error()) {
            <div
              class="mb-4 p-3 bg-red-900/30 border border-red-800 text-red-400 rounded-lg text-sm"
            >
              {{ error() }}
            </div>
          }

          <form (ngSubmit)="onSubmit()">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-2">Username</label>
              <input
                type="text"
                [(ngModel)]="username"
                name="username"
                class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Choose a username"
                required
              />
            </div>

            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-2">Email</label>
              <input
                type="email"
                [(ngModel)]="email"
                name="email"
                class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="your@email.com"
                required
              />
            </div>

            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-400 mb-2">Password</label>
              <input
                type="password"
                [(ngModel)]="password"
                name="password"
                class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              class="w-full py-3 bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold rounded-lg hover:from-blue-500 hover:to-violet-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              [disabled]="loading()"
            >
              {{ loading() ? 'Creating account...' : 'Create Account' }}
            </button>
          </form>

          <p class="mt-6 text-center text-gray-400">
            Already have an account?
            <a routerLink="/login" class="text-blue-400 hover:text-blue-300 font-medium">Sign in</a>
          </p>
        </div>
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
