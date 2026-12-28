/* XTRIX CREDITS page (v408, D.L. via Cliff): builder credit for
   Modal Muse-builds lands HERE. When a Freed developer's package
   is reviewed, approved and SHIPPED, their creator name and build
   title are listed on this page. Credit is public and permanent;
   approval alone does not list anyone — shipping does. */
"use strict";
window.XtrixCredits=(function(){
  function css(){
    if(document.getElementById('xtrix-credits-css'))return;
    var s=document.createElement('style');s.id='xtrix-credits-css';
    s.textContent=[
    '#xtrixCreditsPage{position:fixed;inset:0;z-index:10000;background:rgba(1,6,4,.94);color:#eafff0;font-family:\'Segoe UI\',system-ui,-apple-system,Roboto,Arial,sans-serif;display:none;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}',
    '#xtrixCreditsPage .c-panel{max-width:min(620px,94vw);width:100%;max-height:88dvh;overflow-y:auto;border:1px solid rgba(43,255,160,.85);background:linear-gradient(180deg,rgba(0,26,22,.97),rgba(0,10,8,.97));padding:22px 26px;box-sizing:border-box;box-shadow:0 0 30px rgba(0,255,170,.25)}',
    '#xtrixCreditsPage h2{margin:0 0 4px;color:#2bff9a;letter-spacing:.3em;font-size:clamp(20px,4.5vmin,30px);text-align:center}',
    '#xtrixCreditsPage h3{margin:18px 0 6px;color:#ffd166;letter-spacing:.18em;font-size:clamp(13px,2.6vmin,16px)}',
    '#xtrixCreditsPage p{margin:4px 0;line-height:1.45;font-size:clamp(13px,2.4vmin,15.5px)}',
    '#xtrixCreditsPage .c-sub{text-align:center;color:#c8ffd8;letter-spacing:.12em;font-size:clamp(11px,2.2vmin,13px)}',
    '#xtrixCreditsPage .c-builder{border:1px solid rgba(43,255,160,.45);background:rgba(0,18,12,.8);padding:8px 12px;margin:6px 0}',
    '#xtrixCreditsPage .c-builder b{color:#fff;letter-spacing:.06em}',
    '#xtrixCreditsPage .c-builder span{color:#c8ffd8}',
    '#xtrixCreditsPage .c-close{display:block;margin:20px auto 0;background:rgba(0,24,14,.92);color:#eafff0;border:1px solid rgba(43,255,160,.9);padding:10px 30px;font:inherit;font-weight:700;letter-spacing:.16em;cursor:pointer}'
    ].join('');
    document.head.appendChild(s);
  }
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function shippedBuilders(cb){
    /* v416: credit reads the SAME public shipped channel the
       game plays from (XtrixShipped) — one source of truth, so a
       builder is credited exactly while their build is live, and
       unshipping removes the credit on the next read. Only status
       "shipped" earns a credit line (D.L.). */
    if(window.XtrixShipped&&window.XtrixShipped.fetchBuilds){
      window.XtrixShipped.fetchBuilds()
        .then(function(res){cb((res&&res.builds)||[]);})
        .catch(function(){cb([]);});
      return;
    }
    if(!(window.XtrixFreed&&window.XtrixFreed.backendApi))return cb([]);
    window.XtrixFreed.backendApi('listModalSubmissions',{})
      .then(function(d){
        var items=(d&&d.submissions)||[];
        cb(items.filter(function(x){return x&&x.status==='shipped';}));
      }).catch(function(){cb([]);});
  }
  function render(root){
    root.innerHTML='';
    var panel=el('div','c-panel');
    panel.appendChild(el('h2',null,'CREDITS'));
    panel.appendChild(el('p','c-sub','XTRIX — JACK IN'));
    panel.appendChild(el('h3',null,'CREATED BY'));
    panel.appendChild(el('p',null,'Donyell Ford — Homey Stark. Designed and directed by D.L.; built with Cliff and Luna.'));
    panel.appendChild(el('p',null,'Copyright © 2026 Donyell Ford. All rights reserved.'));
    panel.appendChild(el('h3',null,'FREED BUILDERS — MODAL BUILDS THAT SHIPPED'));
    var list=el('div');list.id='xtrixCreditsBuilders';
    list.appendChild(el('p',null,'Loading shipped builds…'));
    panel.appendChild(list);
    panel.appendChild(el('p',null,'Build through Modal with your own Muse, pass review, and when your build ships your name appears here. That is the deal — credit is earned, public, and permanent.'));
    var close=el('button','c-close','CLOSE');close.type='button';
    close.addEventListener('click',function(){root.style.display='none';});
    panel.appendChild(close);
    root.appendChild(panel);
    shippedBuilders(function(items){
      list.innerHTML='';
      if(!items.length){
        list.appendChild(el('p',null,'No Freed builds have shipped yet. The first name here is still unclaimed — it could be yours.'));
        return;
      }
      items.forEach(function(x){
        var pkg=x.package||{};
        var row=el('div','c-builder');
        row.appendChild(el('b',null,x.creatorName||(pkg.creator&&pkg.creator.name)||'FREED BUILDER'));
        row.appendChild(el('span',null,' — '+(pkg.title||'UNTITLED BUILD')+
          (pkg.kind?' · '+String(pkg.kind).toUpperCase()+'':'')));
        list.appendChild(row);
      });
    });
  }
  function open(){
    /* v428 root-cause fix: the overlay id must NOT be 'xtrixCredits' —
       index.html's sound-attribution FOOTER has carried that id since
       v148. open() used to render into the footer (in-flow at the page
       bottom, its inline styles defeating the overlay CSS), so a
       CREDITS click changed nothing on screen. Own id: xtrixCreditsPage. */
    css();
    var root=document.getElementById('xtrixCreditsPage');
    if(!root){root=el('div');root.id='xtrixCreditsPage';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');document.body.appendChild(root);}
    render(root);root.style.display='flex';return true;
  }
  function wire(){
    var b=document.getElementById('creditsBtn');
    if(b&&!b.dataset.wired){b.dataset.wired='1';b.addEventListener('click',open);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
  return {open:open};
})();
