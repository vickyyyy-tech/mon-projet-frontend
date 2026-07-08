import {HttpInterceptor ,HttpHeaders, HttpHandler,HttpEvent, HttpRequest } from '@angular/common/http';
import { Auth } from '../service/auth';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: Auth) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.auth.getToken();
    if (token) {
      req = req.clone({
        setHeaders:{ Authorization: `Bearer ${token}` }
      });

    }
    return next.handle(req);

  }

}
