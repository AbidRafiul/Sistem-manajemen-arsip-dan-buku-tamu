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
        // Hapus override sebelumnya untuk menu-menu yang diperbarui
        const menuIds = permissions.filter((p) => p.id_menu).map((p) => Number(p.id_menu));
        if (menuIds.length > 0) {
          await trx("mst_pengguna_menu").where("id_pengguna", id_pengguna).whereIn("id_menu", menuIds).del();
        }
      }

      // 3. Simpan permissions khusus baru jika ada
      if (Array.isArray(permissions) && permissions.length > 0) {
        const dNow = new Date();
        const insertData = [];

        for (const p of permissions) {
          // Skip inserting rows where all permission flags are false (no override needed)
          const anyTrue = p.hak_lihat || p.hak_buat || p.hak_ubah || p.hak_hapus || p.hak_setuju;
          if (!anyTrue) {
            continue;
          }
          if (p.id_menu) {
            insertData.push({
              id_pengguna: Number(id_pengguna),
              id_menu: Number(p.id_menu),
              hak_lihat: p.hak_lihat ? 1 : 0,
              hak_buat: p.hak_buat ? 1 : 0,
              hak_ubah: p.hak_ubah ? 1 : 0,
              hak_hapus: p.hak_hapus ? 1 : 0,
              hak_setuju: p.hak_setuju ? 1 : 0,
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

