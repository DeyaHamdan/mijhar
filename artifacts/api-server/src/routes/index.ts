import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import itemsRouter from "./items";
import newsletterRouter from "./newsletter";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(itemsRouter);
router.use(newsletterRouter);

export default router;
