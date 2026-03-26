import { Component, OnInit, signal, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MapsService } from '../../services/maps.service';
import { WaypointsService } from '../../services/waypoints.service';
import { ObstaclesService } from '../../services/obstacles.service';
import { RoutesService } from '../../services/routes.service';
import { Map, Waypoint, Obstacle } from '../../models/models';

@Component({
  selector: 'app-map-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <nav class="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-4">
            <button (click)="goBack()" class="text-gray-600 hover:text-gray-900">← Back</button>
            <h1 class="text-xl font-bold">{{ map()?.name || 'Map Editor' }}</h1>
          </div>
          <div class="flex gap-2">
            <button (click)="saveMap()" class="btn btn-primary">Save</button>
            <button (click)="findOptimalRoute()" class="btn btn-secondary">Find Route</button>
          </div>
        </div>
      </nav>

      <div class="flex flex-1">
        <div class="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
          <h3 class="font-semibold mb-4">Waypoints</h3>
          @for (wp of waypoints(); track wp._id) {
            <div
              class="p-2 mb-2 rounded cursor-pointer hover:bg-gray-100"
              [class.bg-blue-100]="selectedWaypoint()?._id === wp._id"
              (click)="selectWaypoint(wp)"
            >
              <div class="font-medium">{{ wp.name }}</div>
              <div class="text-xs text-gray-500">x: {{ wp.x }}, y: {{ wp.y }}</div>
            </div>
          }
          <button (click)="addWaypoint()" class="btn btn-secondary w-full mb-4">
            + Add Waypoint
          </button>

          <h3 class="font-semibold mb-4">Obstacles</h3>
          @for (obs of obstacles(); track obs._id) {
            <div
              class="p-2 mb-2 rounded cursor-pointer hover:bg-gray-100"
              [class.bg-red-100]="selectedObstacle()?._id === obs._id"
              (click)="selectObstacle(obs)"
            >
              <div class="font-medium">{{ obs.name }}</div>
              <div class="text-xs text-gray-500">{{ obs.type }}</div>
            </div>
          }
          <button (click)="addObstacle()" class="btn btn-secondary w-full">+ Add Obstacle</button>
        </div>

        <div class="flex-1 p-4">
          <div class="bg-white rounded-lg shadow p-4">
            <canvas
              #canvas
              width="800"
              height="600"
              class="border border-gray-300 w-full"
              (click)="onCanvasClick($event)"
              (mousedown)="onCanvasMouseDown($event)"
              (mousemove)="onCanvasMouseMove($event)"
              (mouseup)="onCanvasMouseUp($event)"
            ></canvas>
          </div>
        </div>
      </div>

      @if (showWaypointModal()) {
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-white rounded-lg p-6 w-96">
            <h3 class="text-lg font-bold mb-4">Add Waypoint</h3>
            <div class="mb-4">
              <label class="label">Name</label>
              <input [(ngModel)]="waypointForm.name" class="input" placeholder="Waypoint name" />
            </div>
            <div class="mb-4">
              <label class="label">Type</label>
              <select [(ngModel)]="waypointForm.type" class="input">
                <option value="normal">Normal</option>
                <option value="start">Start</option>
                <option value="end">End</option>
                <option value="checkpoint">Checkpoint</option>
              </select>
            </div>
            <div class="flex gap-2">
              <button (click)="saveWaypoint()" class="btn btn-primary flex-1">Save</button>
              <button (click)="closeWaypointModal()" class="btn btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      }

      @if (showObstacleModal()) {
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-white rounded-lg p-6 w-96">
            <h3 class="text-lg font-bold mb-4">Add Obstacle</h3>
            <div class="mb-4">
              <label class="label">Name</label>
              <input [(ngModel)]="obstacleForm.name" class="input" placeholder="Obstacle name" />
            </div>
            <div class="mb-4">
              <label class="label">Type</label>
              <select [(ngModel)]="obstacleForm.type" class="input">
                <option value="circle">Circle</option>
                <option value="rectangle">Rectangle</option>
              </select>
            </div>
            <div class="mb-4">
              <label class="label">Size</label>
              <input
                [(ngModel)]="obstacleForm.size"
                type="number"
                class="input"
                placeholder="Radius/Width"
              />
            </div>
            <div class="flex gap-2">
              <button (click)="saveObstacle()" class="btn btn-primary flex-1">Save</button>
              <button (click)="closeObstacleModal()" class="btn btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class MapEditorComponent implements OnInit, AfterViewInit {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  map = signal<Map | null>(null);
  waypoints = signal<Waypoint[]>([]);
  obstacles = signal<Obstacle[]>([]);
  selectedWaypoint = signal<Waypoint | null>(null);
  selectedObstacle = signal<Obstacle | null>(null);

  showWaypointModal = signal(false);
  showObstacleModal = signal(false);

  waypointForm = { name: '', type: 'normal' };
  obstacleForm = { name: '', type: 'circle', size: 30 };

  private isDragging = false;
  private dragTarget: 'waypoint' | 'obstacle' | null = null;
  private dragStartPos = { x: 0, y: 0 };
  private currentMousePos = { x: 0, y: 0 };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private mapsService: MapsService,
    private waypointsService: WaypointsService,
    private obstaclesService: ObstaclesService,
    private routesService: RoutesService,
  ) {}

  ngOnInit() {
    const mapId = this.route.snapshot.paramMap.get('id');
    if (mapId) {
      this.loadMap(mapId);
    }
  }

  ngAfterViewInit() {
    this.draw();
  }

  loadMap(id: string) {
    this.mapsService.getById(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.map.set(response.data);
          this.waypoints.set(response.data.waypoints || []);
          this.obstacles.set(response.data.obstacles || []);
          this.draw();
        }
      },
    });
  }

  draw() {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    this.obstacles().forEach((obs) => {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
      if (obs.type === 'circle') {
        ctx.beginPath();
        ctx.arc(obs.position.x, obs.position.y, obs.dimensions.radius || 30, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(
          obs.position.x - (obs.dimensions.width || 50) / 2,
          obs.position.y - (obs.dimensions.height || 50) / 2,
          obs.dimensions.width || 50,
          obs.dimensions.height || 50,
        );
      }
    });

    this.waypoints().forEach((wp) => {
      const colors: { [key: string]: string } = {
        start: '#22c55e',
        end: '#ef4444',
        checkpoint: '#eab308',
        normal: '#3b82f6',
      };
      ctx.fillStyle = colors[wp.type || 'normal'] || colors['normal'];
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'white';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(wp.name.charAt(0).toUpperCase(), wp.x, wp.y + 4);
    });
  }

  onCanvasClick(event: MouseEvent) {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const clickedWaypoint = this.waypoints().find(
      (wp) => Math.sqrt((wp.x - x) ** 2 + (wp.y - y) ** 2) < 15,
    );

    if (clickedWaypoint) {
      this.selectedWaypoint.set(clickedWaypoint);
      this.selectedObstacle.set(null);
      return;
    }

    const clickedObstacle = this.obstacles().find((obs) => {
      if (obs.type === 'circle') {
        return (
          Math.sqrt((obs.position.x - x) ** 2 + (obs.position.y - y) ** 2) <
          (obs.dimensions.radius || 30)
        );
      } else {
        const w = obs.dimensions.width || 50;
        const h = obs.dimensions.height || 50;
        return (
          x >= obs.position.x - w / 2 &&
          x <= obs.position.x + w / 2 &&
          y >= obs.position.y - h / 2 &&
          y <= obs.position.y + h / 2
        );
      }
    });

    if (clickedObstacle) {
      this.selectedObstacle.set(clickedObstacle);
      this.selectedWaypoint.set(null);
    }
  }

  onCanvasMouseDown(event: MouseEvent) {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const clickedWaypoint = this.waypoints().find(
      (wp) => Math.sqrt((wp.x - x) ** 2 + (wp.y - y) ** 2) < 15,
    );

    if (clickedWaypoint) {
      this.isDragging = true;
      this.dragTarget = 'waypoint';
      this.dragStartPos = { x, y };
      return;
    }
  }

  onCanvasMouseMove(event: MouseEvent) {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.currentMousePos = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    if (this.isDragging && this.dragTarget === 'waypoint' && this.selectedWaypoint()) {
      const wp = this.selectedWaypoint()!;
      wp.x = this.currentMousePos.x;
      wp.y = this.currentMousePos.y;
      this.waypoints.update((wps) => [...wps]);
      this.draw();
    }
  }

  onCanvasMouseUp(event: MouseEvent) {
    if (this.isDragging && this.selectedWaypoint()) {
      const wp = this.selectedWaypoint()!;
      this.waypointsService.update(wp._id!, { x: wp.x, y: wp.y }).subscribe();
    }
    this.isDragging = false;
    this.dragTarget = null;
  }

  addWaypoint() {
    this.showWaypointModal.set(true);
  }

  closeWaypointModal() {
    this.showWaypointModal.set(false);
    this.waypointForm = { name: '', type: 'normal' };
  }

  saveWaypoint() {
    const mapId = this.map()?._id;
    if (!mapId) return;

    this.waypointsService
      .create(mapId, {
        name: this.waypointForm.name,
        x: 400,
        y: 300,
        type: this.waypointForm.type as any,
      })
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.waypoints.update((wps) => [...wps, response.data!]);
            this.draw();
          }
          this.closeWaypointModal();
        },
      });
  }

  addObstacle() {
    this.showObstacleModal.set(true);
  }

  closeObstacleModal() {
    this.showObstacleModal.set(false);
    this.obstacleForm = { name: '', type: 'circle', size: 30 };
  }

  saveObstacle() {
    const mapId = this.map()?._id;
    if (!mapId) return;

    const obstacle: any = {
      name: this.obstacleForm.name,
      type: this.obstacleForm.type,
      position: { x: 400, y: 300 },
      dimensions: {},
    };

    if (this.obstacleForm.type === 'circle') {
      obstacle.dimensions.radius = this.obstacleForm.size;
    } else {
      obstacle.dimensions.width = this.obstacleForm.size;
      obstacle.dimensions.height = this.obstacleForm.size;
    }

    this.obstaclesService.create(mapId, obstacle).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.obstacles.update((obs) => [...obs, response.data!]);
          this.draw();
        }
        this.closeObstacleModal();
      },
    });
  }

  selectWaypoint(wp: Waypoint) {
    this.selectedWaypoint.set(wp);
    this.selectedObstacle.set(null);
  }

  selectObstacle(obs: Obstacle) {
    this.selectedObstacle.set(obs);
    this.selectedWaypoint.set(null);
  }

  saveMap() {
    const mapId = this.map()?._id;
    if (!mapId) return;

    this.mapsService
      .update(mapId, {
        name: this.map()?.name,
        waypoints: this.waypoints(),
        obstacles: this.obstacles(),
      })
      .subscribe({
        next: (response) => {
          if (response.success) {
            alert('Map saved!');
          }
        },
      });
  }

  findOptimalRoute() {
    const mapId = this.map()?._id;
    if (!mapId) return;

    const startWp = this.waypoints().find((wp) => wp.type === 'start');
    const endWp = this.waypoints().find((wp) => wp.type === 'end');

    if (!startWp || !endWp) {
      alert('Please add a start and end waypoint');
      return;
    }

    this.routesService.findOptimal(mapId, startWp._id!, endWp._id!).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.drawRoute(response.data.path);
        }
      },
      error: () => {
        alert('Could not find optimal route');
      },
    });
  }

  drawRoute(path: Array<{ x: number; y: number }>) {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();

    if (path.length > 0) {
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
      }
    }

    ctx.stroke();
    ctx.setLineDash([]);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
