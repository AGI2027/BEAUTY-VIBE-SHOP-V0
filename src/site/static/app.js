(function(){
  var grid=document.getElementById('grid'); if(!grid) return;
  var cards=[].slice.call(grid.querySelectorAll('.card'));
  var q=document.getElementById('q'), sort=document.getElementById('sort');
  var count=document.getElementById('count'), empty=document.getElementById('empty');
  var chips=[].slice.call(document.querySelectorAll('.chip'));
  var cat='', order='pop';
  var base=cards.slice();
  function apply(){
    var term=(q&&q.value||'').trim().toLowerCase();
    var shown=0;
    cards.forEach(function(c){
      var okCat = !cat || c.dataset.cat===cat;
      var okTerm = !term || c.dataset.title.indexOf(term)>-1;
      var show = okCat&&okTerm;
      c.style.display = show?'':'none';
      if(show) shown++;
    });
    if(count) count.textContent = shown+' из '+cards.length+' позиций';
    if(empty) empty.hidden = shown>0;
  }
  function resort(){
    var arr=base.slice();
    if(order==='asc') arr.sort(function(a,b){return a.dataset.price-b.dataset.price});
    if(order==='desc') arr.sort(function(a,b){return b.dataset.price-a.dataset.price});
    if(order==='light') arr.sort(function(a,b){return a.dataset.weight-b.dataset.weight});
    arr.forEach(function(c){grid.appendChild(c)});
    apply();
  }
  chips.forEach(function(ch){
    ch.addEventListener('click',function(){
      chips.forEach(function(x){x.classList.remove('chip-on')});
      ch.classList.add('chip-on'); cat=ch.dataset.cat||''; apply();
    });
  });
  if(q) q.addEventListener('input',apply);
  if(sort) sort.addEventListener('change',function(){order=sort.value;resort()});
  apply();
})();

(function(){
  var form=document.getElementById('request-form'); if(!form) return;
  var name=document.getElementById('f-name'), contact=document.getElementById('f-contact');
  var link=document.getElementById('f-link'), note=document.getElementById('f-note');
  var consent=document.getElementById('f-consent');
  var err=document.getElementById('form-err'), ok=document.getElementById('form-ok');
  function val(el){ return (el && el.value || '').trim(); }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = !val(name) || !val(contact) || !(consent && consent.checked);
    if(err) err.hidden = !bad;
    if(ok) ok.hidden = true;
    if(bad) return;
    var lines = ['Заявка с сайта beauty-vibe', 'Имя: ' + val(name), 'Контакт: ' + val(contact)];
    if(val(link)) lines.push('Товар: ' + val(link));
    if(val(note)) lines.push('Комментарий: ' + val(note));
    var tg = form.getAttribute('data-tg') || 'https://t.me/beautyvibeshopbot';
    if(ok) ok.hidden = false;
    window.location.href = tg + '?text=' + encodeURIComponent(lines.join('\n'));
  });
})();
