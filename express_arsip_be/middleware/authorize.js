import { checkUserPermission, normalizeAction } from "../routes/v1/components/tools/permission_helper.js";
import { formatDateSystem, status } from "../routes/v1/components/tools/general.js";

const actionLabels = {
  hak_lihat: "melihat data",
  hak_buat: "menambah data",
  hak_ubah: "mengubah data",
  hak_hapus: "menghapus data",
  hak_setuju: "menyetujui data",
};

/**
 * Express middleware to enforce RBAC authorization on endpoints
 *
 * @param {string} menuPath - e.g. "/edms/archive_document"
 * @param {"hak_lihat"|"hak_buat"|"hak_ubah"|"hak_hapus"|"hak_setuju"|string} action - Action to verify
 */
export const authorizePermission = (menuPath, action = "hak_lihat") => {
  return async (req, res, next) => {
    try {
      // 1. Superadmin bypass
      const peranCode = req.auth?.peranCode;
      const roleName = req.auth?.peran;
      if (
        peranCode === "SUPERADMIN" ||
        peranCode === "SA" ||
        roleName === "Superadmin" ||
        roleName === "SUPERADMIN" ||
        roleName === "Administrator" ||
        roleName === "ADMINISTRATOR"
      ) {
        return next();
      }

      // 2. Identify active user
      const userIdentifier =
        req.auth?.id_pengguna ||
        req.auth?.IdPengguna ||
        req.auth?.uniqueId ||
        req.headers["x-uniqueid"];

      if (!userIdentifier) {
        return res.status(401).json({
          status: status.BAD_REQUEST,
          message: "Autentikasi pengguna diperlukan",
          datetime: formatDateSystem(),
        });
      }

      // 3. Verify effective permission
      const hasPermission = await checkUserPermission(userIdentifier, menuPath, action);

      if (!hasPermission) {
        const normAction = normalizeAction(action);
        const actionLabel = actionLabels[normAction] || action;
        return res.status(403).json({
          status: status.GAGAL,
          message: `Anda tidak memiliki hak akses untuk ${actionLabel}`,
          datetime: formatDateSystem(),
        });
      }

      return next();
    } catch (error) {
      console.error("Authorization middleware error:", error);
      return res.status(500).json({
        status: status.BAD_REQUEST,
        message: "Terjadi kesalahan pada verifikasi hak akses",
        datetime: formatDateSystem(),
      });
    }
  };
};

export default authorizePermission;

