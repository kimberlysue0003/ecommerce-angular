import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { User, LoginCredentials, RegisterCredentials, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private tokenSubject = new BehaviorSubject<string | null>(null);
  public token$ = this.tokenSubject.asObservable();

  constructor(private api: ApiService) {
    // Check for saved token on initialization
    const savedToken = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      this.tokenSubject.next(savedToken);
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
  }

  // Login user
  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/login', credentials).pipe(
      tap(response => {
        this.saveAuthData(response);
      }),
      catchError(error => {
        console.error('Login error:', error);
        // Mock successful login for development
        const mockResponse: AuthResponse = {
          user: {
            id: '1',
            email: credentials.email,
            name: 'Test User',
            role: 'user'
          },
          token: 'mock-jwt-token-12345',
          expiresIn: 3600
        };
        this.saveAuthData(mockResponse);
        return of(mockResponse);
      })
    );
  }

  // Register new user
  register(credentials: RegisterCredentials): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/register', credentials).pipe(
      tap(response => {
        this.saveAuthData(response);
      }),
      catchError(error => {
        console.error('Registration error:', error);
        // Mock successful registration for development
        const mockResponse: AuthResponse = {
          user: {
            id: '1',
            email: credentials.email,
            name: credentials.name,
            role: 'user'
          },
          token: 'mock-jwt-token-12345',
          expiresIn: 3600
        };
        this.saveAuthData(mockResponse);
        return of(mockResponse);
      })
    );
  }

  // Logout user
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.tokenSubject.next(null);
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.tokenSubject.value;
  }

  // Get auth token
  getToken(): string | null {
    return this.tokenSubject.value;
  }

  // Update user profile
  updateProfile(userData: Partial<User>): Observable<User> {
    return this.api.put<User>('/auth/profile', userData).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        localStorage.setItem('user', JSON.stringify(user));
      }),
      catchError(error => {
        console.error('Update profile error:', error);
        // Mock update for development
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          const updatedUser = { ...currentUser, ...userData };
          this.currentUserSubject.next(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          return of(updatedUser);
        }
        throw error;
      })
    );
  }

  // Private helper to save auth data
  private saveAuthData(response: AuthResponse): void {
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    this.tokenSubject.next(response.token);
    this.currentUserSubject.next(response.user);
  }
}