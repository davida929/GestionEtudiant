export interface Student {
  _id?: string;
  name: string;
  email: string;
  age: number;
  grade: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Prof {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  prof: Prof;
}