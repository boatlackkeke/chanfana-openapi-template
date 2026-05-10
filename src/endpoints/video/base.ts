import { z } from "zod";

export const videoJob = z.object({
	id: z.string().uuid(),
	input_url: z.string().url(),
	start_time: z.number().min(0),
	end_time: z.number().min(0),
	output_format: z.enum(["mp4", "webm", "mov"]),
	status: z.enum(["pending", "processing", "completed", "failed"]),
	output_url: z.string().url().nullable(),
	error_message: z.string().nullable(),
	created_at: z.string().datetime(),
	updated_at: z.string().datetime(),
});

export const VideoJobModel = {
	tableName: "video_jobs",
	primaryKeys: ["id"],
	schema: videoJob,
	serializer: (obj: Record<string, string | number | boolean | null>) => obj,
	serializerObject: videoJob,
};
