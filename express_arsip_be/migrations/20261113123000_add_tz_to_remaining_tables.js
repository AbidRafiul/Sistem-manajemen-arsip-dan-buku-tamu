/**
 * Migration to add tz and standard audit fields to remaining tables:
 * - mst_pengguna_menu
 * - trx_alur_tanda_tangan
 * - trx_detail_alur_tanda_tangan
 * And backfill any existing NULL tz values to 'Asia/Jakarta'.
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
  await knex.raw("SET FOREIGN_KEY_CHECKS = 0;");

  const tables = [
    "mst_pengguna_menu",
    "trx_alur_tanda_tangan",
    "trx_detail_alur_tanda_tangan",
  ];

  for (const tableName of tables) {
    const hasTable = await knex.schema.hasTable(tableName);
    if (!hasTable) continue;

    const hasTz = await knex.schema.hasColumn(tableName, "tz");
    const hasCreatedBy = await knex.schema.hasColumn(tableName, "created_by");
    const hasUpdatedBy = await knex.schema.hasColumn(tableName, "updated_by");

    if (!hasTz || !hasCreatedBy || !hasUpdatedBy) {
      await knex.schema.alterTable(tableName, (table) => {
        if (!hasTz) {
          table.string("tz", 50).defaultTo("Asia/Jakarta").nullable();
        }
        if (!hasCreatedBy) {
          table.integer("created_by").unsigned().nullable();
        }
        if (!hasUpdatedBy) {
          table.integer("updated_by").unsigned().nullable();
        }
      });
    }

    try {
      await knex(tableName).whereNull("tz").orWhere("tz", "").update({ tz: "Asia/Jakarta" });
    } catch (_) {}
  }

  await knex.raw("SET FOREIGN_KEY_CHECKS = 1;");
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
  const tables = [
    "mst_pengguna_menu",
    "trx_alur_tanda_tangan",
    "trx_detail_alur_tanda_tangan",
  ];

  for (const tableName of tables) {
    const hasTable = await knex.schema.hasTable(tableName);
    if (!hasTable) continue;

    const hasTz = await knex.schema.hasColumn(tableName, "tz");
    if (hasTz) {
      await knex.schema.alterTable(tableName, (table) => {
        table.dropColumn("tz");
      });
    }
  }
}

