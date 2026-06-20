import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, usersTable, postsTable, likesTable, followsTable, commentsTable } from "@workspace/db";
import {
  CreateUserBody,
  GetUserParams,
  UpdateUserParams,
  UpdateUserBody,
  GetUserStatsParams,
  GetUserPostsParams,
  GetFollowersParams,
  GetFollowingParams,
  ToggleFollowParams,
  ToggleFollowBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/users", async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })));
});

router.post("/users", async (req, res): Promise<void> => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [user] = await db.insert(usersTable).values(parsed.data).returning();
  res.status(201).json({ ...user, createdAt: user.createdAt.toISOString() });
});

router.get("/users/:id", async (req, res): Promise<void> => {
  const params = GetUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ ...user, createdAt: user.createdAt.toISOString() });
});

router.patch("/users/:id", async (req, res): Promise<void> => {
  const params = UpdateUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateUserBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [user] = await db.update(usersTable).set(body.data).where(eq(usersTable.id, params.data.id)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ ...user, createdAt: user.createdAt.toISOString() });
});

router.get("/users/:id/stats", async (req, res): Promise<void> => {
  const params = GetUserStatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = params.data.id;

  const [followerCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(followsTable)
    .where(eq(followsTable.followingId, userId));

  const [followingCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(followsTable)
    .where(eq(followsTable.followerId, userId));

  const [postCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(postsTable)
    .where(eq(postsTable.authorId, userId));

  res.json({
    userId,
    followerCount: followerCount?.count ?? 0,
    followingCount: followingCount?.count ?? 0,
    postCount: postCount?.count ?? 0,
  });
});

router.get("/users/:id/posts", async (req, res): Promise<void> => {
  const params = GetUserPostsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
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
    })
    .from(postsTable)
    .innerJoin(usersTable, eq(postsTable.authorId, usersTable.id))
    .where(eq(postsTable.authorId, params.data.id))
    .orderBy(sql`${postsTable.createdAt} desc`);

  res.json(rows.map((r) => ({
    ...r,
    likedByCurrentUser: false,
    createdAt: r.createdAt.toISOString(),
  })));
});

router.get("/users/:id/followers", async (req, res): Promise<void> => {
  const params = GetFollowersParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await db
    .select({ u: usersTable })
    .from(followsTable)
    .innerJoin(usersTable, eq(followsTable.followerId, usersTable.id))
    .where(eq(followsTable.followingId, params.data.id));

  res.json(rows.map((r) => ({ ...r.u, createdAt: r.u.createdAt.toISOString() })));
});

router.get("/users/:id/following", async (req, res): Promise<void> => {
  const params = GetFollowingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await db
    .select({ u: usersTable })
    .from(followsTable)
    .innerJoin(usersTable, eq(followsTable.followingId, usersTable.id))
    .where(eq(followsTable.followerId, params.data.id));

  res.json(rows.map((r) => ({ ...r.u, createdAt: r.u.createdAt.toISOString() })));
});

router.post("/users/:id/follow", async (req, res): Promise<void> => {
  const params = ToggleFollowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = ToggleFollowBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const followingId = params.data.id;
  const followerId = body.data.followerId;

  const [existing] = await db
    .select()
    .from(followsTable)
    .where(eq(followsTable.followerId, followerId))
    .where(eq(followsTable.followingId, followingId));

  if (existing) {
    await db
      .delete(followsTable)
      .where(eq(followsTable.followerId, followerId))
      .where(eq(followsTable.followingId, followingId));
    res.json({ following: false });
  } else {
    await db.insert(followsTable).values({ followerId, followingId });
    res.json({ following: true });
  }
});

export default router;
