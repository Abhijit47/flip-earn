ALTER TABLE "chat" ADD COLUMN "buyer_id" uuid NOT NULL;
ALTER TABLE "chat" DROP COLUMN "user_id";