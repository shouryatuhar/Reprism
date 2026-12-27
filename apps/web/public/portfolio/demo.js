'use strict';
const $ = (id) => document.getElementById(id);
const labels = ['Open catalog', 'Add Aurora desk lamp', 'Open checkout', 'Submit Pay now'];
let recording = false, stage = 'catalog', failed = false, generated = false, fixed = false, active = 'screenshot', events = [], runs = [], busy = false, timer;
const escapeText = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function announce(message) { $('announcement').textContent = message; }
function event(label) { if (recording && !events.includes(label)) events.push(label); renderEvents(); }
function renderEvents() {
  $('count').textContent = events.length + ' events';
  $('live-events').innerHTML = events.map((label,i) => `<li><span class="event-dot">${i+1}</span><span>${label}</span><small class="mono">00:0${i+1}</small></li>`).join('');
}
function shop() {
  $('address').textContent = stage;
  $('bag').textContent = stage === 'catalog' ? 'Bag · 0' : 'Bag · 1';
  $('bag').disabled = stage === 'catalog';
  $('shop-content').innerHTML = stage === 'catalog' ? `<div class="product"><div class="lamp" aria-hidden="true"><span class="lamp-shade"></span><span class="lamp-stem"></span><span class="lamp-base"></span><small>A LITTLE LIGHT GOES A LONG WAY.</small></div><div class="product-copy"><span class="eyebrow">GOOD THINGS FOR YOUR DESK</span><h3>Aurora<br>desk lamp</h3><p>For bright ideas.<br>And the occasional late night.</p><strong>$48.00</strong><button id="add" ${!recording?'disabled':''}>Add to bag <span>+</span></button></div></div>` : `<div class="checkout"><span class="eyebrow">ONE LAST THING</span><h3>Your desk's about<br>to get brighter.</h3><div class="order"><span>Aurora desk lamp <small>Qty 1 · warm white</small></span><strong>$48.00</strong></div><div class="order"><span>Shipping</span><span>On us</span></div><div class="order total"><strong>Total</strong><strong>$48.00</strong></div><button id="pay" ${failed && !fixed?'disabled':''}>${fixed ? 'Place sample order' : 'Pay now'} →</button><p class="shop-message ${failed&&!fixed?'failed':''}" role="status">${fixed?'✓ Demo patch applied. The checkout is ready.':failed?'Something went wrong. Checkout failed (500).':'A sample checkout. No payment details needed.'}</p></div>`;
  if ($('add')) $('add').onclick = () => { event(labels[1]); stage='checkout'; event(labels[2]); shop(); announce('Now click Pay now. This checkout has a bug waiting for you.'); };
  if ($('pay')) $('pay').onclick = () => {
    if (fixed) { $('pay').disabled=true; document.querySelector('.shop-message').textContent='✓ Order placed (200). Run sample verification below.'; return; }
    event(labels[3]); failed=true; recording=false; $('record-status').textContent='✓ Sample capture complete'; $('record').disabled=true; $('failure-signal').hidden=false; $('capture-heading').textContent='Aha. There’s the bug.'; $('hint').textContent='The checkout returned 500. Turn these sample events into a report.'; $('generate').disabled=false; shop(); announce('Failure captured in this simulation. Build the sample report to inspect the evidence.');
  };
}
function evidence() {
  document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.tab===active)));
  if(active==='screenshot') $('evidence').innerHTML='<figure><img src="./checkout-failure.png" alt="Screenshot of the local demo checkout displaying Checkout failed (500)"><figcaption>Real local demo screenshot · synthetic checkout, no customer data</figcaption></figure>';
  if(active==='console') $('evidence').innerHTML='<div class="evidence-heading"><span class="badge error">CONSOLE ERROR</span><button id="copy-evidence">Copy error</button></div><pre tabindex="0">error: Checkout failed 500\n  at POST /api/checkout</pre><p class="evidence-note">Recorded at the payment submit step. Sample content reflects the local fixture.</p>';
  if(active==='network') $('evidence').innerHTML='<div class="evidence-heading"><span class="badge error">500 · SERVER ERROR</span><button id="copy-evidence">Copy request</button></div><pre tabindex="0">POST https://northline.example/api/checkout\nStatus: 500\nResult: Payment processor unavailable</pre><p class="evidence-note">Request metadata only. No cookies, headers, or request bodies are included.</p>';
  if(active==='verification') $('evidence').innerHTML='<div class="verification"><span class="badge lavender">SIMULATED VERIFICATION</span><h3>'+ (busy?'Checking the sample checkout…':runs.length?'The before and after.':'Does the fix hold?')+'</h3><p>This walkthrough shows the supported local runner’s result format. No browser is launched here.</p><ol>'+runs.map(run=>'<li class="'+(run.passed?'pass':'fail')+'"><strong>'+ (run.passed?'✓ Passed':'× Failed')+'</strong><span>Checkout '+run.status+' · '+(run.passed?'Order placed, no console error':'Checkout failed, console error present')+'</span></li>').join('')+'</ol>'+(!runs.length?'<p>Apply the demo fix, then run sample verification.</p>':'')+'</div>';
  if($('copy-evidence')) $('copy-evidence').onclick=async()=>{const value=active==='console'?'error: Checkout failed 500':'POST https://northline.example/api/checkout → 500'; await copy(value,$('copy-evidence'));};
}
async function copy(value, button) { try { await navigator.clipboard.writeText(value); button.textContent='Copied ✓'; } catch { button.textContent='Select text to copy'; } }
function report(scroll=true) {
  generated=true; $('report').hidden=false; $('progress-2').classList.add('current');
  $('timeline').innerHTML=labels.map((label,i)=>`<li><button data-event="${i}"><span>0${i+1}</span>${label}</button></li>`).join('');
  document.querySelectorAll('[data-event]').forEach(button=>button.onclick=()=>{document.querySelectorAll('[data-event]').forEach(item=>item.classList.remove('selected'));button.classList.add('selected');active=Number(button.dataset.event)===3?'network':'screenshot';evidence();announce('Selected timeline event: '+labels[Number(button.dataset.event)]);});
  evidence(); if(scroll) $('report').scrollIntoView({behavior:'smooth',block:'start'});
}
$('record').onclick=()=>{recording=true; $('progress-1').classList.add('current'); $('record-status').textContent='● Sample recording'; $('record').disabled=true; $('record').textContent='Recording sample'; event(labels[0]);shop();announce('Sample recording started. Add the Aurora lamp to your bag.');};
$('bag').onclick=()=>{stage='checkout';shop();};
$('generate').onclick=()=>{report();$('generate').disabled=true;announce('Sample report ready. Explore the tabs or select a timeline step.');};
document.querySelectorAll('[data-tab]').forEach(button=>button.onclick=()=>{active=button.dataset.tab;evidence();});
$('share').onclick=()=>{const url=new URL(location.href);url.search='';url.hash='sample-report';$('share-url').value=url.href;$('share-panel').hidden=false;$('share-message').textContent='This link opens the repeatable public sample. It does not publish private evidence.';};
$('copy-share').onclick=()=>copy($('share-url').value,$('copy-share'));
$('fix').onclick=()=>{fixed=true;$('fix').disabled=true;$('fix').textContent='✓ Demo fix applied';$('verify').disabled=false;$('progress-3').classList.add('current');shop();announce('Demo patch applied. Run sample verification to compare both outcomes.');};
$('verify').onclick=()=>{if(busy)return;busy=true;active='verification';$('verify').disabled=true;runs=[{passed:false,status:500}];evidence();timer=setTimeout(()=>{busy=false;runs.push({passed:true,status:200});$('report-status').textContent='✓ Verified in simulation';$('report-status').className='badge mint';$('verify').disabled=false;$('verify').textContent='Run sample verification again';evidence();announce('Sample verification passed: checkout 200, order placed, no console error.');},650);};
$('reset').onclick=()=>{clearTimeout(timer);recording=false;stage='catalog';failed=false;generated=false;fixed=false;active='screenshot';events=[];runs=[];busy=false;$('report').hidden=true;$('failure-signal').hidden=true;$('share-panel').hidden=true;$('record').disabled=false;$('record').textContent='Start sample recording';$('record-status').textContent='○ Ready to capture';$('generate').disabled=true;$('fix').disabled=false;$('fix').textContent='Apply the demo fix ✦';$('verify').disabled=true;$('verify').textContent='Run sample verification ✓';$('report-status').textContent='● Open · High severity';$('report-status').className='badge peach';$('capture-heading').textContent='Every click has a clue.';$('hint').textContent='Start the sample recording, then add the lamp to your bag and try checking out.';document.querySelectorAll('.progress li').forEach(item=>item.classList.remove('current'));history.replaceState(null,'',location.pathname+location.search);renderEvents();shop();announce('Fresh start. Your mission: reproduce the broken checkout.');};
let dark=false;try{dark=localStorage.getItem('reprism-public-theme')==='dark';}catch{}document.documentElement.classList.toggle('dark',dark);
$('theme').onclick=()=>{dark=!dark;document.documentElement.classList.toggle('dark',dark);try{localStorage.setItem('reprism-public-theme',dark?'dark':'light');}catch{}};
if(new URLSearchParams(location.search).get('local')==='1' && ['localhost','127.0.0.1'].includes(location.hostname)){ $('local-link').href='/app';$('local-link').target='_top';$('local-link').textContent='Open local workspace ↗'; }
shop();
if(location.hash==='#sample-report'){events=[...labels];failed=true;stage='checkout';renderEvents();shop();report(false);setTimeout(()=>$('report').scrollIntoView(),150);}
