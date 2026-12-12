CREATE TABLE "pack_trial" (
	"device_id" text NOT NULL,
	"pack_id" text NOT NULL,
	"ip_hash" text NOT NULL,
	"room_code" text NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "pack_trial_device_id_pack_id_pk" PRIMARY KEY("device_id","pack_id")
);
--> statement-breakpoint
CREATE INDEX "pack_trial_ip_started_idx" ON "pack_trial" USING btree ("ip_hash","started_at");