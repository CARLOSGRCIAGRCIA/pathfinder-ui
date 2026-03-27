import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from './api.service';
import type { Map as MapModel } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class MapsService {
  constructor(private api: ApiService) {}

  getAll(): Observable<ApiResponse<MapModel[]>> {
    return this.api.get<any>('maps').pipe(
      map((response: any) => {
        if (response.maps) {
          return {
            success: true,
            message: 'Maps retrieved',
            data: response.maps,
          };
        }
        return {
          success: false,
          message: 'Failed to load maps',
          data: [],
        };
      }),
    );
  }

  getById(id: string): Observable<ApiResponse<MapModel>> {
    return this.api.get<any>(`maps/${id}`).pipe(
      map((response: any) => {
        if (response._id) {
          return {
            success: true,
            message: 'Map found',
            data: response,
          };
        }
        return {
          success: false,
          message: 'Map not found',
          data: null as unknown as MapModel,
        };
      }),
    );
  }

  create(mapData: Partial<MapModel>): Observable<ApiResponse<MapModel>> {
    return this.api.post<any>('maps', mapData).pipe(
      map((response: any) => {
        console.log('MapsService create response:', response);
        if (response && (response._id || response.id || response.name)) {
          return {
            success: true,
            message: 'Map created',
            data: response._id ? response : { ...response, _id: response.id },
          };
        }
        return {
          success: false,
          message: 'Failed to create map',
          data: null as unknown as MapModel,
        };
      }),
    );
  }

  update(id: string, mapData: Partial<MapModel>): Observable<ApiResponse<MapModel>> {
    return this.api.put<MapModel>(`maps/${id}`, mapData);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`maps/${id}`);
  }
}
