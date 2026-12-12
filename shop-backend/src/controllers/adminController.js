import pool from "../config/db.js";

const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const getStats = async (req, res, next) => {
  try {
    const [[money]] = await pool.query(
      "SELECT COALESCE(SUM(total), 0) AS revenue FROM orders WHERE status <> 'cancelled'"
    );

    const [[counts]] = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM orders) AS total_orders,
         (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending_orders,
         (SELECT COUNT(*) FROM products WHERE is_active = 1) AS products,
         (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
         (SELECT COUNT(*) FROM discounts WHERE active = 1) AS active_discounts`
    );

    const [byStatus] = await pool.query("SELECT status, COUNT(*) AS count FROM orders GROUP BY status");

    const [daily] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS d, SUM(total) AS revenue, COUNT(*) AS orders
       FROM orders
       WHERE status <> 'cancelled' AND created_at >= (CURDATE() - INTERVAL 6 DAY)
       GROUP BY d
       ORDER BY d`
    );
    const dailyMap = new Map(daily.map((r) => [r.d, r]));
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const key = dayKey(dt);
      const row = dailyMap.get(key);
      last7.push({ date: key, revenue: Number(row?.revenue || 0), orders: Number(row?.orders || 0) });
    }

    const [topProducts] = await pool.query(
      `SELECT p.id, p.name, p.emoji, SUM(oi.quantity) AS sold, SUM(oi.quantity * oi.price) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN products p ON p.id = oi.product_id
       WHERE o.status <> 'cancelled'
       GROUP BY p.id, p.name, p.emoji
       ORDER BY sold DESC
       LIMIT 5`
    );

    const [lowStock] = await pool.query(
      `SELECT id, name, emoji, stock FROM products
       WHERE is_active = 1 AND stock <= 10
       ORDER BY stock ASC LIMIT 8`
    );

    const [recentOrders] = await pool.query(
      `SELECT o.id, o.total, o.status, o.created_at, u.name AS customer
       FROM orders o JOIN users u ON u.id = o.user_id
       ORDER BY o.id DESC LIMIT 6`
    );

    res.json({
      revenue: Number(money.revenue),
      ...counts,
      byStatus,
      last7,
      topProducts,
      lowStock,
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
};

export const getNotifications = async (req, res, next) => {
  try {
    const [items] = await pool.query("SELECT * FROM notifications ORDER BY id DESC LIMIT 30");
    const [[row]] = await pool.query("SELECT COUNT(*) AS unread FROM notifications WHERE is_read = 0");
    res.json({ unread: row.unread, items });
  } catch (err) {
    next(err);
  }
};

export const markAllRead = async (req, res, next) => {
  try {
    await pool.query("UPDATE notifications SET is_read = 1 WHERE is_read = 0");
    res.json({ message: "All marked as read" });
  } catch (err) {
    next(err);
  }
};

export const markRead = async (req, res, next) => {
  try {
    await pool.query("UPDATE notifications SET is_read = 1 WHERE id = ?", [req.params.id]);
    res.json({ message: "Marked as read" });
  } catch (err) {
    next(err);
  }
};