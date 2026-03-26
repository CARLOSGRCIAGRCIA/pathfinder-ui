import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { MapsService } from '../../services/maps.service';
import { Map } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <h1 class="text-xl font-bold text-gray-900">PathFinder</h1>
            </div>
            <div class="flex items-center gap-4">
              <button (click)="logout()" class="btn btn-secondary">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-gray-900">My Maps</h2>
          <button (click)="createMap()" class="btn btn-primary">+ New Map</button>
        </div>

        @if (loading()) {
          <div class="text-center py-8">
            <p class="text-gray-500">Loading...</p>
          </div>
        } @else if (maps().length === 0) {
          <div class="card text-center py-8">
            <p class="text-gray-500 mb-4">No maps yet. Create your first map!</p>
            <button (click)="createMap()" class="btn btn-primary">Create Map</button>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (map of maps(); track map._id) {
              <div
                class="card hover:shadow-md transition-shadow cursor-pointer"
                (click)="openMap(map)"
              >
                <h3 class="text-lg font-semibold text-gray-900">{{ map.name }}</h3>
                <p class="text-gray-500 text-sm mt-1">{{ map.description || 'No description' }}</p>
                <div class="mt-4 flex justify-between items-center text-sm text-gray-500">
                  <span>{{ map.waypoints?.length || 0 }} waypoints</span>
                  <span>{{ map.obstacles?.length || 0 }} obstacles</span>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  maps = signal<Map[]>([]);
  loading = signal(true);

  constructor(
    private api: ApiService,
    private mapsService: MapsService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadMaps();
  }

  loadMaps() {
    this.mapsService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.maps.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  createMap() {
    const name = prompt('Enter map name:');
    if (name) {
      this.mapsService.create({ name, description: '' }).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadMaps();
          }
        },
      });
    }
  }

  openMap(map: Map) {
    this.router.navigate(['/maps', map._id]);
  }

  logout() {
    this.api.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
    });
  }
}
