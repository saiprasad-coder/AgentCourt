require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
async function main(){
  const email = (process.argv[2] || '').trim().toLowerCase();
  if(!email) throw Error('Usage: node prisma/promote-arbiter.cjs user@example.test');
  const u = await db.user.update({where:{email},data:{role:'ARBITER'},select:{email:true,role:true}});
  console.log('Updated role for',u.email,u.role);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>db.$disconnect());
