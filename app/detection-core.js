/* YOLOv8 COCO output decoding. This module has no DOM or networking dependency. */
(function(root){
  "use strict";
  function iou(a,b){
    const w=Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x));
    const h=Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
    const intersection=w*h;
    const union=a.width*a.height+b.width*b.height-intersection;
    return union>0?intersection/union:0;
  }
  function nms(candidates,threshold,limit=300){
    const sorted=[...candidates].sort((a,b)=>b.confidence-a.confidence);
    const kept=[];
    for(const box of sorted){
      if(kept.length>=limit) break;
      if(!kept.some(other=>other.classId===box.classId&&iou(other.bbox,box.bbox)>threshold)) kept.push(box);
    }
    return kept;
  }
  function parseOutput(output,options){
    const {dims,data}=output;
    if(dims.length!==3||dims[0]!==1||!(dims[1]===84||dims[2]===84))
      throw Error("Expected YOLOv8 COCO output [1,84,N] or [1,N,84]");
    const channelFirst=dims[1]===84, count=channelFirst?dims[2]:dims[1];
    if(!Number.isInteger(count)||count<=0||data.length!==84*count)throw Error("Invalid tensor size");
    const {confidence=.25,iou:threshold=.45,scale,padX=0,padY=0,width,height}=options;
    if(![confidence,threshold,scale,padX,padY,width,height].every(Number.isFinite)||
      scale<=0||width<=0||height<=0||confidence<0||confidence>1||threshold<0||threshold>1)
      throw Error("Invalid detection settings");
    const read=(i,c)=>channelFirst?data[c*count+i]:data[i*84+c];
    const clip=(value,max)=>Math.max(0,Math.min(max,value));
    const candidates=[];
    for(let i=0;i<count;i++){
      let score=0,classId=-1;
      for(let c=4;c<84;c++){
        const value=read(i,c);
        if(value>score){score=value;classId=c-4;}
      }
      if(classId<0||score<confidence||!Number.isFinite(score)||score>1)continue;
      const centerX=read(i,0),centerY=read(i,1),w=read(i,2),h=read(i,3);
      if(![centerX,centerY,w,h].every(Number.isFinite)||w<=0||h<=0)continue;
      const x1=clip((centerX-w/2-padX)/scale,width),x2=clip((centerX+w/2-padX)/scale,width);
      const y1=clip((centerY-h/2-padY)/scale,height),y2=clip((centerY+h/2-padY)/scale,height);
      if(x2<=x1||y2<=y1)continue;
      candidates.push({classId,confidence:score,bbox:{x:x1,y:y1,width:x2-x1,height:y2-y1}});
    }
    return nms(candidates,threshold);
  }
  const api={iou,nms,parseOutput};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.DetectionCore=api;
})(typeof window==="undefined"?globalThis:window);
