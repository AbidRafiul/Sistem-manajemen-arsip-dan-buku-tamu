import DB from "../../../../core/config/knex.js";

/**
 * Normalizes action string into standard hak_* field name
 */
export const normalizeAction = (action) => {
  if (!action) return "hak_lihat";
  const lower = String(action).toLowerCase().trim();
  if (lower === "view" || lower === "canview" || lower === "lihat" || lower === "hak_lihat") return "hak_lihat";
  if (lower === "create" || lower === "cancreate" || lower === "buat" || lower === "tambah" || lower === "hak_buat") return "hak_buat";
  if (lower === "update" || lower === "canupdate" || lower === "ubah" || lower === "edit" || lower === "hak_ubah") return "hak_ubah";
  if (lower === "delete" || lower === "candelete" || lower === "hapus" || lower === "hak_hapus") return "hak_hapus";
  if (lower === "approve" || lower === "canapprove" || lower === "setuju" || lower === "hak_setuju") return "hak_setuju";
  return action;
};

/**
 * Computes effective permissions for a user by merging:
 * 1. Base permissions from ALL active assigned roles (Union / MAX)
 * 2. User-specific permission overrides from `mst_pengguna_menu` (Override)
 *
 * @param {number|string} userIdentifier - id_pengguna or nama_pengguna
 * @param {object} [DBInstance=DB] - Knex DB instance
 * @returns {Promise<{
 *   isSuperadmin: boolean,
 *   userId: number,
 *   menuMap: Record<number, object>,
 *   pathMap: Record<string, object>,
 *   permissionsList: Array<object>,
 *   overrideMenuIds: Set<number>
 * }>}
 */
export const getUserEffectivePermissions = async (userIdentifier, DBInstance = DB) => {
  if (!userIdentifier) {
    return {
      isSuperadmin: false,
      userId: null,
      menuMap: {},
      pathMap: {},
      permissionsList: [],
      overrideMenuIds: new Set(),
    };
  }

  // 1. Fetch user data
  let userQuery = DBInstance("mst_pengguna").select(
    "id_pengguna",
    "nama_pengguna",
    "nama_lengkap",
    "status"
  );

  const numericId = Number(userIdentifier);
  if (Number.isFinite(numericId) && numericId > 0) {
    userQuery = userQuery.where("id_pengguna", numericId);
  } else {
    userQuery = userQuery.where("nama_pengguna", String(userIdentifier).trim());
  }

  const user = await userQuery.first();
  if (!user) {
    return {
      isSuperadmin: false,
      userId: null,
      menuMap: {},
      pathMap: {},
      permissionsList: [],
      overrideMenuIds: new Set(),
    };
  }

  const userId = user.id_pengguna;

  // 2. Fetch all active menus
  const allMenus = await DBInstance("mst_menu")
    .where("status_aktif", 1)
    .orderBy("urutan", "asc");

  // 3. Fetch all active roles assigned to this user
  const userRoles = await DBInstance("mst_pengguna_peran as mur")
    .join("mst_peran as mr", "mur.id_peran", "mr.id_peran")
    .select(
      "mr.id_peran",
      "mr.kode_peran",
      "mr.nama_peran",
      "mur.peran_utama"
    )
    .where("mur.id_pengguna", userId)
    .where((builder) => {
      builder.where("mur.status", "active").orWhereNull("mur.status");
    })
    .where("mr.status", "active")
    .orderBy("mur.peran_utama", "desc");

  const isSuperadmin = userRoles.some((r) => {
    const code = String(r.kode_peran || "").toUpperCase();
    const name = String(r.nama_peran || "").toUpperCase();
    return code === "SUPERADMIN" || code === "SA" || name === "SUPERADMIN";
  });

  if (isSuperadmin) {
    const menuMap = {};
    const pathMap = {};
    const permissionsList = [];

    for (const m of allMenus) {
      const permObj = {
        id_menu: m.id_menu,
        nama_menu: m.nama_menu,
        jalur_menu: m.jalur_menu,
        url: m.jalur_menu,
        hak_lihat: 1,
        hak_buat: 1,
        hak_ubah: 1,
        hak_hapus: 1,
        hak_setuju: 1,
        is_override: false,
      };
      menuMap[m.id_menu] = permObj;
      if (m.jalur_menu) {
        pathMap[m.jalur_menu] = {
          canView: true,
          canCreate: true,
          canUpdate: true,
          canDelete: true,
          canApprove: true,
        };
      }
      permissionsList.push(permObj);
    }

    return {
      isSuperadmin: true,
      userId,
      menuMap,
      pathMap,
      permissionsList,
      overrideMenuIds: new Set(),
    };
  }

  // 4. Multi-role permission merging (UNION / MAX)
  const roleIds = userRoles.map((r) => r.id_peran);
  let roleMenus = [];
  if (roleIds.length > 0) {
    roleMenus = await DBInstance("mst_peran_menu")
      .whereIn("id_peran", roleIds);
  }

  const baseMap = {};
  for (const m of allMenus) {
    baseMap[m.id_menu] = {
      id_menu: m.id_menu,
      nama_menu: m.nama_menu,
      jalur_menu: m.jalur_menu,
      url: m.jalur_menu,
      hak_lihat: 0,
      hak_buat: 0,
      hak_ubah: 0,
      hak_hapus: 0,
      hak_setuju: 0,
      is_override: false,
    };
  }

  for (const pm of roleMenus) {
    if (baseMap[pm.id_menu]) {
      baseMap[pm.id_menu].hak_lihat = Math.max(baseMap[pm.id_menu].hak_lihat, pm.hak_lihat ? 1 : 0);
      baseMap[pm.id_menu].hak_buat = Math.max(baseMap[pm.id_menu].hak_buat, pm.hak_buat ? 1 : 0);
      baseMap[pm.id_menu].hak_ubah = Math.max(baseMap[pm.id_menu].hak_ubah, pm.hak_ubah ? 1 : 0);
      baseMap[pm.id_menu].hak_hapus = Math.max(baseMap[pm.id_menu].hak_hapus, pm.hak_hapus ? 1 : 0);
      baseMap[pm.id_menu].hak_setuju = Math.max(baseMap[pm.id_menu].hak_setuju, pm.hak_setuju ? 1 : 0);
    }
  }

  // 5. User-specific permission overrides from `mst_pengguna_menu`
  let userOverrides = [];
  try {
    const hasTable = await DBInstance.schema.hasTable("mst_pengguna_menu");
    if (hasTable) {
      userOverrides = await DBInstance("mst_pengguna_menu")
        .where("id_pengguna", userId);
    }
  } catch {
    userOverrides = [];
  }

  const overrideMenuIds = new Set();
  const effectiveMap = { ...baseMap };

  for (const uo of userOverrides) {
    if (effectiveMap[uo.id_menu]) {
      effectiveMap[uo.id_menu] = {
        ...effectiveMap[uo.id_menu],
        hak_lihat: Number(uo.hak_lihat) ? 1 : 0,
        hak_buat: Number(uo.hak_buat) ? 1 : 0,
        hak_ubah: Number(uo.hak_ubah) ? 1 : 0,
        hak_hapus: Number(uo.hak_hapus) ? 1 : 0,
        hak_setuju: Number(uo.hak_setuju) ? 1 : 0,
        is_override: true,
      };
      overrideMenuIds.add(uo.id_menu);
    }
  }

  // 6. Build pathMap and permissionsList
  const pathMap = {};
  const permissionsList = [];

  for (const item of Object.values(effectiveMap)) {
    if (item.jalur_menu) {
      pathMap[item.jalur_menu] = {
        canView: Boolean(item.hak_lihat),
        canCreate: Boolean(item.hak_buat),
        canUpdate: Boolean(item.hak_ubah),
        canDelete: Boolean(item.hak_hapus),
        canApprove: Boolean(item.hak_setuju),
      };
    }
    permissionsList.push(item);
  }

  return {
    isSuperadmin: false,
    userId,
    user,
    userRoles,
    menuMap: effectiveMap,
    pathMap,
    permissionsList,
    overrideMenuIds,
  };
};

/**
 * Checks whether a user has permission for a specific menu path and action
 */
export const checkUserPermission = async (userIdentifier, menuPath, action, DBInstance = DB) => {
  const effective = await getUserEffectivePermissions(userIdentifier, DBInstance);
  if (effective.isSuperadmin) return true;

  const normalizedAction = normalizeAction(action);

  // Exact match
  if (effective.pathMap[menuPath]) {
    const actionKey =
      normalizedAction === "hak_lihat" ? "canView" :
      normalizedAction === "hak_buat" ? "canCreate" :
      normalizedAction === "hak_ubah" ? "canUpdate" :
      normalizedAction === "hak_hapus" ? "canDelete" :
      normalizedAction === "hak_setuju" ? "canApprove" :
      normalizedAction;
    return Boolean(effective.pathMap[menuPath][actionKey]);
  }

  // Prefix match (for child routes like /edms/archive_document/...)
  for (const [routePath, perms] of Object.entries(effective.pathMap)) {
    if (menuPath.startsWith(routePath)) {
      const actionKey =
        normalizedAction === "hak_lihat" ? "canView" :
        normalizedAction === "hak_buat" ? "canCreate" :
        normalizedAction === "hak_ubah" ? "canUpdate" :
        normalizedAction === "hak_hapus" ? "canDelete" :
        normalizedAction === "hak_setuju" ? "canApprove" :
        normalizedAction;
      return Boolean(perms[actionKey]);
    }
  }

  return false;
};

