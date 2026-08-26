import { afterEach, describe, expect, it, vi } from 'vitest';

import { resolveApiBase, readEdition, readEnv } from './runtime';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('readEnv（跨构建工具前缀探测）', () => {
  it('vite 前缀', () => {
    vi.stubEnv('VITE_API_BASE', 'https://v.example.com');
    expect(readEnv('API_BASE')).toBe('https://v.example.com');
  });

  it('taro 前缀', () => {
    vi.stubEnv('TARO_APP_API_BASE', 'https://t.example.com');
    expect(readEnv('API_BASE')).toBe('https://t.example.com');
  });

  it('expo 前缀', () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE', 'https://e.example.com');
    expect(readEnv('API_BASE')).toBe('https://e.example.com');
  });

  it('无前缀', () => {
    vi.stubEnv('API_BASE', 'https://n.example.com');
    expect(readEnv('API_BASE')).toBe('https://n.example.com');
  });

  it('未配置 → undefined', () => {
    expect(readEnv('NOT_EXISTS_KEY')).toBeUndefined();
  });
});

describe('resolveApiBase', () => {
  it('env 优先', () => {
    vi.stubEnv('TARO_APP_API_BASE', 'https://env.example.com');
    expect(resolveApiBase({ defaultBase: 'https://default.example.com', tool: 'taro' })).toBe(
      'https://env.example.com',
    );
  });

  it('未配置回落 defaultBase', () => {
    expect(resolveApiBase({ defaultBase: 'https://default.example.com' })).toBe(
      'https://default.example.com',
    );
  });

  it('缺省空串（同源）', () => {
    expect(resolveApiBase()).toBe('');
  });
});

describe('readEdition', () => {
  it('VITE_EDITION', () => {
    vi.stubEnv('VITE_EDITION', 'legalmind');
    expect(readEdition()).toBe('legalmind');
  });
});
