import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from './api.service';
import { Route } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class RoutesService {
  constructor(private api: ApiService) {}

  getAll(): Observable<ApiResponse<Route[]>> {
    return this.api.get<any>('routes').pipe(
      map((response: any) => {
        const data = Array.isArray(response) ? response : response.routes || [];
        return { success: true, message: '', data };
      }),
    );
  }

  getById(id: string): Observable<ApiResponse<Route>> {
    return this.api.get<Route>(`routes/${id}`);
  }

  getByMapId(mapId: string): Observable<ApiResponse<Route[]>> {
    return this.api.get<any>(`routes/map/${mapId}`).pipe(
      map((response: any) => {
        console.log('Routes API response:', response);
        let data: Route[] = [];
        if (Array.isArray(response)) {
          data = response;
        } else if (response && Array.isArray(response.data)) {
          data = response.data;
        } else if (response && Array.isArray(response.routes)) {
          data = response.routes;
        }
        return { success: true, message: '', data };
      }),
    );
  }

  findOptimal(
    mapId: string,
    start: { x: number; y: number },
    end: { x: number; y: number },
  ): Observable<ApiResponse<Route>> {
    return this.api.post<any>(`routes/${mapId}`, { start, end }).pipe(
      map((response: any) => {
        if (response && response.path) {
          return {
            success: true,
            message: 'Route found',
            data: response,
          };
        }
        return {
          success: false,
          message: 'Failed to find route',
          data: null as unknown as Route,
        };
      }),
    );
  }

  create(route: Partial<Route>): Observable<ApiResponse<Route>> {
    return this.api.post<Route>('routes', route);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`routes/${id}`);
  }
}
