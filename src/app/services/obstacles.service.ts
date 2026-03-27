import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from './api.service';
import { Obstacle } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class ObstaclesService {
  constructor(private api: ApiService) {}

  getByMapId(mapId: string): Observable<ApiResponse<Obstacle[]>> {
    return this.api.get<any>(`obstacles/${mapId}`).pipe(
      map((response: any) => {
        const data = Array.isArray(response) ? response : response.obstacles || [];
        return { success: true, message: '', data };
      }),
    );
  }

  create(mapId: string, obstacle: Partial<Obstacle>): Observable<ApiResponse<Obstacle>> {
    return this.api.post<any>(`obstacles/${mapId}`, {
      obstacles: [
        {
          name: obstacle.name || 'Obstacle',
          x: obstacle.x || 200,
          y: obstacle.y || 200,
          size: obstacle.size || 1,
          type: obstacle.type || 'wall',
        },
      ],
    });
  }

  update(
    mapId: string,
    obstacleId: string,
    obstacle: Partial<Obstacle>,
  ): Observable<ApiResponse<Obstacle>> {
    return this.api.put<Obstacle>(`obstacles/${mapId}/${obstacleId}`, obstacle);
  }

  delete(mapId: string, obstacleId: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`obstacles/${mapId}/${obstacleId}`);
  }
}
