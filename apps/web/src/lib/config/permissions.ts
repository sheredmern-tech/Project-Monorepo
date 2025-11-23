/**
 * RBAC Permission System
 * Defines granular permissions for each role across all resources
 */

import { UserRole } from "@/types/enums";

// ============================================================================
// Permission Types
// ============================================================================

export enum Resource {
  KLIEN = "klien",
  PERKARA = "perkara",
  TUGAS = "tugas",
  DOKUMEN = "dokumen",
  SIDANG = "sidang",
  KONFLIK = "konflik",
  TIM = "tim",
  LAPORAN = "laporan",
  PENGATURAN = "pengaturan",
  USERS = "users",
  INBOX = "inbox",
}

export enum Action {
  CREATE = "create",
  READ = "read",
  UPDATE = "update",
  DELETE = "delete",
  EXPORT = "export",
  IMPORT = "import",
  ASSIGN = "assign",
  DOWNLOAD = "download",
  UPLOAD = "upload",
  MANAGE = "manage", // Full CRUD + special actions
  APPROVE = "approve", // For inbox approve/reject
  ARCHIVE = "archive", // For inbox archive
}

export type Permission = `${Resource}:${Action}`;

// ============================================================================
// Permission Matrix - Defines what each role can do
// ============================================================================

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  // ADMIN: Full access to everything
  [UserRole.ADMIN]: [
    // Klien
    "klien:create",
    "klien:read",
    "klien:update",
    "klien:delete",
    "klien:export",
    "klien:import",
    // Perkara
    "perkara:create",
    "perkara:read",
    "perkara:update",
    "perkara:delete",
    "perkara:export",
    "perkara:assign",
    // Tugas
    "tugas:create",
    "tugas:read",
    "tugas:update",
    "tugas:delete",
    "tugas:assign",
    // Dokumen
    "dokumen:create",
    "dokumen:read",
    "dokumen:update",
    "dokumen:delete",
    "dokumen:upload",
    "dokumen:download",
    "dokumen:export",
    // Sidang
    "sidang:create",
    "sidang:read",
    "sidang:update",
    "sidang:delete",
    "sidang:export",
    // Konflik
    "konflik:create",
    "konflik:read",
    "konflik:update",
    "konflik:delete",
    // Tim
    "tim:create",
    "tim:read",
    "tim:update",
    "tim:delete",
    "tim:manage",
    // Laporan
    "laporan:read",
    "laporan:export",
    "laporan:create",
    // Pengaturan
    "pengaturan:read",
    "pengaturan:update",
    "pengaturan:manage",
    // Users - LIMITED compared to ADMIN
    "users:read", // Can view users only
    // No create/update/delete/import - ADMIN only
    // Inbox
    "inbox:read",
    "inbox:update",
    "inbox:approve",
    "inbox:archive",
    "inbox:manage",
  ],

  // PARTNER: Senior partner - Full case/client access + financial visibility
  // Note: Cannot manage system users (that's ADMIN only)
  [UserRole.PARTNER]: [
    // Klien
    "klien:create",
    "klien:read",
    "klien:update",
    "klien:delete",
    "klien:export",
    "klien:import",
    // Perkara
    "perkara:create",
    "perkara:read",
    "perkara:update",
    "perkara:delete",
    "perkara:export",
    "perkara:assign",
    // Tugas
    "tugas:create",
    "tugas:read",
    "tugas:update",
    "tugas:delete",
    "tugas:assign",
    // Dokumen
    "dokumen:create",
    "dokumen:read",
    "dokumen:update",
    "dokumen:delete",
    "dokumen:upload",
    "dokumen:download",
    "dokumen:export",
    // Sidang
    "sidang:create",
    "sidang:read",
    "sidang:update",
    "sidang:delete",
    "sidang:export",
    // Konflik
    "konflik:create",
    "konflik:read",
    "konflik:update",
    "konflik:delete",
    // Tim
    "tim:create",
    "tim:read",
    "tim:update",
    "tim:delete",
    "tim:manage",
    // Laporan
    "laporan:read",
    "laporan:export",
    "laporan:create",
    // Pengaturan
    "pengaturan:read",
    "pengaturan:update",
    "pengaturan:manage",
    // Users - ADMIN ONLY (no user management permissions for PARTNER)
    // Inbox
    "inbox:read",
    "inbox:update",
    "inbox:approve",
    "inbox:archive",
    "inbox:manage",
  ],

  // ADVOKAT (Lawyer): Can manage cases, clients, and documents
  // Note: Can VIEW financial data but cannot edit
  [UserRole.ADVOKAT]: [
    // Klien
    "klien:create",
    "klien:read",
    "klien:update",
    "klien:export",
    // No delete for clients
    // Perkara
    "perkara:create",
    "perkara:read",
    "perkara:update",
    // "perkara:delete", // ❌ REMOVED - Only ADMIN can delete cases
    "perkara:export",
    "perkara:assign",
    // Tugas
    "tugas:create",
    "tugas:read",
    "tugas:update",
    "tugas:delete",
    "tugas:assign",
    // Dokumen
    "dokumen:create",
    "dokumen:read",
    "dokumen:update",
    "dokumen:delete",
    "dokumen:upload",
    "dokumen:download",
    "dokumen:export",
    // Sidang
    "sidang:create",
    "sidang:read",
    "sidang:update",
    "sidang:delete",
    "sidang:export",
    // Konflik
    "konflik:create",
    "konflik:read",
    "konflik:update",
    // Tim
    "tim:read",
    "tim:update", // Can update team assignments (tim-perkara, NOT user management)
    // Laporan - ❌ REMOVED: Laporan contains GLOBAL firm-wide financial data
    // ADVOKAT should NOT see total revenue, all cases fees, firm-wide metrics
    // This is sensitive business intelligence reserved for management (ADMIN/PARTNER)
    // Pengaturan
    "pengaturan:read",
    // Inbox
    "inbox:read",
    "inbox:update",
    "inbox:approve",
    "inbox:archive",
  ],

  // PARALEGAL: Can do data entry and support tasks
  [UserRole.PARALEGAL]: [
    // Klien
    "klien:create", // Can create new clients
    "klien:read",
    "klien:update", // Can update client info
    // No delete
    // Perkara
    "perkara:read",
    "perkara:update", // Can update existing cases
    // No create/delete - cannot create NEW cases
    // Tugas
    "tugas:create", // Can create tasks
    "tugas:read",
    "tugas:update",
    "tugas:assign", // Can assign tasks to others
    // No delete
    // Dokumen
    "dokumen:create",
    "dokumen:read",
    "dokumen:update",
    "dokumen:upload",
    "dokumen:download",
    // No delete
    // Sidang
    "sidang:create",
    "sidang:read",
    "sidang:update",
    // No delete
    // Konflik
    "konflik:create", // Can run conflict checks
    "konflik:read",
    "konflik:update",
    // No delete
    // Tim
    "tim:read",
    // Laporan
    "laporan:read",
    // Pengaturan
    "pengaturan:read",
    // Inbox
    "inbox:read",
    "inbox:update",
    "inbox:approve",
    "inbox:archive",
  ],

  // STAFF: READ ONLY + Document upload/catatan only
  [UserRole.STAFF]: [
    // Klien
    "klien:read",
    // No create/update/delete - READ ONLY!
    // Perkara
    "perkara:read",
    // No create/update/delete - READ ONLY!
    // Tugas  
    "tugas:read",
    "tugas:update", // ONLY for tasks assigned to them (checked in backend)
    // No create/delete/assign
    // Dokumen
    "dokumen:read",
    "dokumen:create", // Can upload documents
    "dokumen:upload", // Can upload documents
    "dokumen:update", // Can edit document metadata
    "dokumen:download",
    // No delete
    // Catatan (implicit in dokumen:create)
    // Sidang
    "sidang:read",
    // No create/update/delete
    // Konflik
    "konflik:read",
    // Tim
    "tim:read",
    // Laporan
    "laporan:read",
    // Pengaturan
    "pengaturan:read",
    // Inbox
    "inbox:read",
    "inbox:archive", // Can archive but NOT approve
    // No approve permission for STAFF
  ],

  // KLIEN: No access to web admin (internal system only)
  // KLIEN users are blocked at middleware level
  [UserRole.KLIEN]: [],
};

// ============================================================================
// Permission Helper Functions
// ============================================================================

/**
 * Check if a role has a specific permission
 * ADMIN BYPASS: ADMIN always has ALL permissions
 */
export function hasPermission(
  role: UserRole | undefined,
  permission: Permission,
  context?: { userId?: string; resourceOwnerId?: string }
): boolean {
  if (!role) return false;

  // ✅ ADMIN BYPASS - Admin has ALL permissions
  if (role === UserRole.ADMIN) {
    return true;
  }

  // Special case: STAFF can only update tasks assigned to them
  if (role === UserRole.STAFF && permission === "tugas:update") {
    // If context is provided, check if user is assigned
    if (context?.userId && context?.resourceOwnerId) {
      return context.userId === context.resourceOwnerId;
    }
    // Without context, allow permission check to pass (backend will validate)
    return true;
  }

  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Check if a role can perform an action on a resource
 * ADMIN BYPASS: ADMIN can perform ALL actions
 */
export function canPerformAction(
  role: UserRole | undefined,
  resource: Resource,
  action: Action
): boolean {
  if (!role) return false;

  // ✅ ADMIN BYPASS - Admin can perform ALL actions
  if (role === UserRole.ADMIN) {
    return true;
  }

  const permission: Permission = `${resource}:${action}`;
  return hasPermission(role, permission);
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Check if role can access a specific route/page
 * ADMIN BYPASS: ADMIN can access ALL resources
 */
export function canAccessResource(
  role: UserRole | undefined,
  resource: Resource
): boolean {
  if (!role) return false;

  // ✅ ADMIN BYPASS - Admin can access ALL resources
  if (role === UserRole.ADMIN) {
    return true;
  }

  // Check if role has ANY permission for this resource
  const rolePermissions = ROLE_PERMISSIONS[role] || [];
  return rolePermissions.some((perm) => perm.startsWith(`${resource}:`));
}

/**
 * Check if role can PERFORM ACTIONS on a resource (not just read)
 * Used for navigation filtering - only show menu if user can do something
 * ADMIN BYPASS: ADMIN can perform ALL actions
 */
export function canPerformActionsOnResource(
  role: UserRole | undefined,
  resource: Resource
): boolean {
  if (!role) return false;

  // ✅ ADMIN BYPASS - Admin can perform ALL actions on ALL resources
  if (role === UserRole.ADMIN) {
    return true;
  }

  // Get all permissions for this resource
  const rolePermissions = ROLE_PERMISSIONS[role] || [];
  const resourcePermissions = rolePermissions.filter((perm) =>
    perm.startsWith(`${resource}:`)
  );

  // Check if user has ANY action permission BESIDES read
  return resourcePermissions.some((perm) => {
    const action = perm.split(':')[1];
    return action !== 'read'; // Must have create, update, delete, upload, assign, etc
  });
}

/**
 * Check multiple permissions (AND logic - must have ALL)
 * ADMIN BYPASS: ADMIN has ALL permissions
 */
export function hasAllPermissions(
  role: UserRole | undefined,
  permissions: Permission[]
): boolean {
  if (!role) return false;

  // ✅ ADMIN BYPASS - Admin has ALL permissions
  if (role === UserRole.ADMIN) {
    return true;
  }

  return permissions.every((perm) => hasPermission(role, perm));
}

/**
 * Check multiple permissions (OR logic - must have ANY)
 * ADMIN BYPASS: ADMIN has ALL permissions
 */
export function hasAnyPermission(
  role: UserRole | undefined,
  permissions: Permission[]
): boolean {
  if (!role) return false;

  // ✅ ADMIN BYPASS - Admin has ALL permissions
  if (role === UserRole.ADMIN) {
    return true;
  }

  return permissions.some((perm) => hasPermission(role, perm));
}

// ============================================================================
// Special Permission Helpers
// ============================================================================

/**
 * Check if role can view financial data (nilai_fee, nilai_perkara)
 * Only ADMIN, PARTNER, and ADVOKAT can see financial data
 */
export function canViewFinancialData(role: UserRole | undefined): boolean {
  if (!role) return false;
  return [
    UserRole.ADMIN,
    UserRole.PARTNER, 
    UserRole.ADVOKAT
  ].includes(role);
}

/**
 * Check if role can edit financial data
 * Only ADMIN and PARTNER can edit financial data
 */
export function canEditFinancialData(role: UserRole | undefined): boolean {
  if (!role) return false;
  return [
    UserRole.ADMIN,
    UserRole.PARTNER
  ].includes(role);
}

/**
 * Check if STAFF can update a specific task
 * STAFF can only update tasks assigned to them
 */
export function canStaffUpdateTask(
  role: UserRole | undefined,
  taskAssignedTo: string | undefined,
  currentUserId: string | undefined
): boolean {
  if (!role || !taskAssignedTo || !currentUserId) return false;
  
  // Only applies to STAFF role
  if (role !== UserRole.STAFF) {
    return canPerformAction(role, Resource.TUGAS, Action.UPDATE);
  }
  
  // STAFF can only update their own assigned tasks
  return taskAssignedTo === currentUserId;
}

// ============================================================================
// Resource-specific permission helpers
// ============================================================================

export const PermissionChecks = {
  // Klien permissions
  canCreateKlien: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KLIEN, Action.CREATE),
  canReadKlien: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KLIEN, Action.READ),
  canUpdateKlien: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KLIEN, Action.UPDATE),
  canDeleteKlien: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KLIEN, Action.DELETE),
  canExportKlien: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KLIEN, Action.EXPORT),

  // Perkara permissions
  canCreatePerkara: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.PERKARA, Action.CREATE),
  canReadPerkara: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.PERKARA, Action.READ),
  canUpdatePerkara: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.PERKARA, Action.UPDATE),
  canDeletePerkara: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.PERKARA, Action.DELETE),
  canAssignPerkara: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.PERKARA, Action.ASSIGN),

  // Tugas permissions
  canCreateTugas: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TUGAS, Action.CREATE),
  canReadTugas: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TUGAS, Action.READ),
  canUpdateTugas: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TUGAS, Action.UPDATE),
  canDeleteTugas: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TUGAS, Action.DELETE),
  canAssignTugas: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TUGAS, Action.ASSIGN),

  // Dokumen permissions
  canCreateDokumen: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.DOKUMEN, Action.CREATE),
  canReadDokumen: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.DOKUMEN, Action.READ),
  canUpdateDokumen: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.DOKUMEN, Action.UPDATE),
  canDeleteDokumen: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.DOKUMEN, Action.DELETE),
  canUploadDokumen: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.DOKUMEN, Action.UPLOAD),
  canDownloadDokumen: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.DOKUMEN, Action.DOWNLOAD),

  // Sidang permissions
  canCreateSidang: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.SIDANG, Action.CREATE),
  canReadSidang: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.SIDANG, Action.READ),
  canUpdateSidang: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.SIDANG, Action.UPDATE),
  canDeleteSidang: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.SIDANG, Action.DELETE),

  // Konflik permissions
  canCreateKonflik: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KONFLIK, Action.CREATE),
  canReadKonflik: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KONFLIK, Action.READ),
  canUpdateKonflik: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KONFLIK, Action.UPDATE),
  canDeleteKonflik: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.KONFLIK, Action.DELETE),

  // Tim permissions
  canManageTim: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TIM, Action.MANAGE),
  canReadTim: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TIM, Action.READ),
  canUpdateTim: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.TIM, Action.UPDATE),

  // Laporan permissions
  canReadLaporan: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.LAPORAN, Action.READ),
  canExportLaporan: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.LAPORAN, Action.EXPORT),

  // Users permissions
  canCreateUsers: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.USERS, Action.CREATE),
  canDeleteUsers: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.USERS, Action.DELETE),
  canImportUsers: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.USERS, Action.IMPORT),

  // Inbox permissions
  canReadInbox: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.INBOX, Action.READ),
  canUpdateInbox: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.INBOX, Action.UPDATE),
  canApproveInbox: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.INBOX, Action.APPROVE),
  canArchiveInbox: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.INBOX, Action.ARCHIVE),
  canManageInbox: (role: UserRole | undefined) =>
    canPerformAction(role, Resource.INBOX, Action.MANAGE),
};
