import { Router, type IRouter } from "express";
import { db, contentTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const genreData = await db
      .select({
        genre: contentTable.genre,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(contentTable)
      .groupBy(contentTable.genre)
      .orderBy(contentTable.genre);

    const genres = genreData.map((g, i) => ({
      id: i + 1,
      name: g.genre,
      slug: g.genre.toLowerCase().replace(/\s+/g, "-"),
      contentCount: g.count,
    }));
    res.json(genres);
  } catch (err) {
    req.log.error({ err }, "Error fetching genres");
    res.status(500).json({ error: "Failed to fetch genres" });
  }
});

export default router;
