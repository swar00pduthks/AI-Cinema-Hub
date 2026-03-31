import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contentRouter from "./content";
import episodesRouter from "./episodes";
import genresRouter from "./genres";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/content", contentRouter);
router.use("/episodes", episodesRouter);
router.use("/genres", genresRouter);
router.use("/stats", statsRouter);

export default router;
