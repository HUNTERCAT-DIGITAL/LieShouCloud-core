package cn.huntercat.lieshoucloudpro.user.web;

/**
 * 租户/用户上下文解析工具（gateway 注入的 X-Tenant-Id / X-User-Id header → Long）.
 *
 * <p>各 Controller 共用：header 缺失/空白/非法 → {@code null}（= 平台上下文，由业务规则决定是否拒绝）。 自 RoleController /
 * TenantController / TenantAccessController / TenantGrantController / UserController 的重复 {@code
 * parseLong} 下沉（同 UserService 下沉先例）。
 *
 * <p>跨服务复用：finance 等强租户模式（ADR-0025）服务用 {@link #requireTenant(String)}（缺失/非法 → {@link
 * TenantContextRequiredException} → 401）与 HDR_* 常量。
 */
public final class TenantContext {

  /** gateway 注入的租户 header（X-Tenant-Id，JWT tid） */
  public static final String HDR_TENANT_ID = "X-Tenant-Id";

  /** gateway 注入的用户 header（X-User-Id，JWT uid） */
  public static final String HDR_USER_ID = "X-User-Id";

  private TenantContext() {}

  /** 解析 Long header（X-Tenant-Id / X-User-Id）；null/空白/非法 → null */
  public static Long parseLong(String value) {
    if (value == null || value.isBlank()) return null;
    try {
      return Long.parseLong(value.trim());
    } catch (NumberFormatException e) {
      return null;
    }
  }

  /**
   * 强制租户上下文（ADR-0025 强租户模式）：缺失/空白/非法 → {@link TenantContextRequiredException}（→ 401）。
   *
   * <p>用于业务端点必须知晓租户的场景（跨租户访问由业务侧按 404 处理）。
   */
  public static long requireTenant(String tenantHeader) {
    Long tid = parseLong(tenantHeader);
    if (tid == null) {
      throw new TenantContextRequiredException();
    }
    return tid;
  }
}
