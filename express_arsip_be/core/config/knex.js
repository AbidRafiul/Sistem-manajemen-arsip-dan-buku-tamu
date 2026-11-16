import knex from "knex";
import knexConfig from "../../knexfile.js";
import { config } from "dotenv";
import { getRequestContext } from "./context.js";

config();

const TZ_TABLES = new Set([
  "mst_cabang", "mst_departemen", "mst_divisi", "mst_instruksi_disposisi",
  "mst_jabatan", "mst_jadwal_retensi", "mst_jenis_dokumen", "mst_jenis_surat",
  "mst_kategori_dokumen", "mst_klasifikasi_arsip", "mst_menu", "mst_navigasi",
  "mst_pengguna", "mst_pengguna_peran", "mst_penomoran_surat", "mst_peran",
  "mst_peran_menu", "mst_posisi_tanda_tangan", "mst_riwayat_audit",
  "mst_sertifikat_elektronik", "mst_template_surat", "mst_tingkat_kerahasiaan",
  "mst_tujuan_kunjungan", "mst_unit_kerja", "navigasi_pengguna", "config", "log",
  "trx_disposisi_surat", "trx_dokumen", "trx_file_surat_keluar", "trx_file_surat_masuk",
  "trx_konten_dokumen", "trx_kunjungan", "trx_kunjungan_anggota", "trx_log_tanda_tangan",
  "trx_notifikasi", "trx_peminjaman_arsip", "trx_riwayat_dokumen",
  "trx_sequence_penomoran_surat", "trx_surat_keluar", "trx_surat_masuk",
  "trx_tanda_tangan_dokumen", "trx_tracking_surat_keluar", "trx_tracking_surat_masuk",
  "trx_usulan_pemusnahan", "trx_verifikasi_dokumen", "trx_versi_dokumen",
  "mst_pengguna_menu", "trx_alur_tanda_tangan", "trx_detail_alur_tanda_tangan"
]);

const cleanTableName = (table) => {
  if (!table) return "";
  return String(table).trim().split(/\s+/)[0].replace(/[`"']/g, "");
};

let isHookAttached = false;

function attachTzHooks(dbInstance) {
  if (isHookAttached) return;
  try {
    const sampleQb = dbInstance.table("__dummy__");
    const qbProto = Object.getPrototypeOf(sampleQb);

    const originalInsert = qbProto.insert;
    const originalUpdate = qbProto.update;

    qbProto.insert = function (values, returning) {
      const table = cleanTableName(this._single?.table);
      if (TZ_TABLES.has(table)) {
        const ctx = getRequestContext();
        const tz = ctx?.tz || "Asia/Jakarta";
        const userId = ctx?.id_pengguna || ctx?.auth?.id_pengguna || null;

        const inject = (row) => {
          if (row && typeof row === "object" && !(row instanceof Date)) {
            if (!row.tz) row.tz = tz;
            if (!row.created_by && userId && "created_by" in row === false) {
              row.created_by = userId;
            }
            if (!row.updated_by && userId && "updated_by" in row === false) {
              row.updated_by = userId;
            }
          }
          return row;
        };

        if (Array.isArray(values)) {
          values = values.map(inject);
        } else if (values && typeof values === "object") {
          values = inject(values);
        }
      }
      return originalInsert.call(this, values, returning);
    };

    qbProto.update = function (values, returning) {
      const table = cleanTableName(this._single?.table);
      if (TZ_TABLES.has(table)) {
        const ctx = getRequestContext();
        const tz = ctx?.tz || "Asia/Jakarta";
        const userId = ctx?.id_pengguna || ctx?.auth?.id_pengguna || null;

        if (values && typeof values === "object" && !(values instanceof Date)) {
          if (!values.tz) values.tz = tz;
          if (!values.updated_by && userId && "updated_by" in values === false) {
            values.updated_by = userId;
          }
        }
      }
      return originalUpdate.call(this, values, returning);
    };

    isHookAttached = true;
  } catch (err) {
    console.error("Failed to attach TZ hook to Knex:", err);
  }
}

class Database {
  constructor(env = process.env.NODE_ENV || "development") {
    this.connections = {};
    this.defaultEnv = env;
    this.current = this._connect(env);
  }

  _connect(name) {
    if (!this.connections[name]) {
      const db = knex(knexConfig[name] || knexConfig.development);
      const dbms = process.env.DB_DBMS || "mysql";
      if (dbms === "mysql" || dbms === "mysql2") {
        db.raw("SET time_zone = '+07:00'").catch(() => { });
      } else if (dbms === "pg") {
        db.raw("SET TIME ZONE 'Asia/Jakarta'").catch(() => { });
      }
      attachTzHooks(db);
      this.connections[name] = db;
    }
    return this.connections[name];
  }

  connection(name) {
    this.current = this._connect(name);
    return this.current;
  }

  table(name) {
    return this.current.table(name);
  }
}

function createDB(env) {
  const dbInstance = new Database(env);

  function db(table) {
    return dbInstance.table(table);
  }

  db.connection = dbInstance.connection.bind(dbInstance);
  db.table = dbInstance.table.bind(dbInstance);

  return new Proxy(db, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return dbInstance.current[prop];
    },
  });
}

const DB = createDB();
export default DB;
