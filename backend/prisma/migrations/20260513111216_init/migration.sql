/*
  Warnings:

  - You are about to drop the `WatchedDuration` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "WatchedDuration";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "WatchDuration" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "phoneNumber" TEXT NOT NULL,
    "videoId" TEXT NOT NULL,
    "watchedDuration" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
