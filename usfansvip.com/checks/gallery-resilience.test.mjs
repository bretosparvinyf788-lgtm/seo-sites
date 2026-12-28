import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
test('style columns fit narrow panels without shrinking square thumbnails',()=>{
  let columns;
  const root={children:Array(40),clientWidth:232,style:{setProperty:(name,value)=>{if(name==='--style-columns')columns=value}}};
  const context=vm.createContext({root,getComputedStyle:()=>({getPropertyValue:()=>70}),matchMedia:()=>({matches:false})});
  vm.runInContext(source.slice(source.indexOf('function fitStyleColumns('),source.indexOf('\n',source.indexOf('function fitStyleColumns('))),context);
  vm.runInContext('fitStyleColumns(root)',context);
  assert.equal(columns,3);
  root.clientWidth=472;
  vm.runInContext('fitStyleColumns(root)',context);
  assert.equal(columns,6);
  root.children=Array(6);
  vm.runInContext('fitStyleColumns(root)',context);
  assert.equal(columns,6);
});
test('rerender releases detached image requests and preserves the three-request queue',()=>{
  class Image extends EventTarget {
    dataset={src:'https://example.test/photo.jpg'};
    isConnected=true;
    complete=false;
  }
  const context=vm.createContext({queueMicrotask,Image});
  vm.runInContext(source.slice(source.indexOf('let galleryObservers='),source.indexOf('function observeGalleryImages')),context);
  vm.runInContext(`var first=Array.from({length:5},()=>new Image());galleryImageQueue.push(...first);pumpGalleryImages();`,context);
  assert.equal(vm.runInContext('activeGalleryImages',context),3);
  vm.runInContext(`first.forEach(i=>i.isConnected=false);resetGalleryImages();var next=new Image();galleryImageQueue.push(next);pumpGalleryImages();`,context);
  assert.equal(vm.runInContext('activeGalleryImages',context),1);
  assert.equal(vm.runInContext('next.src',context),'https://example.test/photo.jpg');
  context.Event=Event;
  vm.runInContext('next.dispatchEvent(new Event("load"))',context);
  // The detached requests can finish later without consuming new queue slots.
  vm.runInContext('first.forEach(i=>i.dispatchEvent(new Event("load")))',context);
  assert.equal(vm.runInContext('activeGalleryImages',context),0);
});

test('a failed optional gallery still renders the product',async()=>{
  let rendered=0;
  const context=vm.createContext({
    location:{pathname:'/product/7939180544/'},lang:'en',encodeURIComponent,
    readData:async url=>{if(url.includes('/galleries/'))throw Error('temporary gallery failure');return {id:'7939180544'}},
    render:()=>rendered++,app:{innerHTML:''},document:{getElementById:()=>({})}
  });
  vm.runInContext(source.slice(source.indexOf('async function load()')).replace(/load\(\);\s*$/,''),context);
  await vm.runInContext('load()',context);
  assert.equal(rendered,1);
  assert.equal(context.catalog[0].id,'7939180544');
  assert.deepEqual(Object.keys(context.galleries['7939180544']),[]);
});
