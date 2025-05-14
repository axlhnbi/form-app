import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : ''
    });
  }

  // Forms
  getForms(): Observable<any> {
    return this.http.get(`${this.apiUrl}/forms`, { headers: this.getHeaders() });
  }

  getForm(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/forms/${id}`, { headers: this.getHeaders() });
  }

  createForm(form: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/forms`, form, { headers: this.getHeaders() });
  }

  updateForm(id: number, form: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/forms/${id}`, form, { headers: this.getHeaders() });
  }

  deleteForm(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/forms/${id}`, { headers: this.getHeaders() });
  }

  // Questions
  getQuestions(formId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/forms/${formId}/questions`, { headers: this.getHeaders() });
  }

  getQuestion(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/questions/${id}`, { headers: this.getHeaders() });
  }

  createQuestion(formId: number, question: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/forms/${formId}/questions`, question, { headers: this.getHeaders() });
  }

  updateQuestion(id: number, question: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/questions/${id}`, question, { headers: this.getHeaders() });
  }

  deleteQuestion(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/questions/${id}`, { headers: this.getHeaders() });
  }

  // Question Options
  getOptions(questionId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/questions/${questionId}/options`, { headers: this.getHeaders() });
  }

  createOption(questionId: number, option: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/questions/${questionId}/options`, option, { headers: this.getHeaders() });
  }

  updateOption(id: number, option: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/options/${id}`, option, { headers: this.getHeaders() });
  }

  deleteOption(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/options/${id}`, { headers: this.getHeaders() });
  }

  // Responses
  getResponses(formId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/forms/${formId}/responses`, { headers: this.getHeaders() });
  }

  createResponse(formId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/forms/${formId}/responses`, {}, { headers: this.getHeaders() });
  }

  // Answers
  getAnswers(responseId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/responses/${responseId}/answers`, { headers: this.getHeaders() });
  }

  createAnswer(responseId: number, answer: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/responses/${responseId}/answers`, answer, { headers: this.getHeaders() });
  }

  updateAnswer(id: number, answer: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/answers/${id}`, answer, { headers: this.getHeaders() });
  }

  deleteAnswer(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/answers/${id}`, { headers: this.getHeaders() });
  }
}