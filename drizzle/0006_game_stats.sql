CREATE TABLE "game_result" (
	"id" text PRIMARY KEY NOT NULL,
	"game_id" text NOT NULL,
	"room_code" text NOT NULL,
	"player_count" integer NOT NULL,
	"ended_by" text NOT NULL,
	"players" jsonb NOT NULL,
	"started_at" timestamp NOT NULL,
	"ended_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "game_result_player" (
	"result_id" text NOT NULL,
	"user_id" text NOT NULL,
	"game_id" text NOT NULL,
	"name" text NOT NULL,
	"outcome" text NOT NULL,
	"place" integer NOT NULL,
	"ended_at" timestamp NOT NULL,
	CONSTRAINT "game_result_player_result_id_user_id_pk" PRIMARY KEY("result_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "user_game_stats" (
	"user_id" text NOT NULL,
	"game_id" text NOT NULL,
	"played" integer DEFAULT 0 NOT NULL,
	"wins" integer DEFAULT 0 NOT NULL,
	"losses" integer DEFAULT 0 NOT NULL,
	"draws" integer DEFAULT 0 NOT NULL,
	"current_streak" integer DEFAULT 0 NOT NULL,
	"best_streak" integer DEFAULT 0 NOT NULL,
	"last_played_at" timestamp NOT NULL,
	CONSTRAINT "user_game_stats_user_id_game_id_pk" PRIMARY KEY("user_id","game_id")
);
--> statement-breakpoint
ALTER TABLE "game_result_player" ADD CONSTRAINT "game_result_player_result_id_game_result_id_fk" FOREIGN KEY ("result_id") REFERENCES "public"."game_result"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_result_player" ADD CONSTRAINT "game_result_player_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_game_stats" ADD CONSTRAINT "user_game_stats_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "game_result_ended_idx" ON "game_result" USING btree ("ended_at");--> statement-breakpoint
CREATE INDEX "game_result_player_user_idx" ON "game_result_player" USING btree ("user_id","ended_at");--> statement-breakpoint
CREATE INDEX "game_result_player_user_game_idx" ON "game_result_player" USING btree ("user_id","game_id");