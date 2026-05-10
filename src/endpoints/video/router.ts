import { Hono } from "hono";
import { fromHono } from "chanfana";
import { VideoCutCreate } from "./videoCutCreate";
import { VideoCutRead } from "./videoCutRead";
import { VideoCutList } from "./videoCutList";

export const videoRouter = fromHono(new Hono());

videoRouter.get("/cut", VideoCutList);
videoRouter.post("/cut", VideoCutCreate);
videoRouter.get("/cut/:jobId", VideoCutRead);
