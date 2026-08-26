-- ============================================================
-- V13 · 行业角色体系（edu/legal/iot · 行业 app 移动端）
--
-- 行业角色对齐行业 app（edu-mobile/legal-mobile/iot-mobile）的角色规划：
--   教育（B2B2C）：EDU_STUDENT / EDU_PARENT / EDU_TEACHER
--   法律：LEGAL_LAWYER / LEGAL_ASSISTANT
--   物联网：IOT_OPERATOR / IOT_CUSTOMER
--
-- 权限点复用/新增：
--   复用已有：legal:use（V10）、iot:monitor / iot:config（V10）
--   新增：edu:use / edu:parent / edu:teacher / legal:lawyer / legal:assistant
--
-- 与前端 workbench/RouteGuard 的角色码一致（@lieshoucloud/industry-* 包）。
-- 系统内置角色（is_system=true）不可删除；行业角色由迁移 seed，管理端可分配。
-- ============================================================

-- 行业权限点
INSERT INTO permissions (code, name, scope, description, is_system) VALUES
  ('edu:use',        '教育域使用',   'TENANT', '课程/课时（教育行业版 · ADR-0045/46/47）', true),
  ('edu:parent',     '家长专属',     'TENANT', '孩子/进度（家长端）',                     true),
  ('edu:teacher',    '老师专属',     'TENANT', '课表/签到（老师端）',                     true),
  ('legal:lawyer',   '律师专属',     'TENANT', '日程/计时/计费（律师端）',                true),
  ('legal:assistant','助理专属',     'TENANT', '案件协作/文书（助理端）',                 true);

-- 行业角色
INSERT INTO roles (code, name, scope, description, is_system) VALUES
  ('EDU_STUDENT',    '学生',   'TENANT', '学生端：课程/课时',              true),
  ('EDU_PARENT',     '家长',   'TENANT', '家长端：孩子/进度/课程/师资',    true),
  ('EDU_TEACHER',    '老师',   'TENANT', '老师端：课表/签到/师资',         true),
  ('LEGAL_LAWYER',   '律师',   'TENANT', '律师端：案件/日程/计时/计费',    true),
  ('LEGAL_ASSISTANT','助理',   'TENANT', '助理端：案件协作/文书',          true),
  ('IOT_OPERATOR',   '运维值班','TENANT', '运维端：设备/拓扑/规则/告警',    true),
  ('IOT_CUSTOMER',   '客户',   'TENANT', '客户看板：总览/告警只读',         true);

-- 角色-权限矩阵（条件 JOIN：权限/角色不存在时该行自然跳过，幂等）
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE (r.code = 'EDU_STUDENT'  AND p.code IN ('edu:use'))
   OR (r.code = 'EDU_PARENT'   AND p.code IN ('edu:use', 'edu:parent'))
   OR (r.code = 'EDU_TEACHER'  AND p.code IN ('edu:use', 'edu:teacher'))
   OR (r.code = 'LEGAL_LAWYER' AND p.code IN ('legal:use', 'legal:lawyer'))
   OR (r.code = 'LEGAL_ASSISTANT' AND p.code IN ('legal:use', 'legal:assistant'))
   OR (r.code = 'IOT_OPERATOR' AND p.code IN ('iot:config', 'iot:monitor'))
   OR (r.code = 'IOT_CUSTOMER' AND p.code IN ('iot:monitor'));
