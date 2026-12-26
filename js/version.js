/* XTRIX single version source — bump ONLY here.
   Intro, start screen and service-worker cache all read this. */
(function(g){
  g.XTRIX_VERSION='v392';
  if(typeof document!=='undefined'){
    var apply=function(){
      document.querySelectorAll('[data-xtrix-version]').forEach(function(el){
        el.textContent=(el.getAttribute('data-xtrix-version')==='label'?'VERSION ':'')+g.XTRIX_VERSION;
      });
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);
    else apply();
  }
})(typeof self!=='undefined'?self:this);
