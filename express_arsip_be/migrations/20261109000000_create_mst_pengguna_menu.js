/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function up(knex) {
  const exists = await knex.schema.hasTable("mst_pengguna_menu");
  if (!exists) {
    await knex.schema.createTable("mst_pengguna_menu", (table) => {
      table.increments("id_pengguna_menu").primary();
      table
        .integer("id_pengguna")
        .unsigned()
        .notNullable()
        .references("id_pengguna")
        .inTable("mst_pengguna")
        .onDelete("CASCADE")
        .onUpdate("CASCADE");
      table
        .integer("id_menu")
        .unsigned()
        .notNullable()
        .references("id_menu")
        .inTable("mst_menu")
        .onDelete("CASCADE")
        .onUpdate("CASCADE");
      table.tinyint("hak_lihat").notNullable().defaultTo(0);
      table.tinyint("hak_buat").notNullable().defaultTo(0);
      table.tinyint("hak_ubah").notNullable().defaultTo(0);
      table.tinyint("hak_hapus").notNullable().defaultTo(0);
      table.tinyint("hak_setuju").notNullable().defaultTo(0);
      table.unique(["id_pengguna", "id_menu"]);
      table.datetime("created_at").notNullable();
      table.datetime("updated_at").notNullable();
    });
  }
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function down(knex) {
  await knex.schema.dropTableIfExists("mst_pengguna_menu");
}

