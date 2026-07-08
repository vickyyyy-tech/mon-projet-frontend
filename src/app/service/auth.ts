import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { HttpClient , HttpHeaders} from '@angular/common/http';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private apiUrl = 'http://localhost:8000/api';
  private tokenKey= "token";
  private userKey= "user";
  private loggedInSubject = new BehaviorSubject<boolean>(this.isLoggedIn());
  public loggedIn$ = this.loggedInSubject.asObservable();

  constructor( private http: HttpClient){ console.log('Auth construit, isLoggedIn =', this.isLoggedIn());}

  setsession(token: string, user: any): void {
    localStorage.setItem(this.tokenKey, token);
    if (user){
      localStorage.setItem(this.userKey, JSON.stringify(user));
    }
    this.loggedInSubject.next(true);
  }
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  getUser(): any | null {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) : null;
  }
  isLoggedIn(): boolean {
   const token = this.getToken();
  console.log('isLoggedIn appelé, token =', token);
  return !!token;
  }
 logout(): Observable<any> {
  const token = this.getToken();
  console.log('Token envoyé pour logout:', token);
  if (!token) {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.loggedInSubject.next(false);
    return new Observable(observer => observer.complete());
  }
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.post(`${this.apiUrl}/logout`, {}, { headers }).pipe(
    tap(() => {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
      this.loggedInSubject.next(false);
    })
  );
}
  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }
  isAdmin(): boolean {
  const user = this.getUser();
  return user?.role?.some((r: any) => r.name === 'Administrateur') ?? false;
}
}
