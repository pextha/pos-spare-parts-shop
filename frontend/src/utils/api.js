export const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const baseURL = import.meta.env.VITE_API_URL || '/api/v1';
    const response = await fetch(`${baseURL}${endpoint}`, {
      ...options,
      headers,
    });
    
    // Handle Unauthorized globally
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return { ok: false, status: 401, error: { message: 'Session expired. Please log in again.' } };
    }

    // Some routes might return 204 No Content
    if (response.status === 204) return { success: true };
    
    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    console.error('API Error:', error);
    return { ok: false, status: 500, error: { message: error.message } };
  }
};
