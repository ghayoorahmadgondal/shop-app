import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors());
app.use(express.json());
const productRoutes = require('./routes/productRoutes');
app.use('/api/products', productRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Shop API is running' });
});

export default app;