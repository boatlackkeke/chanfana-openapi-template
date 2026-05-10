-- Migration number: 0002 	 2026-05-10T00:00:00.000Z
CREATE TABLE IF NOT EXISTS video_jobs (
    id TEXT PRIMARY KEY NOT NULL,
    input_url TEXT NOT NULL,
    start_time REAL NOT NULL,
    end_time REAL NOT NULL,
    output_format TEXT NOT NULL DEFAULT 'mp4',
    status TEXT NOT NULL DEFAULT 'pending',
    output_url TEXT,
    error_message TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
