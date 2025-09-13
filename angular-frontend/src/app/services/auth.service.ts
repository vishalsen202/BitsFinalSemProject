import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, finalize, Observable } from 'rxjs';
import { CommonService } from './common.service';

export interface Category {
  name: string;
  isStandard: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/auth';
  public isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());

  constructor(
    private http: HttpClient,
    private loader: NgxSpinnerService,
    private commonService: CommonService
  ) {}

  login(data: any): Observable<any> {
    this.loader.show();
    return new Observable((observer) => {
      this.http
        .post<{ token: string; categories: Category[] }>(
          `${this.apiUrl}/login`,
          data
        )
        .subscribe({
          next: (res) => {
            this.storeToken(res.token);
            this.isLoggedIn$.next(true);
            if (res.categories && Array.isArray(res.categories)) {
              this.commonService.setAllUserCategories(res.categories);
            }

            this.loader.hide();
            observer.next(res);
            observer.complete();
          },
          error: (err) => {
            this.loader.hide();
            observer.error(err);
          },
        });
    });
  }

  register(data: any): Observable<any> {
    this.loader.show();
    return new Observable((observer) => {
      this.http.post(`${this.apiUrl}/register`, data).subscribe({
        next: (res) => {
          this.loader.hide();
          observer.next(res);
          observer.complete();
        },
        error: (err) => {
          this.loader.hide();
          observer.error(err);
        },
      });
    });
  }

  forgotPassword(email: string): Observable<any> {
    this.loader.show();
    return new Observable((observer) => {
      this.http.post(`${this.apiUrl}/forgot-password`, { email }).subscribe({
        next: (res) => {
          this.loader.hide();
          observer.next(res);
          observer.complete();
        },
        error: (err) => {
          this.loader.hide();
          observer.error(err);
        },
      });
    });
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    this.loader.show();
    return new Observable((observer) => {
      this.http.post(`${this.apiUrl}/verify-reset-code`, { email, otp }).subscribe({
        next: (res) => {
          this.loader.hide();
          observer.next(res);
          observer.complete();
        },
        error: (err) => {
          this.loader.hide();
          observer.error(err);
        },
      });
    });
  }

  resetPassword(email: string, newPassword: string): Observable<any> {
    this.loader.show();
    return new Observable((observer) => {
      this.http.post(`${this.apiUrl}/reset-password`, { email, newPassword })
        .subscribe({
          next: (res) => {
            this.loader.hide();
            observer.next(res);
            observer.complete();
          },
          error: (err) => {
            this.loader.hide();
            observer.error(err);
          },
        });
    });
  }

  storeToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken() {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  hasToken(): boolean {
    return !!localStorage.getItem('token');
  }

  logout() {
    localStorage.clear();
    this.isLoggedIn$.next(false);
    this.commonService.clearAllUserCategories();
  }
}
