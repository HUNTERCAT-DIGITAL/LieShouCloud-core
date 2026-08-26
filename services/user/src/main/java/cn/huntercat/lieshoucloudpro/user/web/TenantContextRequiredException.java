package cn.huntercat.lieshoucloudpro.user.web;

/**
 * 强制租户上下文缺失/非法（ADR-0025 强租户模式）.
 *
 * <p>由 {@link TenantContext#requireTenant(String)} 抛出，服务侧 @RestControllerAdvice 捕获 → 401
 * TENANT_CONTEXT_REQUIRED。跨服务复用（finance 等强租户服务）——自 finance/iot 各自同名异常下沉。
 */
public class TenantContextRequiredException extends RuntimeException {

  public TenantContextRequiredException() {
    super("X-Tenant-Id header is required for tenant-scoped business endpoints");
  }

  public TenantContextRequiredException(String message) {
    super(message);
  }
}
