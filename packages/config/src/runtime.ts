/**
 * @lieshoucloud/config 运行时常量（L0-3 · 2026-09 · Bottom-Up）.
 *
 * 环境变量 / API base / 租户常量统一出口，消除各端各自解析：
 *  - admin-web: VITE_API_BASE_URL
 *  - desktop:   (硬编码 localhost) → resolveApiBase
 *  - mini-program: TARO_APP_API_BASE + h5 特判
 *  - mobile:    EXPO_PUBLIC_API_BASE
 *
 * 环境变量读取：按构建工具前缀探测（vite=VITE_ / taro=TARO_APP_ / expo=EXPO_PUBLIC_ / node=无前缀）。
 */

export type RuntimeTool = 'vite' | 'taro' | 'expo' | 'node';

const PREFIX: Record<RuntimeTool, string> = {
  vite: 'VITE_',
  taro: 'TARO_APP_',
  expo: 'EXPO_PUBLIC_',
  node: '',
};

/** import.meta.env（Vite/Expo 编译期注入）的安全读取，避免依赖 vite/client 类型 */
function metaEnv(): Record<string, unknown> | undefined {
  return (import.meta as { env?: Record<string, unknown> }).env;
}

/**
 * 读取环境变量：按构建工具前缀探测（未指定 tool 则遍历常见前缀）。
 * 优先 import.meta.env（编译期注入），回落 process.env。
 */
export function readEnv(key: string, tool?: RuntimeTool): string | undefined {
  const prefixes = tool ? [PREFIX[tool]] : [PREFIX.vite, PREFIX.taro, PREFIX.expo, ''];
  for (const p of prefixes) {
    const name = p + key;
    const meta = metaEnv();
    const v = meta?.[name] ?? (process.env[name] as string | undefined);
    if (typeof v === 'string' && v) return v;
  }
  return undefined;
}

/**
 * API 网关基址解析（统一出口）：
 * 环境变量 <key>（缺省 API_BASE，如 VITE_API_BASE_URL / TARO_APP_API_BASE / EXPO_PUBLIC_API_BASE）
 * → 未配置回落 defaultBase → 空串（同源）。
 */
export function resolveApiBase(opts?: {
  key?: string;
  defaultBase?: string;
  tool?: RuntimeTool;
}): string {
  const key = opts?.key ?? 'API_BASE';
  return readEnv(key, opts?.tool) ?? opts?.defaultBase ?? '';
}

/** 部署版别/客户（VITE_EDITION / TARO_APP_EDITION / EXPO_PUBLIC_EDITION） */
export function readEdition(): string | undefined {
  return readEnv('EDITION');
}

/** 租户常量（缺省编码；各端登录响应 tenantCode 为准） */
export const DEFAULT_TENANT_CODE = 'jxlkas';

/** 各环境默认网关（dev 沙箱；生产由部署注入覆盖） */
export const DEFAULT_API_BASES: Record<'dev' | 'prod', string> = {
  dev: 'https://dev.lieshoucloud.huntercat.cn',
  prod: '',
};
