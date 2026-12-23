const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = __dirname;
const file = path.join(root,'backend','.env');
const defaults = {JWT_SECRET:crypto.randomBytes(32).toString('hex'),DATABASE_URL:'file:./dev.db',PORT:'5000',FRONTEND_ORIGIN:'http://localhost:3000',EVIDENCE_DIR:'uploads',ALLOW_EXTERNAL_LOG_ANALYSIS:'false'};
let content = fs.existsSync(file) ? fs.readFileSync(file,'utf8') : '';
for (const [key,value] of Object.entries(defaults)) {
  if (!new RegExp('^\\s*'+key+'\\s*=','m').test(content)) content += '\n'+key+'='+value+'\n';
}
fs.writeFileSync(file,content,{mode:0o600});
console.log('Local configuration prepared. Existing values preserved.');
