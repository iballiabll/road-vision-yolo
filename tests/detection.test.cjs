const test=require("node:test");
const assert=require("node:assert/strict");
const {parseOutput,nms,iou}=require("../YOLOv8-main - 副本/detection-core.js");
const options={confidence:.3,iou:.45,scale:1,padX:0,padY:0,width:640,height:480};
function tensor(rows,first=true){
  const n=rows.length,data=new Float32Array(n*84);
  for(let i=0;i<n;i++){
    const [x,y,w,h,id,score]=rows[i];
    for(const [c,v] of [[0,x],[1,y],[2,w],[3,h],[4+id,score]]) data[first?c*n+i:i*84+c]=v;
  }
  return {dims:first?[1,84,n]:[1,n,84],data};
}
test("class-aware NMS retains overlapping different classes",()=>{
  const rows=[[100,100,40,40,2,.9],[102,102,40,40,2,.8],[100,100,40,40,0,.7]];
  assert.deepEqual(parseOutput(tensor(rows),options).map(r=>r.classId),[2,0]);
});
test("transposed layouts decode identically",()=>{
  const rows=[[100,100,40,40,2,.9],[500,400,60,60,0,.7]];
  assert.deepEqual(parseOutput(tensor(rows),options),parseOutput(tensor(rows,false),options));
});
test("letterbox reversal, clipping and confidence filtering",()=>{
  const rows=[[10,50,40,20,2,.9],[100,100,40,40,0,.2]];
  const boxes=parseOutput(tensor(rows),{...options,scale:2,padY:20});
  assert.equal(boxes.length,1);
  assert.deepEqual(boxes[0].bbox,{x:0,y:10,width:15,height:10});
});
test("invalid outputs fail clearly and degenerate boxes are discarded",()=>{
  assert.throws(()=>parseOutput({dims:[1,6,100],data:[]},options),/COCO/);
  assert.equal(parseOutput(tensor([[100,100,0,20,2,.9]]),options).length,0);
});
test("IoU zero for nonoverlap",()=>{
  assert.equal(iou({x:0,y:0,width:10,height:10},{x:12,y:0,width:2,height:2}),0);
});
