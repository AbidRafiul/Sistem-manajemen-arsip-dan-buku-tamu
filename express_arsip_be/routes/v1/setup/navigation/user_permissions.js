import express from "express";
import DB from "../../../../core/config/knex.js";
import { status } from "../../components/tools/general.js";
import { Logging } from "../../components/tools/servertool.js";
import { getUserEffectivePermissions } from "../../components/tools/permission_helper.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { nama_pengguna, id_pengguna } = req.body;
    const userIdentifier = id_pengguna || nama_pengguna;

    if (!userIdentifier) {
      return res.status(400).json({
        message: "Parameter nama_pengguna atau id_pengguna dibutuhkan",
      });
    }

    const effective = await getUserEffectivePermissions(userIdentifier, DB);

    return res.status(200).json({
      status: status.SUKSES,
      message: "Hak akses berhasil diambil",
      data: effective.pathMap,
    });
  } catch (error) {
    const oResult = {
      message: "Terjadi kesalahan internal",
    };
    Logging(error, {
      file: "user_permissions.js",
      func: "handler",
      request: req.body || {},
      response: oResult,
      user: "",
    });
    return res.status(500).json(oResult);
  }
});

export default router;
