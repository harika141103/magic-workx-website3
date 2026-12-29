const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const motionPath = fs.existsSync(path.resolve(__dirname, '../dist/motion.js')) ? '../dist/motion.js' : '../motion.js';
const code = fs.readFileSync(path.resolve(__dirname, motionPath),'utf8');

function rig({ reduced=false, fine=true, observer=true }={}) {
  class Element {
    constructor(top=1200){
      this.top=top; this.hidden=false; this.events={}; this.classes=new Set(); this.styles=new Map();
      this.classList={add:(...v)=>v.forEach(s=>this.classes.add(s)),remove:(...v)=>v.forEach(s=>this.classes.delete(s)),contains:s=>this.classes.has(s)};
      this.style={setProperty:(key,value)=>this.styles.set(key,value),removeProperty:key=>this.styles.delete(key)};
    }
    getBoundingClientRect(){ return {left:0,top:this.top,width:400,height:500}; }
    addEventListener(name,fn){this.events[name]=fn;}
    fire(name,event={}){this.events[name]?.(event);}
    closest(){return this.classes.has('motion-pending')?this:null;}
  }
  const root=new Element(),hero=new Element(20),portfolio=new Element(),timeline=new Element(),above=new Element(50),below=new Element(),project=new Element();
  portfolio.querySelectorAll=()=>[project].filter(item=>!item.hidden);
  const document={documentElement:root,querySelector:s=>({'.hero-image-frame':hero,'#portfolio-grid':portfolio,'.process-grid':timeline})[s],querySelectorAll:()=>[above,below,project],events:{},addEventListener(name,fn){this.events[name]=fn;}};
  function media(matches){return {matches,listener:null,addEventListener(_,fn){this.listener=fn;},change(next){this.matches=next;this.listener();}};}
  const preference=media(reduced),fineMedia=media(fine);
  const window={innerHeight:800,matchMedia:s=>s.includes('reduced')?preference:fineMedia,events:{},addEventListener(n,f){this.events[n]=f;}};
  const instances=[];
  class IntersectionObserver {
    constructor(callback,options){this.callback=callback;this.options=options;this.items=new Set();instances.push(this);}
    observe(item){this.items.add(item);}
    unobserve(item){this.items.delete(item);}
    disconnect(){this.items.clear();this.disconnected=true;}
    enter(item){this.callback([{target:item,isIntersecting:true}]);}
  }
  if(observer)window.IntersectionObserver=IntersectionObserver;
  let next=0;
  const frames=new Map();
  vm.runInNewContext(code,{window,document,IntersectionObserver,requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},cancelAnimationFrame:id=>frames.delete(id)});
  function frame(){const steps=[...frames.values()];frames.clear();steps.forEach(fn=>fn());}
  return {root,hero,portfolio,timeline,above,below,project,instances,preference,fineMedia,document,window,frames,frame};
}
test('one-shot scroll reveal stages below-view content only and unobserves it',()=>{
 const r=rig();assert.ok(r.root.classes.has('motion-ready')); assert.ok(!r.above.classes.has('motion-pending'));assert.ok(r.below.classes.has('motion-pending'));
 r.instances[0].enter(r.below);assert.ok(r.below.classes.has('motion-in'));assert.ok(!r.below.classes.has('motion-pending'));assert.ok(!r.instances[0].items.has(r.below));
});
test('keyboard focus immediately reveals staged content',()=>{
 const r=rig();r.document.events.focusin({target:r.below});assert.ok(r.below.classes.has('motion-in'));assert.ok(!r.below.classes.has('motion-pending'));
});
test('reduced motion at startup does not stage content or schedule pointer frames',()=>{
 const r=rig({reduced:true});assert.ok(!r.root.classes.has('motion-ready')); assert.equal(r.instances.length,0);assert.ok(!r.below.classes.has('motion-pending'));
 r.hero.fire('pointermove',{pointerType:'mouse',clientX:100,clientY:100});assert.equal(r.frames.size,0);
});
test('live reduced-motion preference cancels queued motion and restores content',()=>{
 const r=rig();r.hero.fire('pointermove',{pointerType:'mouse',clientX:100,clientY:100});
 r.preference.change(true);assert.equal(r.frames.size,0);assert.ok(!r.below.classes.has('motion-pending'));assert.ok(!r.root.classes.has('motion-ready'));assert.ok(r.timeline.classes.has('timeline-visible'));assert.ok(r.instances.every(i=>i.disconnected));
});
test('fine-pointer parallax batches events, clamps displacement and resets',()=>{
 const r=rig();r.hero.fire('pointermove',{pointerType:'mouse',clientX:1000,clientY:1000});r.hero.fire('pointermove',{pointerType:'mouse',clientX:3000,clientY:1000});
 assert.equal(r.frames.size,1);r.frame();assert.equal(r.hero.styles.get('--image-x'),'-7.00px');assert.equal(r.hero.styles.get('--image-y'),'-7.00px');assert.equal(r.frames.size,0);
 r.hero.fire('pointerleave');assert.equal(r.hero.styles.size,0);
});
test('coarse pointer and touch movements leave hero still',()=>{
 const coarse=rig({fine:false});coarse.hero.fire('pointermove',{pointerType:'mouse',clientX:90,clientY:90});assert.equal(coarse.frames.size,0);
 const fine=rig();fine.hero.fire('pointermove',{pointerType:'touch',clientX:90,clientY:90});assert.equal(fine.frames.size,0);
});
test('native observer absence falls back to visible content and completed timeline',()=>{
 const r=rig({observer:false});assert.ok(!r.below.classes.has('motion-pending'));assert.ok(r.timeline.classes.has('timeline-visible'));assert.equal(r.instances.length,0);
});
test('timeline activates once and portfolio filter replays only visible cards',()=>{
 const r=rig();r.instances[1].enter(r.timeline);assert.ok(r.timeline.classes.has('timeline-visible'));assert.ok(r.instances[1].disconnected);
 r.portfolio.fire('conceptfilter');r.frame();assert.ok(r.project.classes.has('filter-enter'));assert.ok(!r.project.classes.has('motion-pending'));
 r.project.classes.delete('filter-enter');r.project.hidden=true;r.portfolio.fire('conceptfilter');r.frame();assert.ok(!r.project.classes.has('filter-enter'));
});
