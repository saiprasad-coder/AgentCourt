const esbuild=require('esbuild'),fs=require('fs'),path=require('path')
const front=path.resolve(__dirname,'../frontend'),out=front+'/public/demo'
fs.mkdirSync(out,{recursive:true})
const chunks=front+'/.next/static/chunks/'
fs.writeFileSync(out+'/style.css',fs.readdirSync(chunks).filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync(chunks+f,'utf8')).join('\n'))
fs.copyFileSync(__dirname+'/index.html',out+'/index.html')
esbuild.buildSync({entryPoints:[__dirname+'/main.jsx'],nodePaths:[front+'/node_modules'],alias:{'next/link':__dirname+'/nav.jsx','next/navigation':__dirname+'/nav.jsx'},jsx:'automatic',bundle:true,minify:true,outfile:out+'/demo.js',define:{'process.env.NODE_ENV':'"production"'}})
const js=out+'/demo.js';fs.writeFileSync(js,fs.readFileSync(js,'utf8').replaceAll('agentcourt-storage','agentcourt-demo-session'))
