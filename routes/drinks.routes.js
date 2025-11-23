import express from "express";
import { Drink } from "../models/Drink.js";

const router = express.Router();

// GET /api/drinks
// Lista todas las bebidas
router.get("/", async (req, res) => {
  try {
    const { ingredient } = req.query;

    const filter = {};

    if (ingredient && ingredient.trim() !== "") {
      filter.ingredients = { $regex: ingredient, $options: "i" }; // case-insensitive
    }

    const drinks = await Drink.find(filter)
      .sort({ name: 1 }) // A-Z
      .populate("createdBy", "name email");

    res.json(drinks);
  } catch (error) {
    console.error("Error al obtener bebidas:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

// GET /api/drinks/:id
router.get("/:id", async (req, res) => {
  try {
    const drink = await Drink.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    if (!drink) {
      return res.status(404).json({ message: "Bebida no encontrada" });
    }

    res.json(drink);
  } catch (error) {
    console.error("Error al obtener bebida:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

// POST /api/drinks
// Crear bebida (usuario debe estar autenticado )
router.post("/", async (req, res) => {
  try {
    const { name, description, ingredients, steps, imageUrl } = req.body;

    if (!name || !description || !ingredients || !steps || !imageUrl) {
      return res
        .status(400)
        .json({ message: "Todos los campos son obligatorios" });
    }

    // ingredients puede llegar como string "vodka, limón, hielo"
    let ingredientsArray = [];
    if (Array.isArray(ingredients)) {
      ingredientsArray = ingredients;
    } else {
      ingredientsArray = ingredients
        .split(",")
        .map((ing) => ing.trim())
        .filter((ing) => ing !== "");
    }

    if (ingredientsArray.length === 0) {
      return res
        .status(400)
        .json({ message: "Debe ingresar al menos un ingrediente" });
    }

    const newDrink = await Drink.create({
      name,
      description,
      ingredients: ingredientsArray,
      steps,
      imageUrl,
      createdBy: req.user.id,
    });

    res.status(201).json(newDrink);
  } catch (error) {
    console.error("Error al crear bebida:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

// PUT /api/drinks/:id
// Editar bebida
router.put("/:id", async (req, res) => {
  try {
    const drink = await Drink.findById(req.params.id);

    if (!drink) {
      return res.status(404).json({ message: "Bebida no encontrada" });
    }

    if (drink.createdBy.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para editar esta bebida" });
    }

    const { name, description, ingredients, steps, imageUrl } = req.body;

    if (!name || !description || !ingredients || !steps || !imageUrl) {
      return res
        .status(400)
        .json({ message: "Todos los campos son obligatorios" });
    }

    let ingredientsArray = [];
    if (Array.isArray(ingredients)) {
      ingredientsArray = ingredients;
    } else {
      ingredientsArray = ingredients
        .split(",")
        .map((ing) => ing.trim())
        .filter((ing) => ing !== "");
    }

    drink.name = name;
    drink.description = description;
    drink.ingredients = ingredientsArray;
    drink.steps = steps;
    drink.imageUrl = imageUrl;

    const updated = await drink.save();

    res.json(updated);
  } catch (error) {
    console.error("Error al actualizar bebida:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

// DELETE /api/drinks/:id
// Eliminar bebida
router.delete("/:id", async (req, res) => {
  try {
    const drink = await Drink.findById(req.params.id);

    if (!drink) {
      return res.status(404).json({ message: "Bebida no encontrada" });
    }

    if (drink.createdBy.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para eliminar esta bebida" });
    }

    await drink.deleteOne();

    res.json({ message: "Bebida eliminada correctamente" });
  } catch (error) {
    console.error("Error al eliminar bebida:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

export default router;
