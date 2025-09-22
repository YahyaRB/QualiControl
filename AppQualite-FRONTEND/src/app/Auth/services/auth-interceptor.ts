import { Injectable } from '@angular/core';
import {
  HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse
} from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { KeycloakService } from 'keycloak-angular';
import { catchError, switchMap } from 'rxjs/operators';
import {environment} from "../../../environments/environment";

const API_BASE = environment.apiUrl; // <- ton backend

function isAsset(url: string): boolean {
  return (
    url.endsWith('.js') || url.endsWith('.css') || url.endsWith('.html') ||
    url.endsWith('.map') || url.endsWith('.png') || url.endsWith('.jpg') ||
    url.endsWith('.svg') || url.endsWith('favicon.ico')
  );
}

function isKeycloakUrl(url: string): boolean {
  return url.includes('/realms/') || url.includes('/protocol/openid-connect/');
}

function isJwtExpiredError(err: any): boolean {
  if (!(err instanceof HttpErrorResponse)) return false;
  const hdr = err.headers?.get('www-authenticate') || '';
  return err.status === 401 && hdr.toLowerCase().includes('jwt expired');
}

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private keycloak: KeycloakService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const url = req.url;

    // Ne rien toucher pour les assets / URLs non-API / endpoints Keycloak
    if (!url.startsWith(API_BASE) || isAsset(url) || isKeycloakUrl(url)) {
      return next.handle(req);
    }

    // 1) On force un refresh si expiration < 30 min (large pour pallier un décalage d'horloge)
    return from(this.keycloak.updateToken(1800)).pipe( // 1800s = 30 min
      switchMap(() => from(this.keycloak.getToken())),
      switchMap((token) => {
        const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

        // 2) On envoie la requête, et si le backend répond 401 "Jwt expired",
        //    on refresh une 2e fois et on RETENTE une seule fois.
        return next.handle(authReq).pipe(
          catchError((err) => {
            if (!isJwtExpiredError(err)) return throwError(() => err);

            // Refresh immédiat (minValidity 0) puis retry 1 fois
            return from(this.keycloak.updateToken(0)).pipe(
              switchMap(() => from(this.keycloak.getToken())),
              switchMap((fresh) => {
                const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${fresh}` } });
                return next.handle(retryReq);
              })
            );
          })
        );
      })
    );
  }
}
