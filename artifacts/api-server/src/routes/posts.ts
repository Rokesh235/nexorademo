import { Router } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, postsTable, usersTable, likesTable, commentsTable } from "@workspace/db";
import {
  CreatePostBody,
  GetPostParams,
  DeletePostParams,
  ToggleLikeParams,
  ToggleLikeBody,
} from "@workspace/api-zod";

const router = Router();

const buildPostRows = async (currentUserId?: number) => {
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
      likedByCurrentUser: currentUserId
        ? sql<boolean>`exists(select 1 from likes where likes.post_id = ${postsTable.id} and likes.user_id = ${currentUserId})`
        : sql<boolean>`false`,
    })
    .from(postsTable)
    .innerJoin(usersTable, eq(postsTable.authorId, usersTable.id))
    .orderBy(desc(postsTable.createdAt));

  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
};

router.get("/posts", async (req, res): Promise<void> => {
  const currentUserId = req.query.userId ? parseInt(String(req.query.userId), 10) : undefined;
  const posts = await buildPostRows(currentUserId);
  res.json(posts);
});

router.get("/posts/trending", async (_req, res): Promise<void> => {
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
    })
    .from(postsTable)
    .innerJoin(usersTable, eq(postsTable.authorId, usersTable.id))
    .orderBy(sql`(select count(*) from likes where likes.post_id = ${postsTable.id}) desc, ${postsTable.createdAt} desc`);

  res.json(rows.map((r) => ({ ...r, likedByCurrentUser: false, createdAt: r.createdAt.toISOString() })));
});

router.get("/posts/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [row] = await db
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
    })
    .from(postsTable)
    .innerJoin(usersTable, eq(postsTable.authorId, usersTable.id))
    .where(eq(postsTable.id, id));

  if (!row) { res.status(404).json({ error: "Post not found" }); return; }
  res.json({ ...row, likedByCurrentUser: false, createdAt: row.createdAt.toISOString() });
});

router.post("/posts", async (req, res): Promise<void> => {
  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [post] = await db.insert(postsTable).values(parsed.data).returning();
  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, post.authorId));
  res.status(201).json({
    ...post,
    authorUsername: author.username,
    authorDisplayName: author.displayName,
    authorAvatarUrl: author.avatarUrl,
    likeCount: 0,
    commentCount: 0,
    likedByCurrentUser: false,
    createdAt: post.createdAt.toISOString(),
  });
});

router.delete("/posts/:id", async (req, res): Promise<void> => {
  const params = DeletePostParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(postsTable).where(eq(postsTable.id, params.data.id));
  res.sendStatus(204);
});

router.post("/posts/:id/like", async (req, res): Promise<void> => {
  const params = ToggleLikeParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const body = ToggleLikeBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const postId = params.data.id;
  const userId = body.data.userId;

  const [existing] = await db
    .select()
    .from(likesTable)
    .where(eq(likesTable.postId, postId))
    .where(eq(likesTable.userId, userId));

  if (existing) {
    await db.delete(likesTable).where(eq(likesTable.postId, postId)).where(eq(likesTable.userId, userId));
  } else {
    await db.insert(likesTable).values({ postId, userId });
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(likesTable)
    .where(eq(likesTable.postId, postId));

  res.json({ liked: !existing, likeCount: count });
});

export default router;
