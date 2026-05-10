import { contentJson, OpenAPIRoute } from "chanfana";
import { AppContext } from "../../types";
import { z } from "zod";
import { videoJob } from "./base";

export class VideoCutCreate extends OpenAPIRoute {
	public schema = {
		tags: ["Video"],
		summary: "Submit a video cutting job",
		request: {
			body: contentJson(
				z.object({
					input_url: z.string().url().describe("URL of the source video"),
					start_time: z.number().min(0).describe("Start time in seconds"),
					end_time: z.number().min(0).describe("End time in seconds"),
					output_format: z
						.enum(["mp4", "webm", "mov"])
						.optional()
						.default("mp4")
						.describe("Output container format"),
				}),
			),
		},
		responses: {
			"201": {
				description: "Video cutting job created",
				...contentJson({
					success: Boolean,
					result: videoJob,
				}),
			},
			"400": {
				description: "Invalid input",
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
		const { input_url, start_time, end_time, output_format } = data.body;

		if (end_time <= start_time) {
			return c.json(
				{
					success: false,
					errors: [
						{
							code: 4001,
							message: "end_time must be greater than start_time",
						},
					],
				},
				400,
			);
		}

		const id = crypto.randomUUID();
		const now = new Date().toISOString();

		await c.env.DB.prepare(
			`INSERT INTO video_jobs (id, input_url, start_time, end_time, output_format, status, output_url, error_message, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'pending', NULL, NULL, ?, ?)`,
		)
			.bind(id, input_url, start_time, end_time, output_format, now, now)
			.run();

		return c.json(
			{
				success: true,
				result: {
					id,
					input_url,
					start_time,
					end_time,
					output_format,
					status: "pending",
					output_url: null,
					error_message: null,
					created_at: now,
					updated_at: now,
				},
			},
			201,
		);
	}
}
