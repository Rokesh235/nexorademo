import { Router } from "express";
import { eq, sql, desc, inArray } from "drizzle-orm";
import { db, postsTable, usersTable, followsTable } from "@workspace/db";
import { GetFeedParams } from "@workspace/api-zod";

const router = Router();

router.get("/feed/:userId", async (req, res): Promise<void> => {
  const params = GetFeedParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const userId = params.data.userId;

  const followed = await db
    .select({ followingId: followsTable.followingId })
    .from(followsTable)
    .where(eq(followsTable.followerId, userId));

  const followingIds = followed.map((f) => f.followingId);

  if (followingIds.length === 0) {
    res.json([]);
    return;
  }

  const rows = await db
    .select({
      id: postsTable.id,
      content: postsTable.content,
      imageUrl: postsTable.imageUrl,
      authorId: postsTable.authorId,
      createdAt: postsTable.createdAt,
      authorUsername: usersTable.username,
      authorDisplayName: usersTable.displayName,
      authorAvatarUrl: usersTable.avatarUrl,
      likeCount: sql<number>`(select count(*)::int from likes where likes.post_id = ${postsTable.id})`,
      commentCount: sql<number>`(select count(*)::int from comments where comments.post_id = ${postsTable.id})`,
      likedByCurrentUser: sql<boolean>`exists(select 1 from likes where likes.post_id = ${postsTable.id} and likes.user_id = ${userId})`,
    })
    .from(postsTable)
    .innerJoin(usersTable, eq(postsTable.authorId, usersTable.id))
    .where(inArray(postsTable.authorId, followingIds))
    .orderBy(desc(postsTable.createdAt));

  res.json(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })));
});

export default router;
