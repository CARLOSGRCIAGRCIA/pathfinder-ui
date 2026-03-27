import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket: Socket | null = null;
  connected = signal(false);

  connect() {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      console.log('[Socket] No token for connection');
      return;
    }

    if (this.socket?.connected) {
      console.log('[Socket] Already connected');
      return;
    }

    console.log('[Socket] Connecting...');
    this.socket = io(environment.socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      forceNew: true,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket?.id);
      this.connected.set(true);
    });

    this.socket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
      this.connected.set(false);
    });

    this.socket.on('connect_error', (err: any) => {
      console.log('[Socket] Error:', err.message);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected.set(false);
    }
  }

  joinMap(mapId: string) {
    this.socket?.emit('join-map', mapId);
  }

  leaveMap(mapId: string) {
    this.socket?.emit('leave-map', mapId);
  }

  onMapCreated(callback: (data: any) => void) {
    this.socket?.on('map:created', callback);
  }

  onMapUpdated(callback: (data: any) => void) {
    this.socket?.on('map:updated', callback);
  }

  onMapDeleted(callback: (data: any) => void) {
    this.socket?.on('map:deleted', callback);
  }

  onWaypointCreated(callback: (data: any) => void) {
    this.socket?.on('waypoint:created', callback);
  }

  onWaypointUpdated(callback: (data: any) => void) {
    this.socket?.on('waypoint:updated', callback);
  }

  onWaypointDeleted(callback: (data: any) => void) {
    this.socket?.on('waypoint:deleted', callback);
  }

  onObstacleCreated(callback: (data: any) => void) {
    this.socket?.on('obstacle:created', callback);
  }

  onObstacleUpdated(callback: (data: any) => void) {
    this.socket?.on('obstacle:updated', callback);
  }

  onObstacleDeleted(callback: (data: any) => void) {
    this.socket?.on('obstacle:deleted', callback);
  }

  onRouteCreated(callback: (data: any) => void) {
    this.socket?.on('route:created', callback);
  }

  onRouteDeleted(callback: (data: any) => void) {
    this.socket?.on('route:deleted', callback);
  }

  removeAllListeners() {
    this.socket?.removeAllListeners();
  }
}
