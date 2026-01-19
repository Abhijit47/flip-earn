ALTER TABLE "chat" ADD COLUMN "seller_id" uuid NOT NULL;
ALTER TABLE "chat" ADD COLUMN "channel_id" varchar NOT NULL;
ALTER TABLE "chat" ADD COLUMN "channel_type" varchar NOT NULL;
ALTER TABLE "chat" DROP COLUMN "message";
ALTER TABLE "chat" DROP COLUMN "sender";