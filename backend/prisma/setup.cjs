require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const db = new PrismaClient();
async function main(){
  const sql = readFileSync(join(__dirname,'migrations/20261221000000_initial/migration.sql'),'utf8');
  const statements=sql.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean)
    .map(s=>s.replace(/^CREATE TABLE /,'CREATE TABLE IF NOT EXISTS ').replace(/^CREATE UNIQUE INDEX /,'CREATE UNIQUE INDEX IF NOT EXISTS ').replace(/^CREATE INDEX /,'CREATE INDEX IF NOT EXISTS '));
  await db.$transaction(async tx=>{for(const s of statements)await tx.$executeRawUnsafe(s);});
  console.log('Database initialized');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>db.$disconnect());
