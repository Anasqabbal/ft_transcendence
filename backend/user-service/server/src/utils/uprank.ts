import { sequelize } from "../config/database";

export async function updateUserRanks() {
  await sequelize.query(`
    UPDATE users
    SET 
      rank = ranked.r1,
      l_rank = ranked.r2,
      t_rank = ranked.r3
    FROM (
      SELECT user_id, 
        RANK() OVER (ORDER BY level DESC, points DESC) as r1,
        RANK() OVER (ORDER BY l_level DESC, l_points DESC) as r2,
        RANK() OVER (ORDER BY t_level DESC, t_points DESC) as r3
      FROM users
    ) AS ranked
    WHERE users.user_id = ranked.user_id;
  `);
}