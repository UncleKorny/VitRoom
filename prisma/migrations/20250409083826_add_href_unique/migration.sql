/*
  Warnings:

  - A unique constraint covering the columns `[href]` on the table `Social` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Social_href_key" ON "Social"("href");
