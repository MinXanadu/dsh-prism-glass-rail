import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createPanes } from '../panes.mjs';
const text = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
const pkg = JSON.parse(text('package.json'));

test('one identity across host, client, configuration and patch', () => {
  assert.ok(text('index.js').includes(`export const name = '${pkg.name}'`));
  assert.ok(text('client.js').includes(`id: '${pkg.name}'`));
  assert.ok(text('client.js').includes(`key:'${pkg.name}'`));
  assert.ok(text(pkg.dsh.bundle.patch).includes(`name: '${pkg.name}'`));
  assert.equal(pkg.dsh.client.platform, 'web');
  assert.ok(statSync(new URL('../'+pkg.exports['./icon'], import.meta.url)).size <= 256*1024);
});

for (const lang of ['zh','en']) test(`packaged metadata: ${lang}`, () => {
  const {meta} = JSON.parse(text(`locale/${lang}.json`));
  assert.ok(meta.title && meta.description && meta.description.includes('Electron'));
  assert.match(text(meta.detail).trim(), /^!\[[^\]]+\]\(preview\.png\)$/);
  const image = readFileSync(new URL('../docs/preview.png', import.meta.url));
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
});

function fixture(failSecond=false) {
  const detached=[],rects=[];
  let n=0;
  const glass={attach:()=>failSecond && n===1 ? 0 : ++n, detach:id=>detached.push(id),
    setRect:(id,r)=>rects.push([id,r.width,r.height]),setStyle(){},setTint(){}};
  const win={getNativeWindowHandle:()=>null,getContentSize:()=>[1200,800]};
  return {create:()=>createPanes(glass,win),detached,rects};
}
const rect={x:0,y:0,width:240,height:640};
test('resize, zoom, per-side visibility and cleanup', () => {
  const {create,rects,detached}=fixture();
  const panes=create();
  panes.configure([true,true],50,null);
  assert.deepEqual(panes.paint([rect,rect],1.25),[true,true]);
  assert.deepEqual(rects,[[1,300,800],[2,300,800]]);
  panes.paint([rect,rect],1.25);
  assert.equal(rects.length,2);
  panes.configure([false,true],0,null);
  assert.deepEqual(panes.paint([rect,rect],1),[false,true]);
  assert.deepEqual(panes.paint([null,{...rect,x:NaN}],1),[false,false]);
  panes.close(); panes.close();
  assert.deepEqual(detached,[1,2]);
});
test('a partial attach releases the first pane', () => {
  const {create,detached}=fixture(true);
  assert.throws(create,/Cannot attach sidebar/);
  assert.deepEqual(detached,[1]);
});
