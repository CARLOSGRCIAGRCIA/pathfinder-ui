import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface User {
  id?: string;
  username: string;
  email: string;
  password?: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
  token?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private apiUrl = environment.apiUrl;
  private accessToken = new BehaviorSubject<string | null>(this.getToken());
  accessToken$ = this.accessToken.asObservable();

  constructor(private http: HttpClient) {}

  private getToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  setToken(token: string | null): void {
    this.accessToken.next(token);
    if (token) {
      localStorage.setItem('accessToken', token);
    } else {
      localStorage.removeItem('accessToken');
    }
  }

  private getHeaders(): { [header: string]: string } {
    const token = this.accessToken.value;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  register(user: User): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/users/register`, user).pipe(
      tap((response) => {
        const token = response.data?.accessToken || response.token;
        if (token) {
          this.setToken(token);
          if (response.data?.refreshToken) {
            localStorage.setItem('refreshToken', response.data.refreshToken);
          }
        }
      }),
      catchError(this.handleError),
    );
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/users/login`, { username, password }).pipe(
      tap((response) => {
        const token = response.data?.accessToken || response.token;
        if (token) {
          this.setToken(token);
          if (response.data?.refreshToken) {
            localStorage.setItem('refreshToken', response.data.refreshToken);
          }
        }
      }),
      catchError(this.handleError),
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/logout`, {}).pipe(
      tap(() => {
        this.setToken(null);
        localStorage.removeItem('refreshToken');
      }),
      catchError(this.handleError),
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/users/refresh-token`, { refreshToken })
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this.setToken(response.data.accessToken);
            localStorage.setItem('refreshToken', response.data.refreshToken);
          }
        }),
        catchError(this.handleError),
      );
  }

  get<T>(endpoint: string): Observable<ApiResponse<T>> {
    return this.http
      .get<ApiResponse<T>>(`${this.apiUrl}/${endpoint}`, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  post<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.http
      .post<any>(`${this.apiUrl}/${endpoint}`, data, {
        headers: this.getHeaders(),
      })
      .pipe(
        tap((response) => console.log('API POST response:', response)),
        catchError(this.handleError),
      );
  }

  put<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.http
      .put<ApiResponse<T>>(`${this.apiUrl}/${endpoint}`, data, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  delete<T>(endpoint: string): Observable<ApiResponse<T>> {
    return this.http
      .delete<ApiResponse<T>>(`${this.apiUrl}/${endpoint}`, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  isAuthenticated(): boolean {
    return !!this.accessToken.value;
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      errorMessage = error.error?.message || `Error Code: ${error.status}`;
    }
    console.error('API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
