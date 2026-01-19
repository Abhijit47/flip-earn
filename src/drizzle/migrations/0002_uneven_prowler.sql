ALTER TABLE "listing" ADD COLUMN "currency" varchar;
ALTER TABLE "user" ADD COLUMN "stream_token" text;
ALTER TABLE "user" ADD COLUMN "expire_time" timestamp;
ALTER TABLE "user" ADD COLUMN "issued_at" timestamp;