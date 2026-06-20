import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import postsRouter from "./posts";
import commentsRouter from "./comments";
import feedRouter from "./feed";
import sessionRouter from "./session";

const router: IRouter = Router();

router.use(healthRouter);
router.use(sessionRouter);
router.use(usersRouter);
router.use(postsRouter);
router.use(commentsRouter);
router.use(feedRouter);

export default router;
