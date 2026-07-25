import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '@src/environments/environment';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'admin' | 'agent' | 'user';
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = environment.apiUrl;

    currentUser = signal<User | null>(null);

    constructor() {
        // Initialization handled by APP_INITIALIZER in app.config.ts
    }

    login(credentials: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/auth/login`, credentials).pipe(
            tap(response => {
                localStorage.setItem('token', response.token);
                this.currentUser.set(response.user);
            })
        );
    }

    register(data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/auth/users`, data);
    }

    fetchMe(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/auth/me`).pipe(
            tap(response => {
                this.currentUser.set(response.user);
            })
        );
    }

    logout() {
        localStorage.removeItem('token');
        this.currentUser.set(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/auth/users`);
  }

  updateUser(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/auth/users/${id}`, data);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/auth/users/${id}`);
  }
}
