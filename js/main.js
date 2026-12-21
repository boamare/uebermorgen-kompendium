(function(){
  var top=document.querySelector('.top');
  var hero=document.querySelector('.mast,.d-hero,.e-hero');
  function onScroll(){
    var y=window.scrollY;
    var lim=hero?hero.offsetHeight-70:10;
    top.classList.toggle('solid',y>lim);
    var p=document.querySelector('.progress i');
    if(p){var h=document.documentElement.scrollHeight-innerHeight;p.style.width=(h>0?Math.min(100,y/h*100):0)+'%';}
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  var mb=document.querySelector('.menu-btn');
  if(mb){mb.addEventListener('click',function(){var o=top.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
    document.querySelectorAll('.top-nav a').forEach(function(a){a.addEventListener('click',function(){top.classList.remove('open');mb.setAttribute('aria-expanded',false);});});}

  // reveal
  var rv=document.querySelectorAll('.card,.ecard,.term,.num,.tl li,.pf,.how-cols>div,.kurz,.sicht-t,.eds li,.lks li');
  if('IntersectionObserver' in window){
    rv.forEach(function(el){el.classList.add('rv');});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){io.observe(el);});
  }

  // toc
  var links=document.querySelectorAll('.toc a');
  if(links.length){
    var secs=[].map.call(links,function(a){return document.querySelector(a.getAttribute('href'));});
    function act(){var y=scrollY+140,cur=0;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top+scrollY<=y)cur=i;});links.forEach(function(a,i){a.classList.toggle('on',i===cur);});}
    addEventListener('scroll',act,{passive:true});act();
  }

  // home search
  var q=document.getElementById('q'),box=document.getElementById('sr');
  if(q&&window.SI){
    var sel=-1;
    function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/₂/g,'2');}
    var idx=SI.map(function(it){it.n=norm(it.t+' '+it.s+' '+it.x);it.nt=norm(it.t);return it;});
    // Die Liste ist fixiert positioniert (siehe .sr-box im CSS) und wird
    // hier unter das Eingabefeld gehaengt. Hoehe auf den Platz bis zum
    // unteren Rand begrenzen, damit sie nie aus dem Bild laeuft.
    function place(){
      var r=q.getBoundingClientRect();
      if(r.bottom<72){box.hidden=true;return;}
      box.style.left=r.left+'px';
      box.style.width=r.width+'px';
      box.style.top=(r.bottom+6)+'px';
      box.style.maxHeight=Math.max(180,Math.min(420,window.innerHeight-r.bottom-20))+'px';
    }
    window.addEventListener('scroll',function(){if(!box.hidden)place();},{passive:true});
    window.addEventListener('resize',function(){if(!box.hidden)place();});
    function render(){
      var v=norm(q.value.trim());
      if(v.length<2){box.hidden=true;return;}
      var terms=v.split(/\s+/);
      var res=idx.filter(function(it){return terms.every(function(t){return it.n.indexOf(t)>-1;});});
      res.sort(function(a,b){var sa=(a.nt.indexOf(v)===0?0:a.nt.indexOf(v)>-1?1:2)+(a.k==='Dossier'?-0.5:0),sb=(b.nt.indexOf(v)===0?0:b.nt.indexOf(v)>-1?1:2)+(b.k==='Dossier'?-0.5:0);return sa-sb;});
      res=res.slice(0,9);sel=-1;
      box.innerHTML=res.length?res.map(function(it){return '<a href="'+it.u+'"'+(it.e?' target="_blank" rel="noopener"':'')+' style="--c:'+it.c+'"><span class="sr-k">'+it.k+'</span><span class="sr-t">'+it.t+'</span><span class="sr-s">'+it.s+'</span></a>';}).join(''):'<div class="sr-empty">'+(document.documentElement.lang==='en'?'Nothing found. Try another term.':'Nichts gefunden. Versuchen Sie einen anderen Begriff.')+'</div>';
      box.hidden=false;place();
    }
    q.addEventListener('input',render);
    q.addEventListener('focus',render);
    q.addEventListener('keydown',function(e){var as=box.querySelectorAll('a');if(!as.length)return;
      if(e.key==='ArrowDown'){sel=Math.min(as.length-1,sel+1);e.preventDefault();}
      else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);e.preventDefault();}
      else if(e.key==='Enter'){(as[sel<0?0:sel]).click();return;}
      else if(e.key==='Escape'){box.hidden=true;return;}
      as.forEach(function(a,i){a.classList.toggle('act',i===sel);});});
    document.addEventListener('click',function(e){if(!e.target.closest('.search'))box.hidden=true;});
  }

  // glossary filter
  var gw=document.querySelector('.g-wrap'),gm=document.querySelector('.g-more');
  function openG(){if(gw)gw.classList.remove('clip');if(gm)gm.hidden=true;}
  if(gm)gm.addEventListener('click',openG);
  document.querySelectorAll('.az a').forEach(function(a){a.addEventListener('click',openG);});
  var gq=document.getElementById('gq');
  if(gq){
    var items=document.querySelectorAll('.g-it'),grps=document.querySelectorAll('.g-grp'),none=document.querySelector('.g-none');
    gq.addEventListener('input',function(){openG();
      var v=gq.value.trim().toLowerCase(),n=0;
      items.forEach(function(it){var h=v&&it.dataset.q.indexOf(v)<0;it.classList.toggle('hide',!!h);if(!h)n++;});
      grps.forEach(function(g){g.classList.toggle('hide',!g.querySelector('.g-it:not(.hide)'));});
      none.hidden=n>0;
    });
  }

  // archive filter
  var af=document.getElementById('af');
  if(af){
    var secs=document.querySelectorAll('.ax'),rows=document.querySelectorAll('.ax-row'),chs=document.querySelectorAll('.af-chips button'),an=document.querySelector('.af-none'),cur='';
    function nz(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
    rows.forEach(function(r){r._q=nz(r.dataset.q);});
    function run(){var v=nz(af.value.trim()),tot=0;secs.forEach(function(sc){var n=0;sc.querySelectorAll('.ax-row').forEach(function(r){var ok=!v||v.split(/\s+/).every(function(t){return r._q.indexOf(t)>-1;});r.classList.toggle('hide',!ok);if(ok)n++;});var show=(!cur||sc.dataset.t===cur)&&n>0;sc.classList.toggle('hide',!show);sc.classList.toggle('q',!!v);if(show)tot+=n;});an.hidden=tot>0;}
    af.addEventListener('input',run);
    document.querySelectorAll('.ax-all').forEach(function(b){b.addEventListener('click',function(){b.closest('.ax').classList.add('open');});});
    chs.forEach(function(b){b.addEventListener('click',function(){cur=b.dataset.f;chs.forEach(function(x){x.classList.toggle('on',x===b);});run();var bar=document.querySelector('.achips');var y=bar.getBoundingClientRect().top+scrollY-(innerWidth<761?68:76);if(scrollY>y)scrollTo({top:y,behavior:'smooth'});});});
  }
})();
