import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from './api.service';
import { Waypoint } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class WaypointsService {
  constructor(private api: ApiService) {}

  getByMapId(mapId: string): Observable<ApiResponse<Waypoint[]>> {
    return this.api.get<any>(`waypoints/${mapId}`).pipe(
      map((response: any) => {
        const data = Array.isArray(response) ? response : response.waypoints || [];
        return { success: true, message: '', data };
      }),
    );
  }

  getById(mapId: string, waypointId: string): Observable<ApiResponse<Waypoint>> {
    return this.api.get<Waypoint>(`waypoints/${mapId}/${waypointId}`);
  }

  create(mapId: string, waypoint: Partial<Waypoint>): Observable<ApiResponse<Waypoint>> {
    return this.api.post<any>(`waypoints/${mapId}`, {
      waypoints: [{ name: waypoint.name, x: waypoint.x, y: waypoint.y, type: waypoint.type }],
    });
  }

  update(
    mapId: string,
    waypointId: string,
    waypoint: Partial<Waypoint>,
  ): Observable<ApiResponse<Waypoint>> {
    return this.api.put<Waypoint>(`waypoints/${mapId}/${waypointId}`, waypoint);
  }

  delete(mapId: string, waypointId: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`waypoints/${mapId}/${waypointId}`);
  }
}
