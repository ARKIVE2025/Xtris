/* Jack In — ship front end: clock, hero view, chair parts */
"use strict";
  /* --- ship clock + temp drift --- */
  var clock=document.getElementById('clock'), temp=document.getElementById('tempChip');
  function tick(){var d=new Date();function p(n){return (n<10?'0':'')+n;} if(clock)clock.textContent='SHIP TIME '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds()); if(temp)temp.textContent=(36.1+Math.random()*0.7).toFixed(1)+'°';}
  tick(); setInterval(tick,1000);
  /* signal bars breathe a little */
  setInterval(function(){var v=88+Math.round(Math.random()*9);var b=document.getElementById('barCore');if(b)b.style.width=v+'%';var t=document.getElementById('valCore');if(t)t.textContent=v+'%';},3400);

  /* --- hero view switch --- */
  var hero=document.getElementById('heroImg'), vb=document.getElementById('viewBridge'), vc=document.getElementById('viewChair');
  function setView(chair){
    hero.style.opacity=0;
    setTimeout(function(){
      hero.src=chair?'assets/operator-chair.svg':'assets/ship-bridge.svg';
      hero.alt=chair?'Close-up of the operator chair, reclined, with the glowing green neural jack in the headrest':'Broadcast deck of the ship — the operator chair facing three glowing green monitors';
      hero.style.objectPosition=chair?'center center':'center 42%';
      hero.style.opacity=1;
    },260);
    vb.setAttribute('aria-pressed',String(!chair)); vc.setAttribute('aria-pressed',String(chair));
  }
  vb.addEventListener('click',function(){setView(false);});
  vc.addEventListener('click',function(){setView(true);});

  /* --- chair parts --- */
  var PARTS={
    jack:{tag:'PART 01 — HEADREST',title:'The neural jack',body:'One thick braided cable. One port in the back of the headrest, lit green when the link is hot. This is the whole door — your mind goes through here, and if the operator pulls you wrong, you don\u2019t come back right.',s:['Braided data cable, hard-wired','Port lit — ready to seat','Hard disconnect = flatline']},
    arms:{tag:'PART 02 — ARMRESTS',title:'Armrest consoles',body:'Your forearms lock into two scarred metal consoles. Right side runs the DATA LINK, left side runs POWER — dials, toggles, and worn yellow keys the operator rides the whole dive to keep your signal clean.',s:['Right: data link controls','Left: power feed controls','Worn, manual, no autopilot']},
    frame:{tag:'PART 03 — FRAME',title:'The recline frame',body:'Gunmetal, riveted, and older than the crew. The chair drops you full flat so the body can go limp while the mind is gone — hydraulics sigh, locks clunk, and you\u2019re not sitting anymore. You\u2019re cargo.',s:['Full-flat recline, hydraulic','Cracked leather over steel','Bolted to the deck plates']},
    loom:{tag:'PART 04 — UNDER THE CHAIR',title:'The cable loom',body:'A snake pit of black cable runs from the chair base across the grated deck to the broadcast core. Every thought you have in there travels this loom. Step on it wrong during a dive and the operator will have words.',s:['Chair → core, direct run','Feeds all three monitors','Unshielded — patched twice']}
  };
  var dTag=document.getElementById('dTag'),dTitle=document.getElementById('dTitle'),dBody=document.getElementById('dBody');
  function pickPart(key){
    var p=PARTS[key]; if(!p)return;
    dTag.textContent=p.tag; dTitle.textContent=p.title; dBody.textContent=p.body;
    document.getElementById('dS1').textContent=p.s[0];
    document.getElementById('dS2').textContent=p.s[1];
    document.getElementById('dS3').textContent=p.s[2];
    var all=document.querySelectorAll('[data-part]');
    for(var i=0;i<all.length;i++)all[i].setAttribute('aria-pressed',String(all[i].getAttribute('data-part')===key));
  }
  var btns=document.querySelectorAll('[data-part]');
  for(var i=0;i<btns.length;i++)btns[i].addEventListener('click',function(){pickPart(this.getAttribute('data-part'));});

  /* --- jack-in sequence + first dive --- */
