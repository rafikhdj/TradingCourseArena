const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
function load(file){const api={};const code=ts.transpileModule(fs.readFileSync(require.resolve(file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText;new Function('require','exports',code)(require,api);return api;}
const {studyReferenceSheets,findReferenceSheets}=load('../src/data/studyReferenceSheets.ts');
const {typesetMath}=load('../src/utils/mathTypesetting.ts');
test('appendix formulas render offline with explicit explanations',()=>{
assert.equal(new Set(studyReferenceSheets.map(s=>s.id)).size,studyReferenceSheets.length);
for(const group of ['series','distributions','methods'])assert.ok(findReferenceSheets(group,'').length>=4);
for(const sheet of studyReferenceSheets){const rendered=typesetMath(sheet.formula);assert.ok(rendered.xml.includes('<path'),sheet.id);assert.ok(sheet.explanation.length>200,sheet.id);}
});
test('search ignores accents and case while preserving the chosen section',()=>{
assert.ok(findReferenceSheets('series','GEOMETRIQUE').length>=2);
assert.ok(findReferenceSheets('methods','esperance produit').some(s=>s.id==='products'));
assert.equal(findReferenceSheets('distributions','geometrique').length,1);
assert.equal(findReferenceSheets('series','binomiale').length,0);
});
