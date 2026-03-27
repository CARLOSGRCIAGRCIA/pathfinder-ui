import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { MapsService } from '../../services/maps.service';
import { SocketService } from '../../services/socket.service';
import type { Map as MapModel } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-900">
      <nav class="bg-gray-800 border-b border-gray-700">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg flex items-center justify-center"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5a1 1 0 011-1h4a1 1 0 011 1v6.586l2.447-1.658A1 1 0 0112 8v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h1a1 1 0 011 1v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h4a1 1 0 011 1v10a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1.382a1 1 0 01.553-1.176L12 12.618V13a1 1 0 01-1 1h-1a1 1 0 01-1-1z"
                    />
                  </svg>
                </div>
                <h1 class="text-xl font-bold text-white">PathFinder</h1>
              </div>
            </div>
            <div class="flex items-center gap-4">
              <button
                (click)="openCreateMapModal()"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors flex items-center gap-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                New Map
              </button>
              <button
                (click)="logout()"
                class="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-white">My Maps</h2>
          <div class="text-gray-400 text-sm">{{ maps().length }} maps</div>
        </div>

        @if (loading()) {
          <div class="text-center py-8">
            <div
              class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"
            ></div>
            <p class="text-gray-500 mt-4">Loading maps...</p>
          </div>
        } @else if (maps().length === 0) {
          <div class="bg-gray-800 rounded-xl border border-gray-700 p-8 text-center">
            <div
              class="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-8 w-8 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 20l-5.447-2.724A1 1 0 013 16.382V5a1 1 0 011-1h4a1 1 0 011 1v6.586l2.447-1.658A1 1 0 0112 8v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h1a1 1 0 011 1v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h4a1 1 0 011 1v10a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1.382a1 1 0 01.553-1.176L12 12.618V13a1 1 0 01-1 1h-1a1 1 0 01-1-1z"
                />
              </svg>
            </div>
            <p class="text-gray-400 mb-4">No maps yet. Create your first map!</p>
            <button
              (click)="openCreateMapModal()"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
            >
              Create Map
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (map of maps(); track map._id) {
              <div
                class="bg-gray-800 rounded-xl border border-gray-700 p-5 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 cursor-pointer group"
                (click)="openMap(map)"
              >
                <div class="flex items-start justify-between">
                  <div>
                    <h3
                      class="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors"
                    >
                      {{ map.name }}
                    </h3>
                    <p class="text-gray-500 text-sm mt-1">{{ map.width }}x{{ map.height }}</p>
                  </div>
                  <div class="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5 text-gray-400 group-hover:text-blue-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5a1 1 0 011-1h4a1 1 0 011 1v6.586l2.447-1.658A1 1 0 0112 8v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h1a1 1 0 011 1v4a1 1 0 01-1 1h-1a1 1 0 01-1-1V8a1 1 0 011-1h4a1 1 0 011 1v10a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1.382a1 1 0 01.553-1.176L12 12.618V13a1 1 0 01-1 1h-1a1 1 0 01-1-1z"
                      />
                    </svg>
                  </div>
                </div>
                <div class="mt-4 flex justify-between items-center text-sm text-gray-500">
                  <div class="flex items-center gap-4">
                    <span class="flex items-center gap-1">
                      <span class="w-2 h-2 bg-green-500 rounded-full"></span>
                      Start: {{ map.start?.x }},{{ map.start?.y }}
                    </span>
                    <span class="flex items-center gap-1">
                      <span class="w-2 h-2 bg-red-500 rounded-full"></span>
                      End: {{ map.end?.x }},{{ map.end?.y }}
                    </span>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>

      @if (showCreateMapModal()) {
        <div class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div class="bg-gray-800 rounded-xl p-6 w-[500px] border border-gray-700 shadow-2xl">
            <h3 class="text-xl font-bold text-white mb-4">Create New Map</h3>

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-2">Map Name</label>
                <input
                  [(ngModel)]="newMapForm.name"
                  class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="My Map"
                />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-2">Width</label>
                  <input
                    [(ngModel)]="newMapForm.width"
                    type="number"
                    class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="400"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-2">Height</label>
                  <input
                    [(ngModel)]="newMapForm.height"
                    type="number"
                    class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="400"
                  />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-2">Start X</label>
                  <input
                    [(ngModel)]="newMapForm.startX"
                    type="number"
                    class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="50"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-2">Start Y</label>
                  <input
                    [(ngModel)]="newMapForm.startY"
                    type="number"
                    class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="50"
                  />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-2">End X</label>
                  <input
                    [(ngModel)]="newMapForm.endX"
                    type="number"
                    class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="350"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-2">End Y</label>
                  <input
                    [(ngModel)]="newMapForm.endY"
                    type="number"
                    class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="350"
                  />
                </div>
              </div>
            </div>

            <div class="flex gap-3 mt-6">
              <button
                (click)="saveNewMap()"
                [disabled]="savingMap()"
                class="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                @if (savingMap()) {
                  <div
                    class="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"
                  ></div>
                  Creating...
                } @else {
                  Create
                }
              </button>
              <button
                (click)="closeCreateMapModal()"
                class="flex-1 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  maps = signal<MapModel[]>([]);
  loading = signal(false);
  showCreateMapModal = signal(false);
  newMapForm = {
    name: '',
    width: 400,
    height: 400,
    startX: 50,
    startY: 50,
    endX: 350,
    endY: 350,
  };
  savingMap = signal(false);

  constructor(
    private api: ApiService,
    private mapsService: MapsService,
    private router: Router,
    private socketService: SocketService,
  ) {}

  ngOnInit() {
    this.socketService.connect();
    setTimeout(() => {
      this.loadMaps();
      this.setupSocketListeners();
    }, 500);
  }

  ngOnDestroy() {
    this.socketService.removeAllListeners();
    this.socketService.disconnect();
  }

  private setupSocketListeners() {
    this.socketService.onMapCreated((data) => {
      if (data.success && data.data) {
        this.maps.update((maps) => [data.data, ...maps]);
      }
    });

    this.socketService.onMapUpdated((data) => {
      if (data.success && data.data) {
        this.maps.update((maps) => maps.map((m) => (m._id === data.data._id ? data.data : m)));
      }
    });

    this.socketService.onMapDeleted((data) => {
      if (data.success && data.data?._id) {
        this.maps.update((maps) => maps.filter((m) => m._id !== data.data._id));
      }
    });
  }

  loadMaps() {
    this.loading.set(true);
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

  openCreateMapModal() {
    this.newMapForm = {
      name: '',
      width: 400,
      height: 400,
      startX: 50,
      startY: 50,
      endX: 350,
      endY: 350,
    };
    this.showCreateMapModal.set(true);
  }

  closeCreateMapModal() {
    this.showCreateMapModal.set(false);
  }

  saveNewMap() {
    if (!this.newMapForm.name) return;

    this.savingMap.set(true);
    this.mapsService
      .create({
        name: this.newMapForm.name,
        width: this.newMapForm.width,
        height: this.newMapForm.height,
        start: { x: this.newMapForm.startX, y: this.newMapForm.startY },
        end: { x: this.newMapForm.endX, y: this.newMapForm.endY },
      })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.loadMaps();
            this.closeCreateMapModal();
          }
          this.savingMap.set(false);
        },
        error: (err) => {
          console.error('Map creation error:', err);
          this.savingMap.set(false);
        },
      });
  }

  openMap(map: MapModel) {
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
