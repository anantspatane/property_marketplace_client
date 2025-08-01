// src/types/index.ts
import { Timestamp } from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';

export interface User extends FirebaseUser {
  address?: string;
  phone?: string;
}

export interface PropertyOwner {
  uid: string;
  displayName: string | null;
  email: string | null;
  phone?: string;
  photoURL?: string;
}

export interface PropertyCoordinates {
  lat: number;
  lng: number;
}

export interface Property {
  id: string;
  name: string;
  type: string;
  price: number;
  location: string;
  description: string;
  images: string[];
  image?: string; // For backward compatibility
  owner: PropertyOwner;
  isOwnProperty: boolean;
  coordinates?: PropertyCoordinates;
  createdAt: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface PropertyFormData {
  name: string;
  type: string;
  price: string | number;
  location: string;
  description: string;
  ownerName: string;
  ownerPhone: string;
  latitude: string;
  longitude: string;
  images?: string[];
  coordinates?: PropertyCoordinates;
}

export interface ProfileFormData {
  displayName: string;
  address: string;
  photoURL: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  version?: string;
}

export interface ImagePreview {
  file: File;
  url: string;
  id: number;
}

export interface CloudinaryResponse {
  secure_url: string;
  public_id: string;
  [key: string]: any;
}

export type PropertyType = 
  | 'Plot' 
  | 'Shed' 
  | 'Retail Store' 
  | 'Plot Store' 
  | 'Commercial' 
  | 'Residential' 
  | 'Apartment' 
  | 'Villa' 
  | 'Office Space' 
  | 'Warehouse';

export interface FormErrors {
  [key: string]: string;
}