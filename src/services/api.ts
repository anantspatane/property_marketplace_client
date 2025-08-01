// src/services/api.ts
import { auth } from '../firebase';
import { Property, PropertyFormData, ProfileFormData, User, HealthCheckResponse } from '../types';

const API_BASE_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface ApiError {
  message: string;
  code?: string;
}

// Helper function to get auth token
const getAuthToken = async (): Promise<string> => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User not authenticated');
  }
  
  try {
    // Wait a bit to ensure the user token is ready
    await new Promise(resolve => setTimeout(resolve, 100));
    const token = await user.getIdToken();
    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    throw new Error('Failed to get authentication token');
  }
};

// Helper function to make authenticated API calls
const makeAuthenticatedRequest = async <T = any>(
  url: string, 
  options: RequestInit = {}
): Promise<T> => {
  try {
    const token = await getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      let errorData: ApiError;
      try {
        errorData = JSON.parse(errorText);
      } catch (parseError) {
        errorData = { message: errorText || 'Unknown error' };
      }
      
      // Handle token expiration with retry
      if (response.status === 401 && errorData.code === 'TOKEN_EXPIRED') {
        const user = auth.currentUser;
        if (user) {
          const newToken = await user.getIdToken(true); // Force refresh
          const retryResponse = await fetch(`${API_BASE_URL}${url}`, {
            ...options,
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${newToken}`,
              ...options.headers,
            },
          });
          
          if (!retryResponse.ok) {
            const retryErrorText = await retryResponse.text();
            let retryErrorData: ApiError;
            try {
              retryErrorData = JSON.parse(retryErrorText);
            } catch (parseError) {
              retryErrorData = { message: retryErrorText || 'Unknown error' };
            }
            throw new Error(retryErrorData.message || 'API request failed after retry');
          }
          
          return retryResponse.json();
        }
      }
      
      throw new Error(errorData.message || `HTTP ${response.status}: ${errorText}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
};

export const api = {
  // Get all properties (or user's properties if myProperties=true)
  getProperties: async (myProperties: boolean = false): Promise<Property[]> => {
    const queryParam = myProperties ? '?myProperties=true' : '';
    return makeAuthenticatedRequest<Property[]>(`/api/properties${queryParam}`);
  },

  // Get current user's profile
  getUserProfile: async (): Promise<User> => {
    return makeAuthenticatedRequest<User>('/api/users/profile');
  },

  // Update user's profile
  updateUserProfile: async (profileData: ProfileFormData): Promise<User> => {
    return makeAuthenticatedRequest<User>('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  // Create a new property
  createProperty: async (propertyData: PropertyFormData): Promise<Property> => {
    return makeAuthenticatedRequest<Property>('/api/properties', {
      method: 'POST',
      body: JSON.stringify(propertyData),
    });
  },

  // Get a specific property
  getProperty: async (id: string): Promise<Property> => {
    return makeAuthenticatedRequest<Property>(`/api/properties/${id}`);
  },

  // Update a property
  updateProperty: async (id: string, propertyData: Partial<PropertyFormData>): Promise<Property> => {
    return makeAuthenticatedRequest<Property>(`/api/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(propertyData),
    });
  },

  // Delete a property
  deleteProperty: async (id: string): Promise<{ success: boolean; message: string }> => {
    return makeAuthenticatedRequest<{ success: boolean; message: string }>(`/api/properties/${id}`, {
      method: 'DELETE',
    });
  },

  // Get properties by specific user
  getUserProperties: async (userId: string): Promise<Property[]> => {
    return makeAuthenticatedRequest<Property[]>(`/api/properties/user/${userId}`);
  },

  // Health check
  healthCheck: async (): Promise<HealthCheckResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return response.json();
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }
};