import { Router, type IRouter } from "express";
import { db, contentTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";

const router: IRouter = Router();

// Admin list — all statuses, filterable
router.get("/content", async (req, res) => {
  try {
    const { status, type, limit, offset } = req.query;
    const conditions = [];
    if (status) conditions.push(eq(contentTable.status, status as "pending" | "approved" | "rejected"));
    if (type) conditions.push(eq(contentTable.type, type as "movie" | "series" | "news"));

    const items = await db
      .select()
      .from(contentTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(contentTable.createdAt))
      .limit(Number(limit) || 200)
      .offset(Number(offset) || 0);

    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Error fetching admin content list");
    res.status(500).json({ error: "Failed to fetch content" });
  }
});

// Approve
router.post("/content/:id/approve", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [item] = await db
      .update(contentTable)
      .set({ status: "approved", rejectionReason: null, reviewedAt: new Date(), updatedAt: new Date() })
      .where(eq(contentTable.id, id))
      .returning();
    if (!item) return res.status(404).json({ error: "Content not found" });
    req.log.info({ id }, "Content approved");
    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Error approving content");
    res.status(500).json({ error: "Failed to approve content" });
  }
});

// Reject with reason
router.post("/content/:id/reject", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ error: "rejection reason is required" });
    const [item] = await db
      .update(contentTable)
      .set({ status: "rejected", rejectionReason: reason, reviewedAt: new Date(), updatedAt: new Date() })
      .where(eq(contentTable.id, id))
      .returning();
    if (!item) return res.status(404).json({ error: "Content not found" });
    req.log.info({ id, reason }, "Content rejected");
    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Error rejecting content");
    res.status(500).json({ error: "Failed to reject content" });
  }
});

// Admin stats with pending/approved/rejected breakdown
router.get("/stats", async (req, res) => {
  try {
    const [stats] = await db
      .select({
        totalContent: sql<number>`cast(count(*) as int)`,
        totalMovies: sql<number>`cast(sum(case when type = 'movie' then 1 else 0 end) as int)`,
        totalSeries: sql<number>`cast(sum(case when type = 'series' then 1 else 0 end) as int)`,
        totalNews: sql<number>`cast(sum(case when type = 'news' then 1 else 0 end) as int)`,
        totalViews: sql<number>`cast(sum(view_count) as int)`,
        pendingCount: sql<number>`cast(sum(case when status = 'pending' then 1 else 0 end) as int)`,
        approvedCount: sql<number>`cast(sum(case when status = 'approved' then 1 else 0 end) as int)`,
        rejectedCount: sql<number>`cast(sum(case when status = 'rejected' then 1 else 0 end) as int)`,
      })
      .from(contentTable);
    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Error fetching admin stats");
    res.status(500).json({ error: "Failed to fetch admin stats" });
  }
});

export default router;
