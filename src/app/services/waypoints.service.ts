import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from './api.service';
import { Waypoint } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class WaypointsService {
  constructor(private api: ApiService) {}

  getByMapId(mapId: string): Observable<ApiResponse<Waypoint[]>> {
    return this.api.get<Waypoint[]>(`maps/${mapId}/waypoints`);
  }

  getById(id: string): Observable<ApiResponse<Waypoint>> {
    return this.api.get<Waypoint>(`waypoints/${id}`);
  }

  create(mapId: string, waypoint: Partial<Waypoint>): Observable<ApiResponse<Waypoint>> {
    return this.api.post<Waypoint>(`maps/${mapId}/waypoints`, waypoint);
  }

  update(id: string, waypoint: Partial<Waypoint>): Observable<ApiResponse<Waypoint>> {
    return this.api.put<Waypoint>(`waypoints/${id}`, waypoint);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`waypoints/${id}`);
  }
}
