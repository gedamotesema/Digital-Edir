import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuth } from '../../../src/hooks/useAuth';

// Mock the API client
vi.mock('../../../src/api/client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('useAuth Hook', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should initialize with no user', () => {
    const { result } = renderHook(() => useAuth());
    
    expect(result.current.user).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should login successfully', async () => {
    const { result } = renderHook(() => useAuth());
    
    const mockUser = {
      id: 'user-id',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
    };

    const { post } = await import('../../../src/api/client');
    (post as any).mockResolvedValue({
      data: {
        user: mockUser,
        token: 'test-token',
      },
    });

    await act(async () => {
      await result.current.login('test@example.com', 'password123');
    });

    await waitFor(() => {
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  it('should handle login error', async () => {
    const { result } = renderHook(() => useAuth());

    const { post } = await import('../../../src/api/client');
    (post as any).mockRejectedValue({
      response: { data: { error: 'Invalid credentials' } },
    });

    await act(async () => {
      try {
        await result.current.login('test@example.com', 'wrongpassword');
      } catch (error) {
        // Expected to throw
      }
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should logout user', async () => {
    const { result } = renderHook(() => useAuth());
    
    // First login
    const mockUser = { id: 'user-id', email: 'test@example.com' };
    const { post } = await import('../../../src/api/client');
    (post as any).mockResolvedValue({
      data: { user: mockUser, token: 'test-token' },
    });

    await act(async () => {
      await result.current.login('test@example.com', 'password123');
    });

    // Then logout
    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.removeItem).toHaveBeenCalledWith('token');
  });

  it('should load user from localStorage on mount', async () => {
    const mockUser = { id: 'user-id', email: 'test@example.com' };
    (localStorage.getItem as any).mockReturnValue('test-token');

    const { get } = await import('../../../src/api/client');
    (get as any).mockResolvedValue({
      data: { user: mockUser },
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.user).toEqual(mockUser);
    });
  });
});
