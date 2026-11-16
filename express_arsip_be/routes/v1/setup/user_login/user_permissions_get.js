import express from "express";
import DB from "../../../../core/config/knex.js";
import { status, formatDateSystem } from "../../components/tools/general.js";
import { Logging } from "../../components/tools/servertool.js";
import { getUserEffectivePermissions } from "../../components/tools/permission_helper.js";

const router = express.Router();

const buildTree = (menus, menuMap, parentId = null) => {
  const tree = [];
  const children = menus.filter((m) => m.id_menu_induk === parentId);

  for (const child of children) {
    const perm = menuMap[child.id_menu] || {};

    const node = {
      key: child.id_menu.toString(),
      data: {
        id_menu: child.id_menu,
        nama_menu: child.nama_menu,
        jalur_menu: child.jalur_menu,
        hak_lihat: !!perm.hak_lihat,
        hak_buat: !!perm.hak_buat,
        hak_ubah: !!perm.hak_ubah,
        hak_hapus: !!perm.hak_hapus,
        hak_setuju: !!perm.hak_setuju,
        is_override: !!perm.is_override,
      },
      children: buildTree(menus, menuMap, child.id_menu),
    };

    tree.push(node);
  }

  return tree;
};

router.post("/", async (req, res) => {
  const { id_pengguna } = req.body;
  const cnama_pengguna = req?.auth?.nama_pengguna || "";

  try {
    if (!id_pengguna) {
      return res.status(400).json({
        status: status.BAD_REQUEST,
        message: "ID Pengguna diperlukan",
        datetime: formatDateSystem(),
      });
    }

    // Ambil user dan peran
    const user = await DB("mst_pengguna")
      .where("id_pengguna", id_pengguna)
      .first();

    if (!user) {
      return res.status(404).json({
        status: status.NOT_FOUND,
        message: "Pengguna tidak ditemukan",
        datetime: formatDateSystem(),
      });
    }

    // Ambil semua menu aktif
    const menus = await DB("mst_menu")
      .where("status_aktif", 1)
      .orderBy("urutan", "asc");

    // Hitung effective permissions untuk pengguna ini
    const effective = await getUserEffectivePermissions(id_pengguna, DB);

    // Bangun tree structure untuk TreeTable UI
    const treeData = buildTree(menus, effective.menuMap, null);

    return res.status(200).json({
      status: status.SUKSES,
      message: "Data permissions pengguna berhasil ditarik",
      datetime: formatDateSystem(),
      data: treeData,
      user: {
        id_pengguna: user.id_pengguna,
        nama_pengguna: user.nama_pengguna,
        nama_lengkap: user.nama_lengkap,
        roles: effective.userRoles || [],
      },
      has_custom_overrides: (effective.overrideMenuIds?.size || 0) > 0,
    });
  } catch (error) {
    console.error("user_permissions_get error:", error);
    Logging(error, {
      file: "user_permissions_get.js",
      func: "get",
      request: req.body,
      user: cnama_pengguna,
    });
    return res.status(500).json({
      status: status.BAD_REQUEST,
      message: "Terjadi kesalahan sistem saat mengambil hak akses",
      datetime: formatDateSystem(),
    });
  }
});

export default router;

