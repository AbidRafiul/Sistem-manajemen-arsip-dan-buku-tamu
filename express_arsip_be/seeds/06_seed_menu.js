export async function seed(knex) {
  const dNow = new Date();
  const adminRole = await knex("mst_peran")
    .where("kode_peran", "SUPERADMIN")
    .first();

  if (!adminRole) {
    throw new Error("Peran Administrator (SUPERADMIN) belum tersedia untuk seed dynamic menu");
  }

  // 0. Clear existing menu records safely to remove any dummy/duplicate data
  await knex.raw("SET FOREIGN_KEY_CHECKS = 0;");
  await knex("mst_peran_menu").truncate();
  await knex("mst_menu").truncate();
  await knex.raw("SET FOREIGN_KEY_CHECKS = 1;");

  // 1. Insert menus into mst_menu with the exact structure the user requested
  const vaMenus = [
    // --- BERANDA ---
    {
      id_menu: 13,
      id_menu_induk: null,
      kode_menu: "BERANDA",
      nama_menu: "BERANDA",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-home",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 14,
      id_menu_induk: 13,
      kode_menu: "MENU_DASH",
      nama_menu: "Dashboard",
      jalur_menu: "/dashboard",
      ikon_menu: "pi pi-fw pi-chart-bar",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },

    // --- SETUP ---
    {
      id_menu: 2,
      id_menu_induk: null,
      kode_menu: "SET_UP",
      nama_menu: "SET UP",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-cog",
      urutan: 2,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 31,
      id_menu_induk: 2,
      kode_menu: "MENU_SETUP",
      nama_menu: "Set Up",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-cog",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 1,
      id_menu_induk: 31,
      kode_menu: "MENU",
      nama_menu: "Management Menu",
      jalur_menu: "/setup/menu",
      ikon_menu: "pi pi-fw pi-list",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 15,
      id_menu_induk: 31,
      kode_menu: "SETUP_USERS",
      nama_menu: "Users",
      jalur_menu: "/setup/users",
      ikon_menu: "pi pi-fw pi-users",
      urutan: 2,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 16,
      id_menu_induk: 31,
      kode_menu: "SETUP_CONFIG",
      nama_menu: "Config",
      jalur_menu: "/setup/config",
      ikon_menu: "pi pi-fw pi-wrench",
      urutan: 3,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },

    // --- MASTER DATA ---
    {
      id_menu: 30, // Menggunakan ID baru untuk Master Data sebagai parent tertinggi
      id_menu_induk: null,
      kode_menu: "MASTER_DATA",
      nama_menu: "Master Data",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-database",
      urutan: 3,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 3,
      id_menu_induk: 30, // Master Organisasi berada di bawah Master Data
      kode_menu: "MASTER_ORG",
      nama_menu: "Master Organisasi",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-sitemap",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 4,
      id_menu_induk: 3,
      kode_menu: "MENU_CABANG",
      nama_menu: "Data Cabang",
      jalur_menu: "/master/organisasi/branches",
      ikon_menu: "pi pi-building",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 5,
      id_menu_induk: 3,
      kode_menu: "MENU_DIVISI",
      nama_menu: "Data Divisi",
      jalur_menu: "/master/organisasi/divisions",
      ikon_menu: "pi pi-sitemap",
      urutan: 3,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 6,
      id_menu_induk: 3,
      kode_menu: "MENU_DEPART",
      nama_menu: "Data Department",
      jalur_menu: "/master/organisasi/department",
      ikon_menu: "pi pi-briefcase",
      urutan: 2,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 7,
      id_menu_induk: 3,
      kode_menu: "MENU_JABATAN",
      nama_menu: "Data Jabatan",
      jalur_menu: "/master/organisasi/positions",
      ikon_menu: "pi pi-id-card",
      urutan: 5,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 8,
      id_menu_induk: 3,
      kode_menu: "MENU PERAN",
      nama_menu: "Data Peran",
      jalur_menu: "/master/organisasi/roles",
      ikon_menu: "pi pi-users",
      urutan: 6,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 9,
      id_menu_induk: 3,
      kode_menu: "MENU UK",
      nama_menu: "Data Unit Kerja",
      jalur_menu: "/master/organisasi/work_unit",
      ikon_menu: "pi pi-desktop",
      urutan: 4,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },

    // --- ARSIP DOKUMEN ---
    {
      id_menu: 10,
      id_menu_induk: null,
      kode_menu: "ARSIP",
      nama_menu: "ARSIP DOKUMEN",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-folder",
      urutan: 4,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 11,
      id_menu_induk: 10,
      kode_menu: "ARSIP_DOC",
      nama_menu: "Dokumen Arsip",
      jalur_menu: "/edms/archive_document",
      ikon_menu: "pi pi-fw pi-folder-open",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 12,
      id_menu_induk: 10,
      kode_menu: "ARSIP_LOAN",
      nama_menu: "Peminjaman Arsip",
      jalur_menu: "/edms/archive_loan",
      ikon_menu: "pi pi-fw pi-share-alt",
      urutan: 2,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },

    // --- BUKU TAMU ---
    {
      id_menu: 20,
      id_menu_induk: null,
      kode_menu: "BUKU_TAMU",
      nama_menu: "BUKU TAMU",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-book",
      urutan: 5,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 29,
      id_menu_induk: 20,
      kode_menu: "MENU_BUKU_TAMU_PARENT",
      nama_menu: "Buku Tamu",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-book",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 21,
      id_menu_induk: 29,
      kode_menu: "MENU_REGISTRASI_TAMU",
      nama_menu: "Registrasi Tamu",
      jalur_menu: "/buku_tamu/registrasi",
      ikon_menu: "pi pi-fw pi-id-card",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 22,
      id_menu_induk: 29,
      kode_menu: "MENU_MONITORING_TAMU",
      nama_menu: "Monitoring Tamu",
      jalur_menu: "/buku_tamu/monitoring",
      ikon_menu: "pi pi-fw pi-list",
      urutan: 2,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 28,
      id_menu_induk: 29,
      kode_menu: "MENU_CHECKOUT_TAMU",
      nama_menu: "Riwayat Tamu",
      jalur_menu: "/buku_tamu/checkout",
      ikon_menu: "pi pi-fw pi-history",
      urutan: 3,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },

    // --- PERSURATAN ---
    {
      id_menu: 23,
      id_menu_induk: null,
      kode_menu: "PERSURATAN",
      nama_menu: "PERSURATAN",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-envelope",
      urutan: 6,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 24,
      id_menu_induk: 23,
      kode_menu: "MENU_SURAT_MASUK",
      nama_menu: "Surat Masuk",
      jalur_menu: "",
      ikon_menu: "pi pi-fw pi-inbox",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 25,
      id_menu_induk: 24,
      kode_menu: "SM_DASHBOARD",
      nama_menu: "Dashboard",
      jalur_menu: "/correspondence/mail_in",
      ikon_menu: "pi pi-fw pi-chart-line",
      urutan: 1,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 26,
      id_menu_induk: 24,
      kode_menu: "SM_DATA",
      nama_menu: "Data Surat Masuk",
      jalur_menu: "/correspondence/mail_in/data",
      ikon_menu: "pi pi-fw pi-table",
      urutan: 2,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    },
    {
      id_menu: 27,
      id_menu_induk: 24,
      kode_menu: "SM_DISPOSISI",
      nama_menu: "Disposisi Surat",
      jalur_menu: "/correspondence/mail_in/disposition",
      ikon_menu: "pi pi-fw pi-send",
      urutan: 3,
      status_aktif: 1,
      created_at: dNow,
      updated_at: dNow,
    }
  ];

  await knex.raw("SET FOREIGN_KEY_CHECKS = 0;");
  
  // Bersihkan semua menu terlebih dahulu agar urutannya bersih total
  await knex("mst_menu").del();

  await knex("mst_menu").insert(vaMenus).onConflict("id_menu").merge();
  await knex.raw("SET FOREIGN_KEY_CHECKS = 1;");

  // Perbaiki tanggal created_at/updated_at
  await knex.raw("SET SESSION sql_mode = '';");
  await knex("mst_menu")
    .whereRaw("created_at = '0000-00-00 00:00:00' OR created_at IS NULL")
    .update({
      created_at: dNow,
      updated_at: dNow,
    });

  // 2. Berikan seluruh hak menu kepada Administrator.
  const vaPeranMenus = vaMenus.map(oMenu => ({
    id_peran: adminRole.id_peran,
    id_menu: oMenu.id_menu,
    hak_lihat: 1,
    hak_buat: 1,
    hak_ubah: 1,
    hak_hapus: 1,
    hak_setuju: 1,
    created_at: dNow,
    updated_at: dNow
  }));

  const uniquePeranMenus = Array.from(
    new Map(vaPeranMenus.map((row) => [row.id_menu, row])).values(),
  );

  // Tambahkan juga untuk superadmin (id_peran: 1) jika berbeda dengan ADM
  const superAdminRole = await knex("mst_peran").where("kode_peran", "SUPERADMIN").first();
  if (superAdminRole && superAdminRole.id_peran !== adminRole.id_peran) {
      const saMenus = uniquePeranMenus.map(p => ({ ...p, id_peran: superAdminRole.id_peran }));
      await knex("mst_peran_menu").where("id_peran", superAdminRole.id_peran).del();
      await knex("mst_peran_menu").insert(saMenus);
  }

  await knex("mst_peran_menu").where("id_peran", adminRole.id_peran).del();
  await knex("mst_peran_menu").insert(uniquePeranMenus);
  
  // 3. Daftarkan juga menu bawaan untuk seluruh peran lainnya agar mst_navigasi terisi lengkap
  const allRoles = await knex("mst_peran").select("*");
  const grantRoleMenus = async (roleCode, menuIds, perms = {}) => {
    const role = allRoles.find(r => r.kode_peran === roleCode);
    if (!role) return;
    const rows = menuIds.map(menuId => ({
      id_peran: role.id_peran,
      id_menu: menuId,
      hak_lihat: perms.view ?? 1,
      hak_buat: perms.create ?? 1,
      hak_ubah: perms.update ?? 1,
      hak_hapus: perms.delete ?? 1,
      hak_setuju: perms.approve ?? 1,
      created_at: dNow,
      updated_at: dNow
    }));
    await knex("mst_peran_menu").where("id_peran", role.id_peran).whereIn("id_menu", menuIds).del();
    await knex("mst_peran_menu").insert(rows);
  };

  // Pimpinan (PMN): Dashboard, Monitoring Tamu, Persuratan & Disposisi, Arsip Dokumen
  await grantRoleMenus("PMN", [13, 14, 20, 29, 22, 23, 24, 25, 26, 27, 10, 11, 12], { view: 1, create: 0, update: 0, delete: 0, approve: 1 });

  // Sekretaris (SKR): Dashboard, Persuratan (Surat Masuk, Disposisi)
  await grantRoleMenus("SKR", [13, 14, 23, 24, 25, 26, 27]);

  // Staff Arsip (STF_ARS): Dashboard, Arsip Dokumen (Dokumen & Peminjaman), Master Data
  await grantRoleMenus("STF_ARS", [13, 14, 10, 11, 12, 30, 3, 4, 5, 6, 7, 8, 9]);

  // Staff Umum (STF_UMM): Dashboard, Monitoring Tamu, Pencarian Arsip & Pengajuan Pinjam
  await grantRoleMenus("STF_UMM", [13, 14, 20, 29, 22, 10, 11, 12], { view: 1, create: 1, update: 0, delete: 0, approve: 0 });

  // Resepsionis (RSP): Dashboard, Buku Tamu (Registrasi, Monitoring, Checkout)
  await grantRoleMenus("RSP", [13, 14, 20, 29, 21, 22, 28]);

  // Auditor (AUD): Dashboard, Arsip Dokumen
  await grantRoleMenus("AUD", [13, 14, 10, 11], { view: 1, create: 0, update: 0, delete: 0, approve: 0 });

  // 4. Bangun pohon navigasi cache untuk seluruh peran ke tabel mst_navigasi
  const { buildAndCacheMenu } = await import("../routes/v1/components/tools/menu_builder.js");
  
  for (const role of allRoles) {
    await buildAndCacheMenu(role.id_peran);
  }

  if (superAdminRole) {
      const menuTreeSA = await buildAndCacheMenu(superAdminRole.id_peran);
      await knex("navigasi_pengguna")
          .insert({
              id_pengguna: 1,
              menu: JSON.stringify(menuTreeSA),
              created_at: dNow,
              updated_at: dNow
          })
          .onConflict("id_pengguna")
          .merge({
              menu: JSON.stringify(menuTreeSA),
              updated_at: dNow
          });
  }
}