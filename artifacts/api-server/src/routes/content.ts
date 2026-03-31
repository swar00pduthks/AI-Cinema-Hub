import { Router, type IRouter } from "express";
import { db, contentTable, episodesTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";

const router: IRouter = Router();

// Consumer-facing: only approved content
router.get("/featured", async (req, res) => {
  try {
    const featured = await db
      .select()
      .from(contentTable)
      .where(and(eq(contentTable.isFeatured, true), eq(contentTable.status, "approved")))
      .orderBy(desc(contentTable.viewCount))
      .limit(5);
    res.json(featured);
  } catch (err) {
    req.log.error({ err }, "Error fetching featured content");
    res.status(500).json({ error: "Failed to fetch featured content" });
  }
});

router.get("/trending", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const trending = await db
      .select()
      .from(contentTable)
      .where(and(eq(contentTable.isTrending, true), eq(contentTable.status, "approved")))
      .orderBy(desc(contentTable.viewCount))
      .limit(limit);
    res.json(trending);
  } catch (err) {
    req.log.error({ err }, "Error fetching trending content");
    res.status(500).json({ error: "Failed to fetch trending content" });
  }
});

router.get("/new-releases", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const newReleases = await db
      .select()
      .from(contentTable)
      .where(eq(contentTable.status, "approved"))
      .orderBy(desc(contentTable.createdAt))
      .limit(limit);
    res.json(newReleases);
  } catch (err) {
    req.log.error({ err }, "Error fetching new releases");
    res.status(500).json({ error: "Failed to fetch new releases" });
  }
});

// Consumer list — approved only
router.get("/", async (req, res) => {
  try {
    const { type, genre, limit, offset } = req.query;
    const conditions = [eq(contentTable.status, "approved")];
    if (type) conditions.push(eq(contentTable.type, type as "movie" | "series" | "news"));
    if (genre) conditions.push(eq(contentTable.genre, genre as string));

    const items = await db
      .select()
      .from(contentTable)
      .where(and(...conditions))
      .orderBy(desc(contentTable.createdAt))
      .limit(Number(limit) || 100)
      .offset(Number(offset) || 0);

    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Error fetching content");
    res.status(500).json({ error: "Failed to fetch content" });
  }
});

// Create — always starts as pending
router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [item] = await db
      .insert(contentTable)
      .values({
        title: body.title,
        description: body.description,
        type: body.type,
        genre: body.genre,
        thumbnailUrl: body.thumbnailUrl,
        bannerUrl: body.bannerUrl,
        videoUrl: body.videoUrl || null,
        releaseYear: body.releaseYear,
        rating: body.rating,
        duration: body.duration || null,
        isFeatured: body.isFeatured || false,
        isTrending: body.isTrending || false,
        aiModel: body.aiModel || null,
        tags: body.tags || null,
        status: "pending",
      })
      .returning();
    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Error creating content");
    res.status(500).json({ error: "Failed to create content" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [item] = await db.select().from(contentTable).where(eq(contentTable.id, id));
    if (!item) return res.status(404).json({ error: "Content not found" });
    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Error fetching content by id");
    res.status(500).json({ error: "Failed to fetch content" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body;
    const [item] = await db
      .update(contentTable)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(contentTable.id, id))
      .returning();
    if (!item) return res.status(404).json({ error: "Content not found" });
    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Error updating content");
    res.status(500).json({ error: "Failed to update content" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(contentTable).where(eq(contentTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting content");
    res.status(500).json({ error: "Failed to delete content" });
  }
});

export default router;
