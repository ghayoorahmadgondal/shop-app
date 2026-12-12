
import express from "express";
import cors from "cors";
import productRoutes from "./routes/productRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Product API
app.use("/api/products", productRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Shop API is running" });
});

export default app;
