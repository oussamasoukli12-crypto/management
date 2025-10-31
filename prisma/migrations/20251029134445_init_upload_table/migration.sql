/*
  Warnings:

  - You are about to drop the column `userId` on the `exceldata` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `exceldata` DROP FOREIGN KEY `ExcelData_userId_fkey`;

-- DropIndex
DROP INDEX `ExcelData_userId_fkey` ON `exceldata`;

-- AlterTable
ALTER TABLE `exceldata` DROP COLUMN `userId`;
