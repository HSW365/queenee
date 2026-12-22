// QUEENEE embed for the Shopify page. The page body only needs:
//   <div id="qn-root"></div><script src="https://hsw365.github.io/queenee/shopify/embed.js" defer></script>
(function(){
  var root=document.getElementById('qn-root');if(!root||root.getAttribute('data-ready'))return;root.setAttribute('data-ready','1');
  var base=(document.currentScript&&document.currentScript.src||'https://hsw365.github.io/queenee/shopify/embed.js').replace(/embed\.js.*$/,'');
  var link=document.createElement('link');link.rel='stylesheet';link.href=base+'queenee.css?v=4';document.head.appendChild(link);
  root.innerHTML="<div id=\"qn\" class=\"qn\">\n<div class=\"qn-hero\">\n<div class=\"qn-copy\">\n<div class=\"qn-logo\">QUEEN<span>EE</span></div>\n<div class=\"qn-eyebrow\">Website building by HSW365 Media</div>\n<h1>More than a link in bio.<span class=\"qn-grad\">Your own website.</span></h1>\n<p class=\"qn-lead\">QUEENEE builds real websites for <b>indie artists</b>, <b>business owners</b> and anyone with something to put out. Your music, videos, merch, booking and contact in one place you own. We build it. You approve it. It goes live.</p>\n<div class=\"qn-ctas\"><button type=\"button\" class=\"qn-btn qn-btn-p\" data-qn-open>Get my website</button><a class=\"qn-btn qn-btn-g\" href=\"#qn-who\">See who it's for</a></div>\n<div class=\"qn-line\"><b>New site or rebuild</b> / pay by card, Cash App or Zelle</div>\n</div>\n<div class=\"qn-stage\" aria-hidden=\"true\"><div class=\"qn-phone\"><div class=\"qn-screen\">\n<div class=\"qn-cover\"><div class=\"qn-tag\">NEW SINGLE OUT NOW</div><div class=\"qn-name\">Your<br>name</div><div class=\"qn-sb\"><span>Listen</span><span>Watch</span></div></div>\n<div class=\"qn-body\">\n<div class=\"qn-player\"><div class=\"qn-play\"></div><div><b>Your latest track</b><div class=\"qn-wave\" id=\"qn-wave\"></div></div></div>\n<div class=\"qn-row\"><span>MERCH</span><span>SHOP ALL</span></div>\n<div class=\"qn-merch\"><div>Tee</div><div>Hoodie</div><div>Vinyl</div></div>\n</div>\n</div></div></div>\n</div>\n<div class=\"qn-sec\" id=\"qn-who\">\n<div class=\"qn-sh\"><div class=\"qn-eyebrow\">Who it's for</div><h2>Built around what you do</h2><p>A full build from your details, not a template you finish yourself. Tell us what you do and what the site needs to pull off.</p></div>\n<div class=\"qn-who\">\n<div class=\"qn-card qn-first\"><h3>Indie artists</h3><p>Rappers, singers, producers, bands, DJs. One address for everything you drop, that no platform can take down or bury.</p>\n<ul><li>Your music and videos playing on the page</li><li>Links to every streaming platform</li><li>Merch and ticket links</li><li>Booking and features contact form</li><li>Press kit: bio, photos, contact</li><li>Show dates and new release announcements</li></ul></div>\n<div class=\"qn-card\"><h3>Business owners</h3><p>Shops, trades, salons, food, services. A site that gets the customer to call, book or buy.</p>\n<ul><li>Services, prices and hours</li><li>Tap-to-call and booking buttons</li><li>Reviews and photos of your work</li><li>Set up to show on Google</li></ul></div>\n<div class=\"qn-card\"><h3>Anyone else</h3><p>Authors, podcasters, speakers, creators, events, nonprofits. If people need to find you, you need a site.</p>\n<ul><li>Your story and your work</li><li>Sign-up and contact forms</li><li>Links to buy, donate or book</li><li>Your own domain connected</li></ul></div>\n</div>\n<div class=\"qn-steps\">\n<div><div class=\"qn-n\">1</div><h3>Sign up</h3><p>Tell us about you and what you need.</p></div>\n<div><div class=\"qn-n\">2</div><h3>Pay</h3><p>Card, Cash App or Zelle.</p></div>\n<div><div class=\"qn-n\">3</div><h3>We build</h3><p>Design and copy made from your details.</p></div>\n<div><div class=\"qn-n\">4</div><h3>You launch</h3><p>Approve it or ask for changes, then it goes live.</p></div>\n</div>\n</div>\n<div class=\"qn-sec\"><div class=\"qn-get\">\n<div><div class=\"qn-eyebrow\">What you get</div><h2 style=\"font-size:clamp(36px,4.6vw,60px);margin:12px 0 14px\">One build. Yours to keep.</h2><p style=\"font-size:17px;margin-bottom:24px\">New site or a rebuild of the one you have. You see the price when you sign up.</p><button type=\"button\" class=\"qn-btn qn-btn-p\" data-qn-open>Sign up</button>\n<div class=\"qn-ways\"><span>Pay your way:</span><span class=\"qn-chip\">Card</span><span class=\"qn-chip\">Cash App <b>$hsw365</b></span><span class=\"qn-chip\">Zelle</span></div></div>\n<ul><li>Custom design for you or your business</li><li>Built for phones first, fast and secure</li><li>Music, video, merch, booking and contact sections as you need them</li><li>Set up to be found on Google</li><li>Your domain connected at launch</li><li>Changes before launch</li></ul>\n</div></div>\n<div class=\"qn-sec\">\n<div class=\"qn-sh\"><div class=\"qn-eyebrow\">FAQ</div><h2>Straight answers</h2></div>\n<details><summary>I'm an artist with no website. Can I sign up?</summary><p>Yes. Choose \"I need a new website\" and drop your streaming, video and social links in the form. We build the site from those.</p></details>\n<details><summary>How do I pay?</summary><p>After you sign up you get an order number and three ways to pay: card through Stripe, Cash App to $hsw365, or Zelle. Put your order number in the payment note so we can match it.</p></details>\n<details><summary>How long does it take?</summary><p>We confirm your build timeline by email after you sign up, based on the size of your site.</p></details>\n<details><summary>Do I own my website?</summary><p>Yes. The site and its content are yours. We connect it to a domain you own.</p></details>\n</div>\n<div class=\"qn-foot\"><div>QUEENEE by HSW365 Media LLC</div><div>Contact: <a href=\"mailto:info@hsw365.net\">info@hsw365.net</a></div></div>\n</div>\n";
  // Let the section sit flush under the store header: hide the theme's page title and wrapper padding.
  var sec=root.closest('.shopify-section')||root.closest('main');
  if(sec){
    [].forEach.call(sec.querySelectorAll('h1'),function(h){if(!root.contains(h)){var blk=h.closest('.shopify-block');(blk&&!blk.contains(root)?blk:h).style.display='none'}});
    for(var el=root.parentElement;el&&el!==sec.parentElement;el=el.parentElement){el.style.paddingTop='0';el.style.paddingBottom='0';el.style.marginTop='0';el.style.marginBottom='0';el.style.rowGap='0'}
  }
  var holder=document.createElement('div');holder.innerHTML="<div id=\"qn-modal\" class=\"qn\" style=\"display:none\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"qn-title\"><div class=\"qn-box\">\n<button type=\"button\" class=\"qn-x\" id=\"qn-close\" aria-label=\"Close\">X</button>\n<form id=\"qn-form\" novalidate>\n<div class=\"qn-eyebrow\">Sign up / Step 1 of 2</div>\n<h2 id=\"qn-title\">Tell us about you</h2>\n<div class=\"qn-step\">Who is the site for?</div>\n<div class=\"qn-seg qn-three\">\n<label class=\"qn-opt\"><input type=\"radio\" name=\"clientType\" value=\"artist\" checked><span class=\"qn-ob\"><b>An artist</b><i>Music, videos, merch</i></span></label>\n<label class=\"qn-opt\"><input type=\"radio\" name=\"clientType\" value=\"business\"><span class=\"qn-ob\"><b>A business</b><i>Services, products</i></span></label>\n<label class=\"qn-opt\"><input type=\"radio\" name=\"clientType\" value=\"other\"><span class=\"qn-ob\"><b>Something else</b><i>Creator, author, event</i></span></label>\n</div>\n<div class=\"qn-step\">Your website</div>\n<div class=\"qn-seg\">\n<label class=\"qn-opt\"><input type=\"radio\" name=\"siteType\" value=\"new\" checked><span class=\"qn-ob\"><b>I need a new website</b><i>Starting from scratch</i></span></label>\n<label class=\"qn-opt\"><input type=\"radio\" name=\"siteType\" value=\"rebuild\"><span class=\"qn-ob\"><b>Rebuild my site</b><i>I have one that needs replacing</i></span></label>\n</div>\n<div id=\"qn-urlwrap\" class=\"qn-hide\" style=\"margin-top:12px\"><label class=\"qn-l\" for=\"qn-currentUrl\">Current website address *</label><input class=\"qn-field\" id=\"qn-currentUrl\" name=\"currentUrl\" placeholder=\"yoursite.com\" autocomplete=\"url\" inputmode=\"url\"></div>\n<div class=\"qn-step\" id=\"qn-about\">About the artist</div>\n<div class=\"qn-fg\">\n<div><label class=\"qn-l\" for=\"qn-projectName\" id=\"qn-lp\">Artist or band name *</label><input class=\"qn-field\" id=\"qn-projectName\" name=\"projectName\" autocomplete=\"organization\"></div>\n<div><label class=\"qn-l\" for=\"qn-category\" id=\"qn-lc\">Genre</label><input class=\"qn-field\" id=\"qn-category\" name=\"category\"></div>\n<div class=\"qn-full\"><label class=\"qn-l\" for=\"qn-links\" id=\"qn-ll\">Links to your music, videos and socials</label><textarea class=\"qn-field\" id=\"qn-links\" name=\"links\"></textarea></div>\n<div class=\"qn-full\"><label class=\"qn-l\" for=\"qn-location\" id=\"qn-lo\">City you rep</label><input class=\"qn-field\" id=\"qn-location\" name=\"location\"></div>\n<div class=\"qn-full\"><label class=\"qn-l\" for=\"qn-goal\">What should the website do for you?</label><input class=\"qn-field\" id=\"qn-goal\" name=\"goal\"></div>\n</div>\n<div class=\"qn-step\">Your contact</div>\n<div class=\"qn-fg\">\n<div><label class=\"qn-l\" for=\"qn-name\">Your name *</label><input class=\"qn-field\" id=\"qn-name\" name=\"name\" autocomplete=\"name\"></div>\n<div><label class=\"qn-l\" for=\"qn-phone\">Phone</label><input class=\"qn-field\" id=\"qn-phone\" name=\"phone\" type=\"tel\" autocomplete=\"tel\"></div>\n<div class=\"qn-full\"><label class=\"qn-l\" for=\"qn-email\">Email *</label><input class=\"qn-field\" id=\"qn-email\" name=\"email\" type=\"email\" autocomplete=\"email\"></div>\n</div>\n<div class=\"qn-hp\" aria-hidden=\"true\"><label>Leave this empty<input name=\"company_website\" tabindex=\"-1\" autocomplete=\"off\"></label></div>\n<div class=\"qn-step\">Anything else</div>\n<textarea class=\"qn-field\" name=\"notes\" aria-label=\"Anything else\"></textarea>\n<label class=\"qn-terms\"><input type=\"checkbox\" id=\"qn-terms\"><span id=\"qn-termstext\"></span></label>\n<div class=\"qn-err\" id=\"qn-err\" role=\"alert\"></div>\n<div class=\"qn-pay\">\n<div><div class=\"qn-per\">Due today</div><div class=\"qn-due\" id=\"qn-due\"></div><div class=\"qn-later\">$750 deposit on a $1,500 website. Balance due before delivery.</div></div>\n<button type=\"submit\" class=\"qn-btn qn-btn-p\" id=\"qn-submit\" style=\"padding:17px 26px;font-size:16px\">Save and choose how to pay</button>\n</div>\n</form>\n<div id=\"qn-paystep\" class=\"qn-hide\">\n<div class=\"qn-eyebrow\">Sign up / Step 2 of 2</div>\n<h2>Choose how to pay</h2>\n<p class=\"qn-sub\">Your details are saved. Pay with any method below and put your order number in the payment note.</p>\n<div class=\"qn-bar\">\n<div><div class=\"qn-per\">Order number</div><div class=\"qn-oid\"><span id=\"qn-oid\"></span><button type=\"button\" class=\"qn-copy\" data-qn-copy=\"qn-oid\">Copy</button></div></div>\n<div style=\"text-align:right\"><div class=\"qn-per\">Due today</div><div class=\"qn-due\" id=\"qn-paydue\"></div></div>\n</div>\n<div class=\"qn-method\" id=\"qn-mcash\"><h3>Cash App</h3>\n<div class=\"qn-handle\"><span id=\"qn-cashtag\"></span><button type=\"button\" class=\"qn-copy\" data-qn-copy=\"qn-cashtag\">Copy</button></div>\n<p>Send <b class=\"qn-amt\"></b> and put <b class=\"qn-oidtext\"></b> in the note.</p>\n<div class=\"qn-acts\"><a class=\"qn-btn qn-btn-p\" id=\"qn-cashopen\" target=\"_blank\" rel=\"noopener\">Open Cash App</a><button type=\"button\" class=\"qn-btn qn-btn-g\" data-qn-sent=\"cashapp\">I sent it on Cash App</button></div></div>\n<div class=\"qn-method\" id=\"qn-mzelle\"><h3>Zelle</h3>\n<div class=\"qn-handle\"><span id=\"qn-zelle\"></span><button type=\"button\" class=\"qn-copy\" data-qn-copy=\"qn-zelle\">Copy</button></div>\n<p>Send <b class=\"qn-amt\"></b> from your bank app to <span id=\"qn-payee\"></span> and put <b class=\"qn-oidtext\"></b> in the memo.</p>\n<div class=\"qn-acts\"><button type=\"button\" class=\"qn-btn qn-btn-g\" data-qn-sent=\"zelle\">I sent it on Zelle</button></div></div>\n<div class=\"qn-method\" id=\"qn-mcard\"><h3>Card</h3>\n<p>Secure Stripe checkout. Your order number is attached automatically.</p>\n<div class=\"qn-acts\"><button type=\"button\" class=\"qn-btn qn-btn-g\" id=\"qn-cardgo\">Pay by card</button></div></div>\n<div class=\"qn-err\" id=\"qn-payerr\" role=\"alert\"></div>\n<p class=\"qn-note\">Questions before you pay? Email <a href=\"mailto:info@hsw365.net\">info@hsw365.net</a> with your order number.</p>\n</div>\n<div id=\"qn-donestep\" class=\"qn-hide qn-done\">\n<span class=\"qn-ok\" id=\"qn-donetag\">PAYMENT REPORTED</span>\n<h2 id=\"qn-donetitle\">You are in the build queue</h2>\n<p id=\"qn-donetext\"></p>\n<button type=\"button\" class=\"qn-btn qn-btn-g\" id=\"qn-doneclose\">Close</button>\n</div>\n</div></div>";document.body.appendChild(holder.firstChild);
})();
(function(){
  var API='https://lsxdlmrjrcivxwgfkpop.supabase.co/functions/v1/queenee',MAIL='info@hsw365.net';
  var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
  var fmt=function(n){return '$'+Number(n).toLocaleString('en-US')};
  var modal=$('#qn-modal'),form=$('#qn-form'),order=null,price=null,dep=null,last=null;
  if(!modal||!form)return;
  document.body.appendChild(modal);
  var wave=$('#qn-wave');for(var i=0;i<26;i++){var b=document.createElement('i');b.style.animationDelay=(-(i*37%150)/100)+'s';wave.appendChild(b)}
  fetch(API).then(function(r){return r.json()}).then(function(d){price=d.prices.website;dep=d.prices.websiteDeposit||price;setPrice()}).catch(function(){});
  function setPrice(){
    $('#qn-due').textContent=price?fmt(dep):'';
    $('#qn-termstext').textContent=price?'I understand the website is a one-time '+fmt(price)+' build, with '+fmt(dep)+' due today and '+fmt(price-dep)+' due before delivery.':'I understand this is a one-time payment for the website build.';
  }
  setPrice();
  var panes=['#qn-form','#qn-paystep','#qn-donestep'];
  function show(id){panes.forEach(function(p){$(p).classList.toggle('qn-hide',p!==id)});modal.scrollTop=0}
  function open(){last=document.activeElement;modal.classList.add('qn-on');document.documentElement.style.overflow='hidden';show(order?(order.done?'#qn-donestep':'#qn-paystep'):'#qn-form');setTimeout(function(){(order?$('#qn-close'):$('#qn-projectName')).focus()},60)}
  function close(){modal.classList.remove('qn-on');document.documentElement.style.overflow='';if(last&&last.focus)last.focus()}
  var L={artist:['About the artist','Artist or band name *','Genre','Links to your music, videos and socials','City you rep'],
         business:['About the business','Business name *','Type of business','Main services or products','City / service area'],
         other:['About the project','Name for the site *','What it is (podcast, book, event...)','Links we should see','City']};
  function labels(){var l=L[form.clientType.value]||L.other;$('#qn-about').textContent=l[0];$('#qn-lp').textContent=l[1];$('#qn-lc').textContent=l[2];$('#qn-ll').textContent=l[3];$('#qn-lo').textContent=l[4]}
  $$('[data-qn-open]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open()})});
  $('#qn-close').onclick=close;$('#qn-doneclose').onclick=close;
  modal.addEventListener('click',function(e){if(e.target===modal)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal.classList.contains('qn-on'))close()});
  form.addEventListener('change',function(){$('#qn-urlwrap').classList.toggle('qn-hide',form.siteType.value!=='rebuild');labels();$('#qn-err').style.display='none'});
  if(location.hash==='#signup')open();

  function api(body){
    var ac=new AbortController(),t=setTimeout(function(){ac.abort()},30000);
    return fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ac.signal})
      .then(function(r){return r.json().catch(function(){return {}}).then(function(d){if(!r.ok)throw Error(d.error||'That did not save. Try again.');return d})},
            function(){throw Error('Could not reach QUEENEE. Check your connection and try again, or email '+MAIL+'.')})
      .finally(function(){clearTimeout(t)});
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var f=form.elements,err=$('#qn-err'),v=function(k){return f[k].value.trim()};
    var bad=function(m){err.textContent=m;err.style.display='block';err.scrollIntoView({block:'center',behavior:'smooth'})};
    err.style.display='none';
    var body={action:'order',plan:'website',source:'shopify',clientType:form.clientType.value,siteType:form.siteType.value,currentUrl:v('currentUrl'),projectName:v('projectName'),category:v('category'),links:v('links'),location:v('location'),goal:v('goal'),name:v('name'),phone:v('phone'),email:v('email'),notes:v('notes'),company_website:f.company_website.value};
    if(!body.projectName||!body.name||!body.email)return bad('The name for the site, your name and your email are required.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email))return bad('Enter a valid email address.');
    if(body.siteType==='rebuild'&&!body.currentUrl)return bad('Enter your current website address, or choose "I need a new website".');
    if(!$('#qn-terms').checked)return bad('Check the box to confirm the price.');
    var btn=$('#qn-submit');btn.disabled=true;btn.textContent='Saving your details...';
    api(body).then(function(d){
      order={id:d.id,token:d.token,amount:d.amountDue,email:body.email,pay:d.payment,comp:d.comp};
      if(d.comp)finish('comp');else payStep();
    }).catch(function(x){bad(x.message)}).finally(function(){btn.disabled=false;btn.textContent='Save and choose how to pay'});
  });
  function payStep(){
    var o=order,p=o.pay,amt=fmt(o.amount);
    $('#qn-oid').textContent=o.id;$$('.qn-oidtext').forEach(function(e){e.textContent=o.id});
    $('#qn-paydue').textContent=amt;$$('.qn-amt').forEach(function(e){e.textContent=amt});
    $('#qn-cashtag').textContent=p.cashtag;$('#qn-cashopen').href='https://cash.app/'+encodeURIComponent(p.cashtag).replace('%24','$')+'/'+o.amount;
    $('#qn-zelle').textContent=p.zelle;$('#qn-payee').textContent=p.payee;
    $('#qn-mcash').classList.toggle('qn-hide',!p.cashtag);$('#qn-mzelle').classList.toggle('qn-hide',!p.zelle);$('#qn-mcard').classList.toggle('qn-hide',!p.stripe);
    show('#qn-paystep');
  }
  function finish(kind){
    order.done=true;var o=order;
    $('#qn-donetag').textContent=kind==='comp'?'OWNER ORDER':'PAYMENT REPORTED';
    $('#qn-donetitle').textContent=kind==='comp'?'Order saved':'You are in the build queue';
    var t=$('#qn-donetext');t.textContent='';
    var add=function(s,bold){var n=bold?document.createElement('b'):document.createTextNode(s);if(bold)n.textContent=s;t.appendChild(n)};
    if(kind==='comp'){add('Order ');add(o.id,1);add(' is saved with no payment due.')}
    else{add('Order ');add(o.id,1);add('. We match your payment to this order number, then email ');add(o.email,1);add(' to start your build. Keep this number for your records.')}
    show('#qn-donestep');
  }
  var payErr=function(m){var e=$('#qn-payerr');e.textContent=m;e.style.display=m?'block':'none'};
  $('#qn-cashopen').addEventListener('click',function(){api({action:'pay',id:order.id,token:order.token,method:'cashapp'}).catch(function(){})});
  $$('[data-qn-sent]').forEach(function(b){b.addEventListener('click',function(){
    payErr('');b.disabled=true;
    api({action:'pay',id:order.id,token:order.token,method:b.getAttribute('data-qn-sent'),reported:true}).then(function(){finish('paid')}).catch(function(x){payErr(x.message)}).finally(function(){b.disabled=false});
  })});
  $('#qn-cardgo').addEventListener('click',function(){
    var b=$('#qn-cardgo');b.disabled=true;b.textContent='Opening secure checkout...';
    var go=function(){var u=new URL(order.pay.stripe);u.searchParams.set('client_reference_id',order.id);u.searchParams.set('prefilled_email',order.email);location.href=u.toString()};
    api({action:'pay',id:order.id,token:order.token,method:'card'}).then(go,go);
  });
  $$('[data-qn-copy]').forEach(function(b){b.addEventListener('click',function(){
    var t=document.getElementById(b.getAttribute('data-qn-copy')).textContent;
    var done=function(s){b.textContent=s;setTimeout(function(){b.textContent='Copy'},1600)};
    if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){done('Copied')},function(){done('Select and copy')});else done('Select and copy');
  })});
})();
