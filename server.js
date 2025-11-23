import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import drinksRoutes from "./routes/drinks.routes.js";
import preparedRoutes from "./routes/prepared.routes.js";
import { authMiddleware } from "./middlewares/auth.middleware.js";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Conexión a la base de datos
connectDB();

// Rutas públicas
app.use("/api/auth", authRoutes);

// Rutas protegidas - requieren token
app.use("/api/drinks", authMiddleware, drinksRoutes);
app.use("/api/prepared", authMiddleware, preparedRoutes);

app.get("/", (req, res) => {
  res.send("Servidor funcionando 🎉");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
