import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Category } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class PersonalSettingsService {
  private apiUrl = 'http://localhost:5000/api/user';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getAllUserCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/categories`, {
      headers: this.getAuthHeaders(),
    });
  }

  updateUserCustomCategories(categories: Category[]): Observable<Category[]> {
    return this.http.put<Category[]>(
      `${this.apiUrl}/categories`,
      { categories: categories },
      { headers: this.getAuthHeaders() }
    );
  }

  deleteCustomCategory(categoryName: string): Observable<Category[]> {
    return this.http.delete<Category[]>(
      `${this.apiUrl}/categories/${categoryName}`,
      { headers: this.getAuthHeaders() }
    );
  }

  changePassword(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/change-password`, data, {
      headers: this.getAuthHeaders(),
    });
  }

  deleteAccount(data: { email: string }): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete-account`, {
      body: data,
      headers: this.getAuthHeaders(),
    });
  }
}
