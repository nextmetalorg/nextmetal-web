
import { ApiResponse } from '@/types';
import { API_BASE_URL } from '@/config/env';

class ApiClient {
  private baseUrl: string;
  private authToken: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  setAuthToken(token: string | null) {
    this.authToken = token;
  }

  private parseResponse<T>(status: number, text: string, contentType: string | null): ApiResponse<T> {
    if (contentType && contentType.includes('application/json')) {
      try {
        const data = JSON.parse(text);
        if (status >= 200 && status < 300) {
          return { success: true, data };
        }
        return {
          success: false,
          error: {
            message: data.error || data.message || 'An error occurred',
            status,
            code: data.code,
          },
        };
      } catch {
        return {
          success: false,
          error: { message: 'Invalid JSON response', status },
        };
      }
    }

    if (status >= 200 && status < 300) {
      return { success: true, data: text as unknown as T };
    }
    return {
      success: false,
      error: { message: `Server error: ${status}`, status },
    };
  }

  async get<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('GET', endpoint, undefined, options);
  }

  async post<T>(endpoint: string, data?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('POST', endpoint, data, options);
  }

  async delete<T>(endpoint: string, data?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', endpoint, data, options);
  }

  private request<T>(
    method: string,
    endpoint: string,
    data?: any,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, `${this.baseUrl}${endpoint}`);
      xhr.withCredentials = true;

      // Only set Content-Type if there is a body (for GET, don't set)
      if (method !== 'GET' && method !== 'HEAD') {
        xhr.setRequestHeader('Content-Type', 'application/json');
      }

      if (this.authToken) {
        xhr.setRequestHeader('Authorization', `Bearer ${this.authToken}`);
      }

      if (options?.headers) {
        Object.entries(options.headers).forEach(([key, value]) => {
          if (value !== undefined) {
            xhr.setRequestHeader(key, String(value));
          }
        });
      }

      xhr.onerror = () => {
        resolve({ success: false, error: { message: 'Network error' } });
      };

      xhr.onload = () => {
        const contentType = xhr.getResponseHeader('Content-Type');
        resolve(this.parseResponse<T>(xhr.status, xhr.responseText, contentType));
      };

      // Only send a body for methods that support it
      if (method === 'GET' || method === 'HEAD') {
        xhr.send();
      } else {
        xhr.send(data ? JSON.stringify(data) : undefined);
      }
    });
  }
}

export const apiClient = new ApiClient();
export { ApiClient };
