import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from './api.service';
import { Obstacle } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class ObstaclesService {
  constructor(private api: ApiService) {}

  getByMapId(mapId: string): Observable<ApiResponse<Obstacle[]>> {
    return this.api.get<Obstacle[]>(`maps/${mapId}/obstacles`);
  }

  getById(id: string): Observable<ApiResponse<Obstacle>> {
    return this.api.get<Obstacle>(`obstacles/${id}`);
  }

  create(mapId: string, obstacle: Partial<Obstacle>): Observable<ApiResponse<Obstacle>> {
    return this.api.post<Obstacle>(`maps/${mapId}/obstacles`, obstacle);
  }

  update(id: string, obstacle: Partial<Obstacle>): Observable<ApiResponse<Obstacle>> {
    return this.api.put<Obstacle>(`obstacles/${id}`, obstacle);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`obstacles/${id}`);
  }
}
