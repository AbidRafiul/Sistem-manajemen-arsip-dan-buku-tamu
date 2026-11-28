import express from "express";
import DB from "../../../../core/config/knex.js";
import { status, formatDateSystem } from "../../components/tools/general.js";
import { Logging } from "../../components/tools/servertool.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { id_pengguna, permissions, reset_to_default } = req.body;
  const cnama_pengguna = req?.auth?.nama_pengguna || "";

  try {
    if (!id_pengguna) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "ID Pengguna diperlukan",
        datetime: formatDateSystem(),
      });
    }

    // Pastikan tabel mst_pengguna_menu ada
    const hasTable = await DB.schema.hasTable("mst_pengguna_menu");
    if (!hasTable) {
      return res.status(500).json({
        status: status.BAD_REQUEST,
        message: "Tabel mst_pengguna_menu belum dibuat. Harap jalankan migrasi database.",
        datetime: formatDateSystem(),
      });
    }

    await DB.transaction(async (trx) => {
      // 1. Hapus konfigurasi permissions khusus sebelumnya untuk user ini
      if (reset_to_default || !Array.isArray(permissions) || permissions.length === 0) {
        await trx("mst_pengguna_menu").where("id_pengguna", id_pengguna).del();
        if (reset_to_default) {
          return; // Selesai, hak akses pengguna kembali ke default peran
        }
      } else {
        // Hapus override sebelumnya untuk seluruh menu user ini sebelum re-insert
        await trx("mst_pengguna_menu").where("id_pengguna", id_pengguna).del();
      }

      // 2. Ambil default role permissions untuk user ini sebagai baseline pembanding
      const userRoles = await trx("mst_pengguna_peran as mur")
        .join("mst_peran as mr", "mur.id_peran", "mr.id_peran")
        .select("mr.id_peran")
        .where("mur.id_pengguna", id_pengguna)
        .where((builder) => {
          builder.where("mur.status", "active").orWhereNull("mur.status");
        })
        .where("mr.status", "active");

      const roleIds = userRoles.map((r) => r.id_peran);
      let roleMenus = [];
      if (roleIds.length > 0) {
        roleMenus = await trx("mst_peran_menu").whereIn("id_peran", roleIds);
      }

      const rolePermMap = {};
      for (const pm of roleMenus) {
        if (!rolePermMap[pm.id_menu]) {
          rolePermMap[pm.id_menu] = { hak_lihat: 0, hak_buat: 0, hak_ubah: 0, hak_hapus: 0, hak_setuju: 0 };
        }
        rolePermMap[pm.id_menu].hak_lihat = Math.max(rolePermMap[pm.id_menu].hak_lihat, pm.hak_lihat ? 1 : 0);
        rolePermMap[pm.id_menu].hak_buat = Math.max(rolePermMap[pm.id_menu].hak_buat, pm.hak_buat ? 1 : 0);
        rolePermMap[pm.id_menu].hak_ubah = Math.max(rolePermMap[pm.id_menu].hak_ubah, pm.hak_ubah ? 1 : 0);
        rolePermMap[pm.id_menu].hak_hapus = Math.max(rolePermMap[pm.id_menu].hak_hapus, pm.hak_hapus ? 1 : 0);
        rolePermMap[pm.id_menu].hak_setuju = Math.max(rolePermMap[pm.id_menu].hak_setuju, pm.hak_setuju ? 1 : 0);
      }

      // 3. Simpan permissions khusus baru (override) jika berbeda dari baseline default peran
      if (Array.isArray(permissions) && permissions.length > 0) {
        const dNow = new Date();
        const insertData = [];

        for (const p of permissions) {
          if (!p.id_menu) continue;
          const menuId = Number(p.id_menu);
          const base = rolePermMap[menuId] || { hak_lihat: 0, hak_buat: 0, hak_ubah: 0, hak_hapus: 0, hak_setuju: 0 };

          const userLihat = p.hak_lihat ? 1 : 0;
          const userBuat = p.hak_buat ? 1 : 0;
          const userUbah = p.hak_ubah ? 1 : 0;
          const userHapus = p.hak_hapus ? 1 : 0;
          const userSetuju = p.hak_setuju ? 1 : 0;

          // Cek apakah berbeda dari default peran (baik diberi hak ekstra MAUPUN dicabut haknya)
          const isDiff =
            userLihat !== base.hak_lihat ||
            userBuat !== base.hak_buat ||
            userUbah !== base.hak_ubah ||
            userHapus !== base.hak_hapus ||
            userSetuju !== base.hak_setuju;

          if (isDiff) {
            insertData.push({
              id_pengguna: Number(id_pengguna),
              id_menu: menuId,
              hak_lihat: userLihat,
              hak_buat: userBuat,
              hak_ubah: userUbah,
              hak_hapus: userHapus,
              hak_setuju: userSetuju,
              created_at: dNow,
              updated_at: dNow,
            });
          }
        }

        if (insertData.length > 0) {
          await trx("mst_pengguna_menu").insert(insertData);
        }
      }
    });

    return res.status(200).json({
      status: status.SUKSES,
      message: reset_to_default
        ? "Hak akses pengguna berhasil di-reset ke default peran"
        : "Hak akses khusus pengguna berhasil disimpan",
      datetime: formatDateSystem(),
    });
  } catch (error) {
    console.error("user_permissions_update error:", error);
    Logging(error, {
      file: "user_permissions_update.js",
      func: "update",
      request: req.body,
      user: cnama_pengguna,
    });
    return res.status(500).json({
      status: status.BAD_REQUEST,
      message: "Gagal menyimpan hak akses pengguna",
      datetime: formatDateSystem(),
    });
  }
});

export default router;

