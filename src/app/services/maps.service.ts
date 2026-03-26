import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from './api.service';
import { Map } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class MapsService {
  constructor(private api: ApiService) {}

  getAll(): Observable<ApiResponse<Map[]>> {
    return this.api.get<Map[]>('maps');
  }

  getById(id: string): Observable<ApiResponse<Map>> {
    return this.api.get<Map>(`maps/${id}`);
  }

  create(map: Partial<Map>): Observable<ApiResponse<Map>> {
    return this.api.post<Map>('maps', map);
  }

  update(id: string, map: Partial<Map>): Observable<ApiResponse<Map>> {
    return this.api.put<Map>(`maps/${id}`, map);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.api.delete<void>(`maps/${id}`);
  }
}
