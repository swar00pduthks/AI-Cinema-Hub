import { Router, type IRouter } from "express";
import { db, contentTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/platform", async (req, res) => {
  try {
    const [totals] = await db
      .select({
        totalContent: sql<number>`cast(count(*) as int)`,
        totalMovies: sql<number>`cast(sum(case when type = 'movie' then 1 else 0 end) as int)`,
        totalSeries: sql<number>`cast(sum(case when type = 'series' then 1 else 0 end) as int)`,
        totalNews: sql<number>`cast(sum(case when type = 'news' then 1 else 0 end) as int)`,
        totalViews: sql<number>`cast(sum(view_count) as int)`,
        featuredCount: sql<number>`cast(sum(case when is_featured then 1 else 0 end) as int)`,
        trendingCount: sql<number>`cast(sum(case when is_trending then 1 else 0 end) as int)`,
      })
      .from(contentTable);

    res.json(totals);
  } catch (err) {
    req.log.error({ err }, "Error fetching platform stats");
    res.status(500).json({ error: "Failed to fetch platform stats" });
  }
});

router.get("/by-genre", async (req, res) => {
  try {
    const stats = await db
      .select({
        genre: contentTable.genre,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(contentTable)
      .groupBy(contentTable.genre)
      .orderBy(sql`count(*) desc`);
    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Error fetching genre stats");
    res.status(500).json({ error: "Failed to fetch genre stats" });
  }
});

router.get("/by-type", async (req, res) => {
  try {
    const stats = await db
      .select({
        type: contentTable.type,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(contentTable)
      .groupBy(contentTable.type)
      .orderBy(sql`count(*) desc`);
    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Error fetching type stats");
    res.status(500).json({ error: "Failed to fetch type stats" });
  }
});

export default router;
