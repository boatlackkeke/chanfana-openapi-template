import { contentJson, OpenAPIRoute } from "chanfana";
import { AppContext } from "../../types";
import { z } from "zod";
import { videoJob } from "./base";

export class VideoCutRead extends OpenAPIRoute {
	public schema = {
		tags: ["Video"],
		summary: "Get a video cutting job by ID",
		request: {
			params: z.object({
				jobId: z.string().uuid().describe("Video job ID"),
			}),
		},
		responses: {
			"200": {
				description: "Video job details",
				...contentJson({
					success: Boolean,
					result: videoJob,
				}),
			},
			"404": {
				description: "Job not found",
				...contentJson({
					success: Boolean,
					errors: z.array(
						z.object({ code: z.number(), message: z.string() }),
					),
				}),
			},
		},
	};

	public async handle(c: AppContext) {
		const data = await this.getValidatedData<typeof this.schema>();
		const { jobId } = data.params;

		const job = await c.env.DB.prepare(
			"SELECT * FROM video_jobs WHERE id = ?",
		)
			.bind(jobId)
			.first();

		if (!job) {
			return c.json(
				{
					success: false,
					errors: [{ code: 4040, message: "Video job not found" }],
				},
				404,
			);
		}

		return {
			success: true,
			result: job,
		};
	}
}
