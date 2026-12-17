const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
const questions=require('../src/data/pdfV3Questions.json');
function load(file){const api={};const code=ts.transpileModule(fs.readFileSync(require.resolve(file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText;new Function('require','exports',code)(require,api);return api;}
const {parseRichContent}=load('../src/utils/richContent.ts');const {typesetMath}=load('../src/utils/mathTypesetting.ts');
test('all individually identified PDF questions and split variants are present',()=>{
assert.equal(questions.length,54);assert.equal(new Set(questions.map(q=>q.id)).size,54);
for(let i=1;i<=30;i++)assert.ok(questions.some(q=>q.sourceCode==='OQ'+i));
assert.equal(questions.filter(q=>q.topic==='probability').length,47);assert.equal(questions.filter(q=>q.topic==='brainteaser').length,7);
assert.equal(questions.filter(q=>q.theme==='audit:incomplete').length,1);
for(const q of questions){assert.ok(q.statement.length>110,q.sourceCode);assert.ok(q.explanation.length>600,q.sourceCode);assert.ok(q.sourcePage>=4&&q.sourcePage<=18);for(const token of parseRichContent(q.explanation))if(token.type==='math_block')assert.ok(typesetMath(token.content).xml.includes('<path'));}
});
test('original PDF and nineteen page renders are retained as source assets',()=>{
for(let i=1;i<=19;i++){const f=require('node:path').join(__dirname,'../assets/fiches/brainteasers-v3/page-'+String(i).padStart(2,'0')+'.jpg');assert.ok(fs.statSync(f).size>5000);}
assert.ok(fs.statSync(require('node:path').join(__dirname,'../assets/fiches/brainteasers-v3.pdf')).size>300000);
});
