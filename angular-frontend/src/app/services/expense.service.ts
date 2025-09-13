import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {
  private apiUrl = 'http://localhost:5000/api/expenses';
  private autoExpenseUrl = 'http://localhost:5000/api/auto-expenses';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getExpenses(): Observable<any> {
    return this.http.get(this.apiUrl, { headers: this.getAuthHeaders() });
  }

  addExpense(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data, {
      headers: this.getAuthHeaders(),
    });
  }

  deleteExpense(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }

  updateExpense(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data, {
      headers: this.getAuthHeaders(),
    });;
  }

    addMultipleExpenses(expenses: any[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/add-multiple`, { expenses }, {
      headers: this.getAuthHeaders(),
    });
  }

   addAutoExpense(data: any): Observable<any> {
    return this.http.post(this.autoExpenseUrl, data, {
      headers: this.getAuthHeaders(),
    });
  }
  
  getAutoExpenses(): Observable<any> {
    return this.http.get(this.autoExpenseUrl, { headers: this.getAuthHeaders() });
  }

  deleteAutoExpense(id: string): Observable<any> {
    return this.http.delete(`${this.autoExpenseUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }
}
