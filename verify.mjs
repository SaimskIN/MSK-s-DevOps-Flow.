import assert from 'node:assert/strict'
import {build} from 'esbuild'
const {outputFiles}=await build({stdin:{contents:"export * from './course';export * from './te'",resolveDir:process.cwd()},write:false,bundle:true,format:'esm'})
const data=await import('data:application/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const {path,labs,study,question,topics,project,telugu}=data
assert.equal(new Set(path).size,19)
for(const j of path){
 assert.equal(telugu[j].length,3)
 assert.equal(topics[j].length,10)
 assert.equal(labs[j].length,5)
 assert.equal(study[j].length,13)
 const bank=new Set()
 for(let n=0;n<50;n++){
 const [q,a]=question(j,n)
 assert(q&&a&&!/undefined/.test(q+a))
 bank.add(q)
 }
 assert.equal(bank.size,50)
}
assert.equal(project.length,11)
console.log('Checked 19 modules, 950 prompts with answers, Telugu supplements, lab structure and release project.')
