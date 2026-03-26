import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from './api.service';
import { Route } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class RoutesService {
  constructor(private api: ApiService) {}

  getAll(): Observable<ApiResponse<Route[]>> {
    return this.api.get<Route[]>('routes');
  }

  getById(id: string): Observable<ApiResponse<Route>> {
    return this.api.get<Route>(`routes/${id}`);
  }

  getByMapId(mapId: string): Observable<ApiResponse<Route[]>> {
    return this.api.get<Route[]>(`routes/map/${mapId}`);
  }

  findOptimal(
    mapId: string,
    startWaypointId: string,
    endWaypointId: string,
  ): Observable<ApiResponse<Route>> {
    return this.api.post<Route>(`routes/optimal`, {
      mapId,
      startWaypointId,
      endWaypointId,
    });
  }

  create(route: Partial<Route>): Observable<ApiResponse<Route>> {
    return this.api.post<Route>('routes', route);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`routes/${id}`);
  }
}
