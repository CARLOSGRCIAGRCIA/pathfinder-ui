export interface Map {
  _id?: string;
  name: string;
  description?: string;
  width: number;
  height: number;
  start: { x: number; y: number };
  end: { x: number; y: number };
  creator?: string;
  createdAt?: Date;
  updatedAt?: Date;
  waypoints?: Waypoint[];
  obstacles?: Obstacle[];
}

export interface Waypoint {
  _id?: string;
  mapId?: string;
  name: string;
  x: number;
  y: number;
  type?: 'start' | 'end' | 'checkpoint' | 'normal';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Obstacle {
  _id?: string;
  mapId?: string;
  name: string;
  x?: number;
  y?: number;
  size?: number;
  type: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Route {
  _id?: string;
  mapId: string;
  name?: string;
  path: Array<{ x: number; y: number }>;
  distance: number;
  createdBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ApiKey {
  _id?: string;
  key: string;
  name: string;
  userId: string;
  permissions: string[];
  expiresAt?: Date;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Analytics {
  totalRequests: number;
  activeUsers: number;
  apiKeysUsed: number;
  averageResponseTime: number;
  requestsByEndpoint: { [key: string]: number };
  requestsByDate: { [key: string]: number };
}
