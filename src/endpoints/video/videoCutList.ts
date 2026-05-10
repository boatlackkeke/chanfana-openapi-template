import { contentJson, OpenAPIRoute } from "chanfana";
import { AppContext } from "../../types";
import { z } from "zod";
import { videoJob } from "./base";

export class VideoCutList extends OpenAPIRoute {
	public schema = {
		tags: ["Video"],
		summary: "List video cutting jobs",
		request: {
			query: z.object({
				status: z
					.enum(["pending", "processing", "completed", "failed"])
					.optional()
					.describe("Filter by job status"),
				page: z.coerce
					.number()
					.int()
					.min(1)
					.optional()
					.default(1)
					.describe("Page number"),
				per_page: z.coerce
					.number()
					.int()
					.min(1)
					.max(100)
					.optional()
					.default(20)
					.describe("Results per page"),
			}),
		},
		responses: {
			"200": {
				description: "List of video cutting jobs",
				...contentJson({
					success: Boolean,
					result: z.object({
						items: z.array(videoJob),
						total: z.number().int(),
						page: z.number().int(),
						per_page: z.number().int(),
					}),
				}),
			},
		},
	};

	public async handle(c: AppContext) {
		const data = await this.getValidatedData<typeof this.schema>();
		const { status, page, per_page } = data.query;

		const offset = (page - 1) * per_page;

		let countQuery = "SELECT COUNT(*) as count FROM video_jobs";
		let listQuery =
			"SELECT * FROM video_jobs ORDER BY created_at DESC LIMIT ? OFFSET ?";
		const bindings: (string | number)[] = [];

		if (status) {
			countQuery += " WHERE status = ?";
			listQuery =
				"SELECT * FROM video_jobs WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?";
			bindings.push(status);
		}

		const countResult = await c.env.DB.prepare(countQuery)
			.bind(...bindings)
			.first<{ count: number }>();

		const items = await c.env.DB.prepare(listQuery)
			.bind(...bindings, per_page, offset)
			.all();

		return {
			success: true,
			result: {
				items: items.results,
				total: countResult?.count ?? 0,
				page,
				per_page,
			},
		};
	}
}
