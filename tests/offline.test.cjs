const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
function harness(scope='https://school.example/yoyaku/',failInstall=false){
 const callbacks={},stores=new Map(),deleted=[],added=[],claims=[],network=[];
 const cacheApi={async open(key){if(!stores.has(key))stores.set(key,new Map());const store=stores.get(key);return {
 async addAll(reqs){for(const req of reqs){added.push(req.url);store.set(req.url,new Response(req.url))}if(failInstall)throw Error('failed dependency')},
 async match(req){return store.get(typeof req==='string'?req:req.url)}
 }},async keys(){return [...stores.keys()]},async delete(key){deleted.push(key);return stores.delete(key)}};
 const self={registration:{scope},clients:{async claim(){claims.push(true)}},addEventListener:(name,cb)=>callbacks[name]=cb};
 const offline=()=>{throw Error('offline')};
 const fetch=async req=>{network.push(req.url);return offline()};
 vm.runInNewContext(sw,{self,caches:cacheApi,fetch,URL,Request,Response});
 const event=async name=>{let promise;callbacks[name]({waitUntil:p=>{promise=p}});await promise};
 const request=(url,mode='cors',method='GET')=>{let promise;callbacks.fetch({request:{url,mode,method},respondWith:p=>{promise=p}});return promise};
 return {scope,stores,deleted,added,claims,network,event,request};
}
test('all scoped assets are cached and external scripts are version-pinned',async()=>{
 const h=harness();await h.event('install');assert.equal(h.added.length,7);
 assert.ok(h.added.includes(h.scope+'index.html'));assert.ok(h.added.includes(h.scope+'manifest.webmanifest'));
 assert.equal(h.added.filter(x=>x.startsWith('https://unpkg.com/')).length,3);
 assert.ok(h.added.filter(x=>x.startsWith('https://unpkg.com/')).every(x=>/@\d+\.\d+\.\d+\//.test(x)));
});
test('partial install is removed and rejects',async()=>{const h=harness(undefined,true);await assert.rejects(h.event('install'));assert.equal(h.stores.size,0)});
test('activate deletes only earlier versions of this exact scope',async()=>{const h=harness();await h.event('install');const current=[...h.stores.keys()][0];const old=current.replace(/2\.6\.0$/,'1.0.0');const other='manabitane-yoyaku-navi:https://school.example/other/:1.0.0';h.stores.set(old,new Map());h.stores.set(other,new Map());h.stores.set('unrelated-app-cache',new Map());await h.event('activate');assert.deepEqual(h.deleted,[old]);assert.ok(h.stores.has(other)&&h.stores.has('unrelated-app-cache'));assert.equal(h.claims.length,1)});
test('offline navigation returns cached app shell, including query string',async()=>{const h=harness();await h.event('install');const response=await h.request(h.scope+'?lesson=tsubame','navigate');assert.equal(await response.text(),h.scope+'index.html');assert.equal(h.network.length,1)});
test('exact dependency URLs use the cache without network',async()=>{const h=harness();await h.event('install');const url=h.added.find(x=>x.includes('react@'));assert.equal(await (await h.request(url)).text(),url);assert.equal(h.network.length,0)});
test('non-app routes, posts, and arbitrary requests are not intercepted',async()=>{const h=harness();await h.event('install');assert.equal(h.request('https://school.example/other/','navigate'),undefined);assert.equal(h.request(h.scope+'index.html','cors','POST'),undefined);assert.equal(h.request(h.scope+'student-record.json'),undefined);assert.equal(h.request('https://unpkg.com/react@19/umd/react.js'),undefined)});

test('offline navigation to guide uses the guide cache, not the lesson shell',async()=>{const h=harness();await h.event('install');const response=await h.request(h.scope+'guide.html?from=home','navigate');assert.equal(await response.text(),h.scope+'guide.html')});
