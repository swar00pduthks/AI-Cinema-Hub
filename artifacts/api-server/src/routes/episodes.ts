import { Router, type IRouter } from "express";
import { db, episodesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const contentId = Number(req.query.contentId);
    if (!contentId) return res.status(400).json({ error: "contentId is required" });
    const season = req.query.season ? Number(req.query.season) : undefined;
    const conditions = [eq(episodesTable.contentId, contentId)];
    if (season) conditions.push(eq(episodesTable.season, season));
    const episodes = await db.select().from(episodesTable).where(and(...conditions));
    res.json(episodes);
  } catch (err) {
    req.log.error({ err }, "Error fetching episodes");
    res.status(500).json({ error: "Failed to fetch episodes" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [ep] = await db.insert(episodesTable).values({
      contentId: body.contentId,
      season: body.season || 1,
      episodeNumber: body.episodeNumber,
      title: body.title,
      description: body.description,
      thumbnailUrl: body.thumbnailUrl || null,
      videoUrl: body.videoUrl || null,
      duration: body.duration || null,
    }).returning();
    res.status(201).json(ep);
  } catch (err) {
    req.log.error({ err }, "Error creating episode");
    res.status(500).json({ error: "Failed to create episode" });
  }
});

export default router;
