/* FDE 社区 · AI STEAM 社区版
 * 数据来自 content.json（由 build_site.py 从真实资产生成），不伪造条目、不编造发布时间。
 * 已解锁条目视图复用 AI STEAM 的 Ed25519 公钥做本地验签，不上传任何数据。 */
(function(){
  'use strict';
  var S = {cat:'all', q:'', tag:'', data:null, unlocked:null};
  var $ = function(s){return document.querySelector(s);};
  var esc = function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  function track(e,x){ try{ if(window.CPK && window.CPK.track) window.CPK.track(e,x||{}); }catch(err){} }

  function badge(t){
    var m={article:['','文章'],item:['skill','Skill / Agent'],page:['page','线上页面']};
    var c=m[t]||['','内容'];
    return '<span class="badge '+c[0]+'">'+c[1]+'</span>';
  }
  function stateClass(s){
    if(s==='线上 200')return 'live';
    if(s==='逐条付费可用')return 'pay';
    return 'draft';
  }
  function card(it){
    var tags=(it.tags||[]).map(function(t){return '<span class="tg" data-tag="'+esc(t)+'">#'+esc(t)+'</span>';}).join('');
    return '<article class="art" data-id="'+esc(it.id)+'">'+
      '<div class="row1">'+badge(it.type)+'<span class="no">'+esc(it.num||it.id)+'</span></div>'+
      '<h3>'+esc(it.title)+'</h3>'+
      '<p class="sm">'+esc(it.summary)+'</p>'+
      '<div class="tags">'+tags+'</div>'+
      '<div class="meta"><span>'+esc(it.author)+'</span><span>来源 '+esc(it.source)+'</span>'+
      '<span class="st '+stateClass(it.state)+'">'+esc(it.state)+'</span></div></article>';
  }
  function filtered(){
    var a=S.data.items.slice();
    if(S.cat!=='all')a=a.filter(function(x){return x.category===S.cat;});
    if(S.tag)a=a.filter(function(x){return (x.tags||[]).indexOf(S.tag)>=0;});
    if(S.q){var q=S.q.toLowerCase();a=a.filter(function(x){
      return (x.title+' '+x.summary+' '+x.source+' '+(x.tags||[]).join(' ')).toLowerCase().indexOf(q)>=0;});}
    if(S.unlocked)a=a.filter(function(x){return S.unlocked.indexOf(x.id)>=0;});
    return a;
  }
  function renderFeed(){
    var a=filtered(), box=$('#feed');
    if(!a.length){box.innerHTML='<div class="empty">当前筛选下没有条目。清空筛选或换一个分类。</div>';return;}
    box.innerHTML=a.map(card).join('');
    $('#count').textContent=a.length+' 条';
    box.querySelectorAll('.art').forEach(function(el){
      el.addEventListener('click',function(e){
        if(e.target.classList.contains('tg')){
          S.tag=e.target.getAttribute('data-tag');renderFeed();renderTools();
          track('tag_click',{tag:S.tag});return;
        }
        var it=S.data.items.filter(function(x){return x.id===el.getAttribute('data-id');})[0];
        if(it)open(it);
      });
    });
  }
  function renderCats(){
    var counts={};S.data.items.forEach(function(x){counts[x.category]=(counts[x.category]||0)+1;});
    $('#cats').innerHTML=S.data.categories.map(function(c){
      return '<div class="cat'+(S.cat===c.id?' on':'')+'" data-cat="'+c.id+'">'+
        '<div class="ic">'+esc(c.icon)+'</div><div><h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p>'+
        '<span class="cnt">'+(counts[c.id]||0)+' 条内容</span></div></div>';
    }).join('');
    $('#cats').querySelectorAll('.cat').forEach(function(el){
      el.addEventListener('click',function(){
        S.cat=(S.cat===el.getAttribute('data-cat')?'all':el.getAttribute('data-cat'));
        renderCats();renderFeed();track('category_click',{cat:S.cat});
      });
    });
  }
  function renderTags(){
    var m={};S.data.items.forEach(function(x){(x.tags||[]).forEach(function(t){m[t]=(m[t]||0)+1;});});
    var ks=Object.keys(m).sort(function(a,b){return m[b]-m[a];}).slice(0,26);
    $('#cloud').innerHTML=ks.map(function(t){
      return '<span class="tg" data-tag="'+esc(t)+'">#'+esc(t)+' '+m[t]+'</span>';}).join('');
    $('#cloud').querySelectorAll('.tg').forEach(function(el){
      el.addEventListener('click',function(){S.tag=el.getAttribute('data-tag');renderTools();renderFeed();});
    });
  }
  function renderMetrics(){
    var m=S.data.metrics;
    var rows=[['本地交付目录',m.local_dirs],['本地文件',m.local_files],
      ['线上渠道 200',m.channels_200+' / '+m.channels_checked],
      ['推文备稿',m.articles],['AI STEAM 条目',m.steam_items],['CPK 版本',m.cpk]];
    $('#metrics').innerHTML=rows.map(function(r){
      return '<div class="kv"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>';}).join('');
    var exp='—';
    try{
      var C=window.CPK_CONFIG;
      if(C&&C.ab&&C.ab.experiments){
        var k=location.hostname+'/'+location.pathname.split('/').filter(Boolean)[0];
        exp=C.ab.experiments[k]||'未登记';
      }
    }catch(e){}
    $('#exp').textContent=exp;
    $('#gen').textContent=S.data.generated_at;
  }
  function renderTools(){
    $('#clear').classList.toggle('on',!!(S.tag||S.q||S.cat!=='all'||S.unlocked));
    $('#taghint').textContent=S.tag?'标签：#'+S.tag:(S.unlocked?'仅看已解锁条目':'全部内容');
  }
  function open(it){
    var h='<div class="row1">'+badge(it.type)+'<span class="no">'+esc(it.num||it.id)+'</span></div>'+
      '<h3>'+esc(it.title)+'</h3><p>'+esc(it.summary)+'</p>'+
      '<div class="kv"><span>类型</span><span>'+esc(it.type)+'</span></div>'+
      '<div class="kv"><span>状态</span><span class="st '+stateClass(it.state)+'">'+esc(it.state)+'</span></div>'+
      '<div class="kv"><span>来源</span><span>'+esc(it.source)+'</span></div>'+
      '<div class="kv"><span>作者 / 归属</span><span>'+esc(it.author)+'</span></div>'+
      '<div class="kv"><span>标签</span><span>'+esc((it.tags||[]).join(' / '))+'</span></div>';
    if(it.type==='article'){
      h+='<p class="note">这是公众号系列备稿，尚未发布，因此不提供公众号链接；来源文件可在本机核验。不把备稿写成已发布内容。</p>';
    }
    if(it.type==='item'){
      h+='<p class="note">逐条付费可用：点开详情页后用 Ed25519 授权码本地验签解锁，私钥由签发方离线保管。当前无支付接口，需按订单索取收款信息与报价，不显示二维码。</p>';
    }
    h+='<div class="acts">';
    if(it.url)h+='<a href="'+esc(it.url)+'" target="_blank" rel="noopener">打开真实页面 →</a>';
    h+='<button class="ghost" id="closeM">关闭</button></div>';
    $('#modal').innerHTML=h;$('#mask').classList.add('on');
    $('#closeM').addEventListener('click',close);
    track('item_open',{id:it.id,type:it.type});
  }
  function close(){$('#mask').classList.remove('on');}

  /* ---- 已解锁条目：与 AI STEAM 同一把 Ed25519 公钥，本地验签 ---- */
  var b64u=function(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return s;};
  var dec=function(s){var b=atob(b64u(s)),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
  async function unlockedIds(){
    var m={};try{m=JSON.parse(localStorage.getItem('aisteam_access_v1')||'{}');}catch(e){}
    var codes=Object.keys(m);if(!codes.length)return [];
    var pub=await (await fetch('./access/pubkey.json')).json();
    var key=await crypto.subtle.importKey('raw',dec(pub.x),{name:'Ed25519'},false,['verify']);
    var out=[];
    for(var i=0;i<codes.length;i++){
      var c=m[codes[i]],p=String(c).trim().split('.');
      if(p.length!==3||p[0]!=='STEAM1')continue;
      try{
        var raw=dec(p[1]),pl=JSON.parse(new TextDecoder().decode(raw));
        if(pl.item!==codes[i])continue;
        if(pl.exp&&new Date(pl.exp+'T23:59:59Z')<new Date())continue;
        if(await crypto.subtle.verify('Ed25519',key,dec(p[2]),raw))out.push(codes[i]);
      }catch(e){}
    }
    return out;
  }
  async function toggleUnlocked(){
    if(S.unlocked){S.unlocked=null;$('#unlockBtn').classList.remove('on');renderTools();renderFeed();return;}
    var ids;
    try{ids=await unlockedIds();}catch(e){ids=[];}
    S.unlocked=ids;$('#unlockBtn').classList.add('on');
    renderTools();renderFeed();
    if(!ids.length){
      $('#feed').innerHTML='<div class="empty">当前浏览器没有通过验签的已解锁条目。<br>授权码存在 AI STEAM 详情页的浏览器本地存储中，需先在那里用 STEAM1. 授权码解锁；本页只读取并用公钥复验，不签发、不伪造。</div>';
    }
    track('unlock_view',{count:ids.length});
  }

  function boot(){
    fetch('./content.json').then(function(r){return r.json();}).then(function(d){
      S.data=d;renderCats();renderTags();renderMetrics();renderTools();renderFeed();
      $('#q').addEventListener('input',function(e){S.q=e.target.value.trim();renderFeed();renderTools();});
      $('#clear').addEventListener('click',function(){
        S.cat='all';S.q='';S.tag='';S.unlocked=null;$('#q').value='';
        $('#unlockBtn').classList.remove('on');renderCats();renderFeed();renderTools();});
      $('#unlockBtn').addEventListener('click',toggleUnlocked);
      $('#mask').addEventListener('click',function(e){if(e.target.id==='mask')close();});
      document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
    }).catch(function(e){
      $('#feed').innerHTML='<div class="empty">内容索引读取失败：'+esc(e.message)+'</div>';
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
