
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuth } from '../useAuth';

// Mock storage
vi.mock('../../utils/storage', () => ({
  setItem: vi.fn(),
  getItem: vi.fn(),
}));

// Mock fetch
global.fetch = vi.fn();

describe('useAuth', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should initialize with default states', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.authMode).toBe('login');
    expect(result.current.authLoading).toBe(false);
    expect(result.current.authSession).toBe(null);
  });

  it('should handle login successfully', async () => {
    const mockSession = { accessToken: 'test-token', user: { email: 'test@example.com' } };
    const mockLicense = { planStatus: 'active' };
    
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ session: mockSession, license: mockLicense }),
    });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login('test@example.com', 'password');
    });

    expect(result.current.authSession).toEqual(mockSession);
    expect(result.current.licenseStatus).toMatchObject({ planStatus: 'active' });
    expect(result.current.authError).toBe('');
  });

  it('should handle login failure', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Invalid credentials' }),
    });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      try {
        await result.current.login('test@example.com', 'wrong-password');
      } catch (e) {
        // ignore
      }
    });

    expect(result.current.authSession).toBe(null);
    expect(result.current.authError).toBe('Invalid credentials');
  });

  it('should handle logout', async () => {
    const { result } = renderHook(() => useAuth());

    // Manually set a session first (via internal logic mock or by calling saveAuthSession)
    act(() => {
      result.current.saveAuthSession({ accessToken: 'token' });
    });
    expect(result.current.authSession).not.toBe(null);

    act(() => {
      result.current.logout();
    });

    expect(result.current.authSession).toBe(null);
    expect(result.current.authMode).toBe('login');
  });

  it('should normalize license status correctly', () => {
    const { result } = renderHook(() => useAuth());
    
    let normalized;
    act(() => {
      normalized = result.current.saveLicenseStatus({ plan_status: 'ACTIVE' });
    });

    expect(normalized.planStatus).toBe('active');
  });
});
