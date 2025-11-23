import express from "express";
import { Prepared } from "../models/Prepared.js";

const router = express.Router();

// GET /api/prepared
// Lista de bebidas que el usuario ha marcado como preparadas
router.get("/", async (req, res) => {
  try {
    const list = await Prepared.find({ user: req.user.id })
      .populate("drink")
      .sort({ createdAt: -1 });

    res.json(list);
  } catch (error) {
    console.error("Error al obtener bebidas preparadas:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

// POST /api/prepared/:drinkId
router.post("/:drinkId", async (req, res) => {
  try {
    const { drinkId } = req.params;

    const already = await Prepared.findOne({
      user: req.user.id,
      drink: drinkId,
    });

    if (already) {
      return res
        .status(200)
        .json({ message: "La bebida ya estaba marcada como preparada" });
    }

    const prepared = await Prepared.create({
      user: req.user.id,
      drink: drinkId,
    });

    res.status(201).json(prepared);
  } catch (error) {
    console.error("Error al marcar bebida como preparada:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

export default router;
