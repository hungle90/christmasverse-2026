import { describe, expect, it } from 'vitest';
import { resolveRendererBackend } from './renderer';

describe('resolveRendererBackend', () => {
  it('selects webgpu in auto mode when supported', () => {
    expect(resolveRendererBackend('auto', true, true)).toEqual({
      backend: 'webgpu',
      fallbackReason: null,
    });
  });

  it('falls back to webgl in auto mode when webgpu is unavailable', () => {
    expect(resolveRendererBackend('auto', false, true)).toEqual({
      backend: 'webgl',
      fallbackReason: 'auto-fallback-webgl',
    });
  });

  it('falls back to none when no GPU backend is available', () => {
    expect(resolveRendererBackend('auto', false, false)).toEqual({
      backend: 'none',
      fallbackReason: 'no-gpu-backend',
    });
  });

  it('respects manual webgl override even when webgpu is supported', () => {
    expect(resolveRendererBackend('webgl', true, true)).toEqual({
      backend: 'webgl',
      fallbackReason: 'manual-webgl',
    });
  });

  it('falls back to webgl when user prefers webgpu on unsupported browser', () => {
    expect(resolveRendererBackend('webgpu', false, true)).toEqual({
      backend: 'webgl',
      fallbackReason: 'webgpu-unavailable-fallback-webgl',
    });
  });
});
