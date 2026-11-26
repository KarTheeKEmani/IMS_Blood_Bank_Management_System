const { query } = require("../config/dbAdapter");
const { redisClient, connectRedis, isReady } = require("../config/redis");

const CACHE_KEY = "blood_stock:summary";
const CACHE_TTL = 3600; // 1 hour

/**
 * Fetch blood stock summary using Redis cache-aside pattern
 */
const getBloodStock = async () => {
  // 1. Try Redis cache
  try {
    if (!isReady()) {
      await connectRedis();
    }
    const cached = await redisClient.get(CACHE_KEY);
    if (cached) {
      return {
        source: "redis",
        stock: JSON.parse(cached)
      };
    }
  } catch (err) {
    console.warn("Redis read notice:", err.message);
  }

  // 2. Fetch from PostgreSQL
  const sql = `
    SELECT
      bg.group_name,
      bu.component,
      COUNT(bu.unit_id)::int AS available_units
    FROM blood_units bu
    JOIN blood_groups bg
      ON bu.blood_group_id = bg.blood_group_id
    WHERE bu.status = 'AVAILABLE'
      AND bu.expiry_date > CURRENT_DATE
    GROUP BY bg.group_name, bu.component
    ORDER BY bg.group_name, bu.component;
  `;

  const result = await query(sql);
  const stock = result.rows.map(row => ({
    blood_group: row.group_name,
    component: row.component,
    available_units: parseInt(row.available_units, 10) || 0
  }));

  // 3. Cache in Redis
  try {
    if (isReady()) {
      await redisClient.set(CACHE_KEY, JSON.stringify(stock), { EX: CACHE_TTL });
    }
  } catch (err) {
    console.warn("Redis write notice:", err.message);
  }

  return {
    source: "postgresql",
    stock
  };
};

/**
 * Invalidate Redis stock cache
 */
const invalidateStockCache = async () => {
  try {
    if (!isReady()) {
      await connectRedis();
    }
    const deleted = await redisClient.del(CACHE_KEY);
    return deleted > 0;
  } catch (err) {
    console.warn("Redis invalidate notice:", err.message);
    return false;
  }
};

/**
 * Get aggregated units by blood group for frontend display
 */
const getAggregateInventory = async () => {
  const stockData = await getBloodStock();
  const allGroups = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];
  
  const map = {};
  allGroups.forEach(g => { map[g] = 0; });

  stockData.stock.forEach(item => {
    if (map[item.blood_group] !== undefined) {
      map[item.blood_group] += item.available_units;
    }
  });

  return allGroups.map(bg => ({
    bloodGroup: bg,
    units: map[bg]
  }));
};

module.exports = {
  getBloodStock,
  invalidateStockCache,
  getAggregateInventory,
  CACHE_KEY
};
