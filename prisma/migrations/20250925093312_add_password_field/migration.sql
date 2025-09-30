/*
  Warnings:

  - Added the required column `password` to the `profiles` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
-- 首先添加密码字段，允许为空
ALTER TABLE "public"."profiles" ADD COLUMN "password" TEXT;

-- 为现有用户设置默认密码（使用bcrypt加密的"123456"）
UPDATE "public"."profiles" SET "password" = '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' WHERE "password" IS NULL;

-- 将密码字段设置为必填
ALTER TABLE "public"."profiles" ALTER COLUMN "password" SET NOT NULL;
