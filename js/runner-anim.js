/* XTRIX shared Runner pose/animation — STANDARD for every running
   board (D.L. 2026-12-13). Pose priority matches Board 1:
   caught > crouch > hack/search > run > walk > idle.
   Procedural motion: crossfade, lean, squash, breathing idle,
   hack tap, caught struggle. Boards supply state, draw the sprite. */
"use strict";
(function(root){
  function pose(s){
    if(s.caught)return 'caught';
    if(s.hidden)return 'crouch';
    if(s.hacking)return 'hack';
    if(s.searching)return 'search';
    if(s.sprinting)return 'run';
    if(s.moving)return 'walk';
    return 'idle';
  }
  function lean(p){
    return p==='run'?0.055:p==='walk'?0.022:p==='search'?0.06:
      p==='hack'?0.042:p==='crouch'?0.03:p==='caught'?-0.07:0;
  }
  function create(){
    return {pose:'idle',prevPose:null,fade:1,poseT:0,lean:0,squash:0,
      update:function(s,dt){
        var p=pose(s);
        if(p!==this.pose){
          this.prevPose=this.pose;this.pose=p;this.fade=0;this.poseT=0;
          if(p==='walk'||p==='run')this.squash=Math.max(this.squash,0.035);
          else if(p==='idle')this.squash=Math.min(this.squash,-0.045);
          else if(p==='crouch')this.squash=Math.min(this.squash,-0.055);
          else if(p==='caught')this.squash=Math.max(this.squash,0.05);
        }
        this.poseT+=dt;
        this.fade=Math.min(1,this.fade+dt*7);
        this.lean+=(lean(p)-this.lean)*Math.min(1,dt*9);
        this.squash*=Math.max(0,1-dt*8);
        return p;
      },
      /* transform offsets for drawing: bob px, sway px, rot, scaleY */
      offsets:function(step){
        var p=this.pose,t=this.poseT,o={bob:0,sway:0,rot:this.lean,scaleY:1+this.squash};
        if(p==='walk'||p==='run'){
          /* Option B stride cycle (visual only): two footfalls per
             cycle - bob peaks mid-stride, squash pulses on each
             footfall, sway/lean roll side to side so the single
             pose reads as steps instead of sliding. */
          var run=p==='run',ph=step;
          o.bob=Math.abs(Math.sin(ph))*(run?6:3.5);
          o.sway=Math.sin(ph)*(run?2.6:1.8);
          o.rot+=Math.sin(ph)*(run?0.028:0.018);
          o.scaleY*=1-Math.pow(Math.abs(Math.cos(ph)),3)*(run?0.045:0.03);
          o.stride=Math.sin(ph);
        }else if(p==='idle'){
          o.bob=Math.sin(t*1.8)*1.2; /* breathing */
          o.scaleY*=1+Math.sin(t*1.8)*0.008;
          o.sway=Math.sin(t*0.9)*0.6;
        }else if(p==='hack'){
          o.bob=-Math.abs(Math.sin(t*9))*0.7;o.sway=Math.sin(t*18)*0.35;
        }else if(p==='search'){
          o.bob=Math.sin(t*3)*2;
        }else if(p==='caught'){
          o.sway=Math.sin(t*22)*2.5;o.rot+=Math.sin(t*22)*0.02;
        }
        return o;
      }};
  }
  root.XtrixRunnerAnim={pose:pose,lean:lean,create:create};
})(typeof window!=='undefined'?window:globalThis);
