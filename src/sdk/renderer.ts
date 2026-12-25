import type { RendererBackend, RendererCapabilities, RendererPreference } from './types';

interface GPUAdapterLike {
  name?: string;
}

interface GPULike {
  requestAdapter: () => Promise<GPUAdapterLike | null>;
}

export function detectWebGLSupport(): { webgl2: boolean; webgl: boolean } {
  if (typeof document === 'undefined') {
    return { webgl2: false, webgl: false };
  }

  try {
    const canvas = document.createElement('canvas');
    const webgl2 = Boolean(canvas.getContext('webgl2'));
    const webgl =
      webgl2 ||
      Boolean(
        canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'),
      );
    return { webgl2, webgl };
  } catch {
    return { webgl2: false, webgl: false };
  }
}

export async function detectWebGPUSupport(): Promise<{
  supported: boolean;
  adapterName: string | null;
}> {
  if (typeof navigator === 'undefined') {
    return { supported: false, adapterName: null };
  }

  const gpu = (navigator as Navigator & { gpu?: GPULike }).gpu;
  if (!gpu || typeof gpu.requestAdapter !== 'function') {
    return { supported: false, adapterName: null };
  }

  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) {
      return { supported: false, adapterName: null };
    }
    return {
      supported: true,
      adapterName: typeof adapter.name === 'string' ? adapter.name : null,
    };
  } catch {
    return { supported: false, adapterName: null };
  }
}

export function resolveRendererBackend(
  preference: RendererPreference,
  webgpuSupported: boolean,
  webglSupported: boolean,
): { backend: RendererBackend; fallbackReason: string | null } {
  if (preference === 'webgl') {
    if (webglSupported) {
      return { backend: 'webgl', fallbackReason: 'manual-webgl' };
    }
    return { backend: 'none', fallbackReason: 'webgl-unavailable' };
  }

  if (preference === 'webgpu') {
    if (webgpuSupported) {
      return { backend: 'webgpu', fallbackReason: null };
    }
    if (webglSupported) {
      return { backend: 'webgl', fallbackReason: 'webgpu-unavailable-fallback-webgl' };
    }
    return { backend: 'none', fallbackReason: 'no-gpu-backend' };
  }

  // auto
  if (webgpuSupported) {
    return { backend: 'webgpu', fallbackReason: null };
  }
  if (webglSupported) {
    return { backend: 'webgl', fallbackReason: 'auto-fallback-webgl' };
  }
  return { backend: 'none', fallbackReason: 'no-gpu-backend' };
}

export async function detectRendererCapabilities(
  preference: RendererPreference = 'auto',
): Promise<RendererCapabilities> {
  const { webgl2, webgl } = detectWebGLSupport();
  const webgpu = await detectWebGPUSupport();
  const resolved = resolveRendererBackend(preference, webgpu.supported, webgl);

  return {
    webgpuSupported: webgpu.supported,
    webgl2Supported: webgl2,
    webglSupported: webgl,
    activeBackend: resolved.backend,
    fallbackReason: resolved.fallbackReason,
    adapterName: webgpu.adapterName,
  };
}
