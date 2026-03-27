import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  AfterViewInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as THREE from 'three';
import { MapsService } from '../../services/maps.service';
import { WaypointsService } from '../../services/waypoints.service';
import { ObstaclesService } from '../../services/obstacles.service';
import { RoutesService } from '../../services/routes.service';
import { SocketService } from '../../services/socket.service';
import type { Map as MapModel } from '../../models/models';
import { Waypoint, Obstacle, Route } from '../../models/models';

@Component({
  selector: 'app-map-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-900 flex flex-col">
      <nav class="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-4">
            <button (click)="goBack()" class="text-gray-300 hover:text-white transition-colors">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </button>
            <h1 class="text-xl font-bold text-white">{{ map()?.name || '3D Map Editor' }}</h1>
          </div>
          <div class="flex gap-3">
            <button
              (click)="loadDemoMap()"
              class="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-500 transition-colors"
            >
              Load Demo
            </button>
            <button
              (click)="toggleView()"
              class="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              {{ is3D() ? '2D View' : '3D View' }}
            </button>
            <button
              (click)="saveMap()"
              class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors"
            >
              Save
            </button>
            <button
              (click)="findOptimalRoute()"
              class="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors"
            >
              Find Route
            </button>
          </div>
        </div>
      </nav>

      <div class="flex flex-1 overflow-hidden">
        <div class="w-72 bg-gray-800 border-r border-gray-700 p-4 overflow-y-auto">
          <div class="mb-6">
            <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Waypoints
            </h3>
            <div class="space-y-2 max-h-48 overflow-y-auto">
              @for (wp of waypoints(); track wp._id) {
                <div
                  class="p-3 rounded-lg cursor-pointer transition-all"
                  [class.bg-blue-900]="selectedWaypoint()?._id === wp._id"
                  [class.bg-gray-700]="selectedWaypoint()?._id !== wp._id"
                  (click)="selectWaypoint(wp)"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-white font-medium">{{ wp.name }}</span>
                    <span
                      class="text-xs px-2 py-1 rounded"
                      [class.bg-green-900]="wp.type === 'start'"
                      [class.text-green-300]="wp.type === 'start'"
                      [class.bg-red-900]="wp.type === 'end'"
                      [class.text-red-300]="wp.type === 'end'"
                      [class.bg-yellow-900]="wp.type === 'checkpoint'"
                      [class.text-yellow-300]="wp.type === 'checkpoint'"
                      >{{ wp.type }}</span
                    >
                  </div>
                </div>
              }
            </div>
            <button
              (click)="openWaypointModal()"
              class="mt-3 w-full py-2 px-4 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600"
            >
              + Add Waypoint
            </button>
          </div>

          <div class="mb-6">
            <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Obstacles
            </h3>
            <div class="space-y-2 max-h-48 overflow-y-auto">
              @for (obs of obstacles(); track obs._id) {
                <div
                  class="p-3 rounded-lg cursor-pointer transition-all"
                  [class.bg-red-900]="selectedObstacle()?._id === obs._id"
                  [class.bg-gray-700]="selectedObstacle()?._id !== obs._id"
                  (click)="selectObstacle(obs)"
                >
                  <span class="text-white font-medium">{{ obs.name }}</span>
                </div>
              }
            </div>
            <button
              (click)="openObstacleModal()"
              class="mt-3 w-full py-2 px-4 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600"
            >
              + Add Obstacle
            </button>
          </div>

          <div class="mb-6">
            <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Routes
            </h3>
            <div class="space-y-2 max-h-48 overflow-y-auto">
              @for (route of routes(); track route._id) {
                <div
                  class="p-3 rounded-lg cursor-pointer transition-all"
                  [class.bg-violet-900]="selectedRoute()?._id === route._id"
                  [class.bg-gray-700]="selectedRoute()?._id !== route._id"
                  (click)="selectRoute(route)"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-white font-medium"
                      >Route {{ route.distance?.toFixed(0) }}m</span
                    >
                    <button
                      (click)="deleteRoute(route._id!, $event)"
                      class="text-gray-400 hover:text-red-400"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                  <div class="text-xs text-gray-400 mt-1">{{ route.path?.length }} points</div>
                </div>
              }
            </div>
            @if (routes().length === 0) {
              <p class="text-gray-500 text-sm">No routes yet. Click "Find Route" to create one.</p>
            }
          </div>
        </div>

        <div class="flex-1 relative bg-gray-900">
          <div #sceneContainer class="w-full h-full"></div>
          <div class="absolute top-4 right-4 flex flex-col gap-2">
            <button
              (click)="resetCamera()"
              class="p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
            >
              Reset
            </button>
            <button
              (click)="toggleGrid()"
              class="p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
            >
              Grid
            </button>
          </div>
        </div>
      </div>

      @if (showWaypointModal()) {
        <div class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div class="bg-gray-800 rounded-xl p-6 w-96 border border-gray-700">
            <h3 class="text-lg font-bold text-white mb-4">Add Waypoint</h3>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-2">Name</label>
              <input
                [(ngModel)]="waypointForm.name"
                class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                placeholder="Waypoint name"
              />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-2">Type</label>
              <select
                [(ngModel)]="waypointForm.type"
                class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              >
                <option value="normal">Normal</option>
                <option value="start">Start</option>
                <option value="end">End</option>
                <option value="checkpoint">Checkpoint</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-2">X</label>
                <input
                  [(ngModel)]="waypointForm.x"
                  type="number"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="100"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-2">Y</label>
                <input
                  [(ngModel)]="waypointForm.y"
                  type="number"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  placeholder="100"
                />
              </div>
            </div>
            <div class="flex gap-3">
              <button
                (click)="saveWaypoint()"
                [disabled]="savingWaypoint()"
                class="flex-1 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
              >
                @if (savingWaypoint()) {
                  <span class="flex items-center justify-center gap-2">
                    <span
                      class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"
                    ></span>
                    Saving...
                  </span>
                } @else {
                  Save
                }
              </button>
              <button
                (click)="closeWaypointModal()"
                class="flex-1 py-2 bg-gray-700 text-gray-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      }

      @if (showObstacleModal()) {
        <div class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div class="bg-gray-800 rounded-xl p-6 w-96 border border-gray-700">
            <h3 class="text-lg font-bold text-white mb-4">Add Obstacle</h3>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-2">Name</label>
              <input
                [(ngModel)]="obstacleForm.name"
                class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-2">Type</label>
              <select
                [(ngModel)]="obstacleForm.type"
                class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              >
                <option value="circle">Circle</option>
                <option value="rectangle">Rectangle</option>
              </select>
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-2">Size (1-3)</label>
              <input
                [(ngModel)]="obstacleForm.size"
                type="number"
                min="1"
                max="3"
                class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              />
            </div>
            <div class="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-2">X</label>
                <input
                  [(ngModel)]="obstacleForm.x"
                  type="number"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-2">Y</label>
                <input
                  [(ngModel)]="obstacleForm.y"
                  type="number"
                  class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>
            </div>
            <div class="flex gap-3">
              <button
                (click)="saveObstacle()"
                [disabled]="savingObstacle()"
                class="flex-1 py-2 bg-red-600 text-white rounded-lg disabled:opacity-50"
              >
                @if (savingObstacle()) {
                  <span class="flex items-center justify-center gap-2">
                    <span
                      class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"
                    ></span>
                    Saving...
                  </span>
                } @else {
                  Save
                }
              </button>
              <button
                (click)="closeObstacleModal()"
                class="flex-1 py-2 bg-gray-700 text-gray-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      }

      @if (loading()) {
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div
            class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"
          ></div>
        </div>
      }
    </div>
  `,
})
export class MapEditorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('sceneContainer') containerRef!: ElementRef<HTMLDivElement>;

  map = signal<MapModel | null>(null);
  waypoints = signal<Waypoint[]>([]);
  obstacles = signal<Obstacle[]>([]);
  routes = signal<Route[]>([]);
  selectedWaypoint = signal<Waypoint | null>(null);
  selectedObstacle = signal<Obstacle | null>(null);
  selectedRoute = signal<Route | null>(null);
  is3D = signal(true);
  showGrid = signal(true);
  loading = signal(false);
  savingWaypoint = signal(false);
  savingObstacle = signal(false);
  showWaypointModal = signal(false);
  showObstacleModal = signal(false);
  waypointForm = { name: '', type: 'normal', x: 100, y: 100 };
  obstacleForm = { name: '', type: 'circle', size: 1, x: 100, y: 100 };

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private gridHelper!: THREE.GridHelper;
  private animationId!: number;
  private waypointMeshes = new Map<string, THREE.Mesh>();
  private obstacleMeshes = new Map<string, THREE.Mesh>();
  private routeLine: THREE.Line | null = null;
  private isDragging = false;
  private selectedMesh: THREE.Mesh | null = null;
  private dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private mapsService: MapsService,
    private waypointsService: WaypointsService,
    private obstaclesService: ObstaclesService,
    private routesService: RoutesService,
    private socketService: SocketService,
  ) {}

  ngOnInit() {
    this.socketService.connect();
    const mapId = this.route.snapshot.paramMap.get('id');
    if (mapId) {
      setTimeout(() => {
        this.loadMap(mapId);
        this.socketService.joinMap(mapId);
        this.setupSocketListeners(mapId);
      }, 500);
    }
  }

  ngAfterViewInit() {
    this.initThreeJS();
    this.animate();
  }

  ngOnDestroy() {
    const mapId = this.route.snapshot.paramMap.get('id');
    if (mapId) {
      this.socketService.leaveMap(mapId);
    }
    this.socketService.removeAllListeners();
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.renderer?.dispose();
  }

  private setupSocketListeners(mapId: string) {
    this.socketService.onWaypointCreated((data: any) => {
      console.log('[Socket] Waypoint created:', data);
      if (data.success && data.data) {
        const exists = this.waypoints().some((w: any) => w._id === data.data._id);
        if (!exists) {
          this.waypoints.update((wps: any) => [...wps, data.data]);
          this.createWaypointMeshes();
        }
      }
    });

    this.socketService.onWaypointUpdated((data: any) => {
      console.log('[Socket] Waypoint updated:', data);
      if (data.success && data.data) {
        this.waypoints.update((wps: any) =>
          wps.map((w: any) => (w._id === data.data._id ? data.data : w)),
        );
        this.createWaypointMeshes();
      }
    });

    this.socketService.onWaypointDeleted((data: any) => {
      console.log('[Socket] Waypoint deleted:', data);
      if (data.success && data.data?._id) {
        this.waypoints.update((wps: any) => wps.filter((w: any) => w._id !== data.data._id));
        this.createWaypointMeshes();
      }
    });

    this.socketService.onObstacleCreated((data: any) => {
      console.log('[Socket] Obstacle created:', data);
      if (data.success && data.data) {
        const exists = this.obstacles().some((o: any) => o._id === data.data._id);
        if (!exists) {
          this.obstacles.update((obs: any) => [...obs, data.data]);
          this.createObstacleMeshes();
        }
      }
    });

    this.socketService.onObstacleUpdated((data: any) => {
      console.log('[Socket] Obstacle updated:', data);
      if (data.success && data.data) {
        this.obstacles.update((obs: any) =>
          obs.map((o: any) => (o._id === data.data._id ? data.data : o)),
        );
        this.createObstacleMeshes();
      }
    });

    this.socketService.onObstacleDeleted((data: any) => {
      console.log('[Socket] Obstacle deleted:', data);
      if (data.success && data.data?._id) {
        this.obstacles.update((obs: any) => obs.filter((o: any) => o._id !== data.data._id));
        this.createObstacleMeshes();
      }
    });

    this.socketService.onRouteCreated((data: any) => {
      console.log('[Socket] Route created:', data);
      if (data.success && data.data) {
        const exists = this.routes().some((r: any) => r._id === data.data._id);
        if (!exists) {
          this.routes.update((rs: any) => [...rs, data.data]);
        }
      }
    });

    this.socketService.onRouteDeleted((data: any) => {
      console.log('[Socket] Route deleted:', data);
      if (data.success && data.data?._id) {
        this.routes.update((rs: any) => rs.filter((r: any) => r._id !== data.data._id));
        if (this.selectedRoute()?._id === data.data._id) {
          this.selectedRoute.set(null);
          this.clearRoute();
        }
      }
    });
  }

  private initThreeJS() {
    const container = this.containerRef.nativeElement;
    const width = container.clientWidth;
    const height = container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111827);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    this.camera.position.set(0, 400, 400);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(200, 400, 200);
    this.scene.add(light);

    this.gridHelper = new THREE.GridHelper(800, 20, 0x374151, 0x1f2937);
    this.scene.add(this.gridHelper);

    window.addEventListener('resize', () => this.onWindowResize());
    this.renderer.domElement.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.renderer.domElement.addEventListener('mouseup', () => this.onMouseUp());
  }

  private onWindowResize() {
    const w = this.containerRef.nativeElement.clientWidth;
    const h = this.containerRef.nativeElement.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private onMouseDown(event: MouseEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshes = Array.from(this.waypointMeshes.values());
    const hits = this.raycaster.intersectObjects(meshes);
    if (hits.length > 0) {
      this.isDragging = true;
      this.selectedMesh = hits[0].object as THREE.Mesh;
      const wpId = Array.from(this.waypointMeshes.entries()).find(
        ([, m]) => m === this.selectedMesh,
      )?.[0];
      if (wpId) this.selectedWaypoint.set(this.waypoints().find((w) => w._id === wpId) || null);
    }
  }

  private onMouseMove(event: MouseEvent) {
    if (!this.isDragging || !this.selectedMesh) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const point = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.dragPlane, point);
    if (point) {
      this.selectedMesh.position.x = point.x;
      this.selectedMesh.position.z = point.y;
      const wpId = Array.from(this.waypointMeshes.entries()).find(
        ([, m]) => m === this.selectedMesh,
      )?.[0];
      if (wpId)
        this.waypoints.update((wps) =>
          wps.map((w) => (w._id === wpId ? { ...w, x: point.x, y: point.y } : w)),
        );
    }
  }

  private onMouseUp() {
    if (this.isDragging && this.selectedWaypoint() && this.map()) {
      const wp = this.selectedWaypoint()!;
      this.waypointsService
        .update(this.map()!._id!, wp._id!, {
          x: wp.x,
          y: wp.y,
        })
        .subscribe();
    }
    this.isDragging = false;
    this.selectedMesh = null;
  }

  private animate() {
    this.animationId = requestAnimationFrame(() => this.animate());
    this.waypointMeshes.forEach((m) => (m.rotation.y += 0.01));
    this.renderer.render(this.scene, this.camera);
  }

  loadMap(id: string) {
    this.loading.set(true);
    this.mapsService.getById(id).subscribe({
      next: (r) => {
        if (r.success && r.data) {
          this.map.set(r.data);
          this.createWaypointMeshes();
          this.createObstacleMeshes();
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.waypointsService.getByMapId(id).subscribe({
      next: (r) => {
        if (r.success && r.data) {
          this.waypoints.set(r.data);
          this.createWaypointMeshes();
        }
      },
    });
    this.obstaclesService.getByMapId(id).subscribe({
      next: (r) => {
        if (r.success && r.data) {
          this.obstacles.set(r.data);
          this.createObstacleMeshes();
        }
      },
    });
    this.routesService.getByMapId(id).subscribe({
      next: (r) => {
        console.log('Loaded routes for map:', r);
        if (r.success && r.data) this.routes.set(r.data);
      },
    });
  }

  private createWaypointMeshes() {
    this.waypointMeshes.forEach((m) => this.scene.remove(m));
    this.waypointMeshes.clear();
    const colors: Record<string, number> = {
      start: 0x22c55e,
      end: 0xef4444,
      checkpoint: 0xeab308,
      normal: 0x3b82f6,
    };
    this.waypoints().forEach((wp) => {
      const mat = new THREE.MeshPhongMaterial({
        color: colors[wp.type || 'normal'] || 0x3b82f6,
        emissive: colors[wp.type || 'normal'] || 0x3b82f6,
        emissiveIntensity: 0.3,
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(15, 32, 32), mat);
      mesh.position.set(wp.x, 15, wp.y);
      this.scene.add(mesh);
      this.waypointMeshes.set(wp._id!, mesh);
    });
  }

  private createObstacleMeshes() {
    this.obstacleMeshes.forEach((m) => this.scene.remove(m));
    this.obstacleMeshes.clear();
    this.obstacles().forEach((obs) => {
      const obsType = obs.type || 'wall';
      const size = obs.size || 1;
      const scale = size * 20;
      const geo =
        obsType === 'rock' || obsType === 'water' || obsType === 'circle'
          ? new THREE.CylinderGeometry(scale, scale, 40, 32)
          : new THREE.BoxGeometry(scale * 1.5, 40, scale);
      const mat = new THREE.MeshPhongMaterial({
        color: 0xef4444,
        emissive: 0x991111,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.8,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(obs.x || 200, 20, obs.y || 200);
      this.scene.add(mesh);
      this.obstacleMeshes.set(obs._id!, mesh);
    });
  }

  private drawRoute(path: Array<{ x: number; y: number }>) {
    if (this.routeLine) this.scene.remove(this.routeLine);
    const points = path.map((p) => new THREE.Vector3(p.x, 20, p.y));
    this.routeLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: 0x8b5cf6 }),
    );
    this.scene.add(this.routeLine);
  }

  selectWaypoint(wp: Waypoint) {
    this.selectedWaypoint.set(wp);
    this.selectedObstacle.set(null);
  }
  selectObstacle(obs: Obstacle) {
    this.selectedObstacle.set(obs);
    this.selectedWaypoint.set(null);
    this.selectedRoute.set(null);
  }

  selectRoute(route: Route) {
    this.selectedRoute.set(route);
    this.selectedWaypoint.set(null);
    this.selectedObstacle.set(null);
    this.drawRoute(route.path);
  }

  deleteRoute(routeId: string, event: Event) {
    event.stopPropagation();
    if (!confirm('Delete this route?')) return;
    this.routesService.delete(routeId).subscribe({
      next: () => {
        this.routes.update((rs) => rs.filter((r) => r._id !== routeId));
        if (this.selectedRoute()?._id === routeId) {
          this.selectedRoute.set(null);
          this.clearRoute();
        }
      },
    });
  }

  private clearRoute() {
    if (this.routeLine) {
      this.scene.remove(this.routeLine);
      this.routeLine = null;
    }
  }
  openWaypointModal() {
    this.waypointForm = { name: '', type: 'normal', x: 100, y: 100 };
    this.showWaypointModal.set(true);
  }
  closeWaypointModal() {
    this.showWaypointModal.set(false);
    this.waypointForm = { name: '', type: 'normal', x: 100, y: 100 };
  }
  openObstacleModal() {
    this.obstacleForm = { name: '', type: 'circle', size: 1, x: 100, y: 100 };
    this.showObstacleModal.set(true);
  }
  closeObstacleModal() {
    this.showObstacleModal.set(false);
    this.obstacleForm = { name: '', type: 'circle', size: 1, x: 100, y: 100 };
  }

  saveWaypoint() {
    const mapId = this.map()?._id;
    if (!mapId) return;

    const x = Number(this.waypointForm.x) || 100;
    const y = Number(this.waypointForm.y) || 100;

    const collision = this.obstacles().some((obs) => {
      const ox = obs.x ?? 0;
      const oy = obs.y ?? 0;
      const os = obs.size || 1;
      const dx = x - ox;
      const dy = y - oy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = os / 2 + 2;
      return dist < minDist;
    });

    if (collision) {
      alert('Waypoint is too close to an obstacle. Move it at least 2 units away.');
      return;
    }

    this.savingWaypoint.set(true);
    this.waypointsService
      .create(mapId, {
        name: this.waypointForm.name || 'Waypoint',
        x,
        y,
        type: (this.waypointForm.type as 'start' | 'end' | 'checkpoint' | 'normal') || 'normal',
      })
      .subscribe({
        next: (r) => {
          if (r.success && r.data) {
            this.waypoints.update((wps) => [...wps, r.data!]);
            this.createWaypointMeshes();
          }
          this.closeWaypointModal();
          this.savingWaypoint.set(false);
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to create waypoint';
          alert(msg);
          this.savingWaypoint.set(false);
        },
      });
  }

  saveObstacle() {
    const mapId = this.map()?._id;
    if (!mapId) return;

    const x = Number(this.obstacleForm.x) || 100;
    const y = Number(this.obstacleForm.y) || 100;
    const size = Math.max(1, Math.min(3, Number(this.obstacleForm.size) || 1));

    const overlap = this.obstacles().some((obs) => {
      const ox = obs.x ?? 0;
      const oy = obs.y ?? 0;
      const os = obs.size || 1;
      const dx = x - ox;
      const dy = y - oy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = os / 2 + size / 2 + 1;
      return dist < minDist;
    });

    if (overlap) {
      alert('Obstacle overlaps with another obstacle. Move it further away.');
      return;
    }

    const typeMap: Record<string, string> = { circle: 'rock', rectangle: 'wall' };
    const obs: any = {
      name: this.obstacleForm.name || 'Obstacle',
      type: typeMap[this.obstacleForm.type] || 'wall',
      x,
      y,
      size,
    };
    this.savingObstacle.set(true);
    this.obstaclesService.create(mapId, obs).subscribe({
      next: (r) => {
        if (r.success && r.data) {
          this.obstacles.update((obs) => [...obs, r.data!]);
          this.createObstacleMeshes();
        }
        this.closeObstacleModal();
        this.savingObstacle.set(false);
      },
      error: (err) => {
        const msg = err?.error?.message || 'Failed to create obstacle';
        alert(msg);
        this.savingObstacle.set(false);
      },
    });
  }

  saveMap() {
    const mapId = this.map()?._id;
    if (!mapId) return;
    this.loading.set(true);
    this.mapsService
      .update(mapId, {
        name: this.map()?.name,
        waypoints: this.waypoints(),
        obstacles: this.obstacles(),
      })
      .subscribe({
        next: (r) => {
          if (r.success) alert('Saved!');
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  findOptimalRoute() {
    const mapId = this.map()?._id;
    if (!mapId) return;
    const start = this.waypoints().find((w) => w.type === 'start');
    const end = this.waypoints().find((w) => w.type === 'end');
    if (!start || !end) {
      alert('Add start and end waypoints');
      return;
    }
    this.loading.set(true);
    this.routesService
      .findOptimal(mapId, { x: start.x, y: start.y }, { x: end.x, y: end.y })
      .subscribe({
        next: (r) => {
          console.log('Route response:', r);
          if (r.success && r.data) {
            this.routes.update((rs) => [...rs, r.data!]);
            this.drawRoute(r.data.path);
          }
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Route error:', err);
          alert('Could not find route');
          this.loading.set(false);
        },
      });
  }

  toggleView() {
    this.is3D.update((v) => !v);
    this.camera.position.set(0, this.is3D() ? 400 : 500, this.is3D() ? 400 : 0.1);
    this.camera.lookAt(0, 0, 0);
  }
  toggleGrid() {
    this.showGrid.update((v) => !v);
    this.gridHelper.visible = this.showGrid();
  }
  resetCamera() {
    this.camera.position.set(0, 400, 400);
    this.camera.lookAt(0, 0, 0);
  }
  goBack() {
    this.router.navigate(['/dashboard']);
  }

  loadDemoMap() {
    const mapId = this.map()?._id;
    if (!mapId) {
      alert('Please save the map first');
      return;
    }

    this.loading.set(true);

    const demoWaypoints: Partial<Waypoint>[] = [
      { name: 'Start', type: 'start', x: 50, y: 50 },
      { name: 'Checkpoint 1', type: 'checkpoint', x: 150, y: 100 },
      { name: 'Checkpoint 2', type: 'checkpoint', x: 250, y: 150 },
      { name: 'Checkpoint 3', type: 'checkpoint', x: 350, y: 100 },
      { name: 'End', type: 'end', x: 350, y: 350 },
    ];

    const demoObstacles: Partial<Obstacle>[] = [
      { name: 'Rock 1', type: 'rock', x: 100, y: 150, size: 2 },
      { name: 'Rock 2', type: 'rock', x: 200, y: 80, size: 1.5 },
      { name: 'Wall 1', type: 'wall', x: 300, y: 200, size: 2.5 },
      { name: 'Water 1', type: 'water', x: 150, y: 250, size: 2 },
      { name: 'Rock 3', type: 'rock', x: 280, y: 300, size: 1.8 },
      { name: 'Wall 2', type: 'wall', x: 80, y: 300, size: 2 },
      { name: 'Water 2', type: 'water', x: 320, y: 50, size: 1.5 },
    ];

    let createdWaypoints = 0;
    let createdObstacles = 0;

    demoWaypoints.forEach((wp) => {
      this.waypointsService.create(mapId, wp).subscribe({
        next: (r) => {
          if (r.success && r.data) {
            this.waypoints.update((wps) => [...wps, r.data!]);
          }
          createdWaypoints++;
          if (createdWaypoints === demoWaypoints.length) {
            this.createWaypointMeshes();
          }
        },
      });
    });

    demoObstacles.forEach((obs) => {
      this.obstaclesService.create(mapId, obs).subscribe({
        next: (r) => {
          if (r.success && r.data) {
            this.obstacles.update((obsList) => [...obsList, r.data!]);
          }
          createdObstacles++;
          if (createdObstacles === demoObstacles.length) {
            this.createObstacleMeshes();
            this.loading.set(false);
          }
        },
        error: () => {
          createdObstacles++;
          if (createdObstacles === demoObstacles.length) {
            this.loading.set(false);
          }
        },
      });
    });
  }
}
