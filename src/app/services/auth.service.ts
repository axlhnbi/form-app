import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private authState = new BehaviorSubject<boolean>(!!localStorage.getItem('jwtToken'));

  constructor(private http: HttpClient) {}

  register(name: string, email: string, password: string, cpassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, { name, email, password, cpassword });
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, { email, password }).pipe(
      tap( async (response: any) => {
        await localStorage.setItem('jwtToken', response.token);
        await this.authState.next(true);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('jwtToken');
    this.authState.next(false);
  }

  getToken(): string | null {
    return localStorage.getItem('jwtToken');
  }

  isAuthenticated(): Observable<boolean> {
    return this.authState.asObservable();
  }
}