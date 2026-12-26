import { Router, type IRouter } from "express";
import healthRouter from "./health";
import poniesRouter from "./ponies";
import ridersRouter from "./riders";
import bookingsRouter from "./bookings";
import dashboardRouter from "./dashboard";
import dressageRouter from "./dressage";
import showingRouter from "./showing";
import bridlewaysRouter from "./bridleways";
import ponyHealthRouter from "./pony-health";
import activitiesRouter from "./activities";
import schoolingPlansRouter from "./schooling-plans";
import showingPlansRouter from "./showing-plans";
import dressageTargetsRouter from "./dressage-targets";
import videoFeedbackRouter from "./video-feedback";
import storageRouter from "./storage";
import yardEventsRouter from "./yard-events";

const router: IRouter = Router();

router.use(healthRouter);
router.use(poniesRouter);
router.use(ridersRouter);
router.use(bookingsRouter);
router.use(dashboardRouter);
router.use(dressageRouter);
router.use(showingRouter);
router.use(bridlewaysRouter);
router.use(ponyHealthRouter);
router.use(activitiesRouter);
router.use(schoolingPlansRouter);
router.use(showingPlansRouter);
router.use(dressageTargetsRouter);
router.use(videoFeedbackRouter);
router.use(storageRouter);
router.use(yardEventsRouter);

export default router;
