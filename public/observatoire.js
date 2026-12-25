'use strict';
const client=supabase.createClient('https://lsrtlwapptlwkxcckoya.supabase.co','sb_publishable_ZYTFRBXc3WEU3YEK_dhBGQ_xZ9gimk1',{auth:{storageKey:'swb44-monitor',persistSession:false,detectSessionInUrl:false}});
const $=id=>document.getElementById(id),root=$('report'),pages=['Vue générale','Combats','Économie','Coffres','Parcours','Comptes','Technique','Signalements'];
let events=[],profiles=[],accounts=0,tab=0,epoch=0;
function node(tag,text,parent=root,cls=''){let el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=String(text);parent.append(el);return el}
const num=x=>Number.isFinite(+x)?Number(x):0,fmt=x=>num(x).toLocaleString('fr-FR',{maximumFractionDigits:2}),div=(a,b)=>b?fmt(a/b):'—',pct=(a,b)=>b?div(a*100,b)+' %':'—';
const sum=(a,f)=>a.reduce((s,x)=>s+num(f(x)),0),distinct=a=>new Set(a.map(e=>e.owner)).size;
function groups(a,by,fn){
 const map=new Map();for(const x of a){const k=String(by(x)??'—');if(!map.has(k))map.set(k,[]);map.get(k).push(x)}
 return [...map].sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>[k,...fn(v,k)])
}
function cards(rows){let wrap=node('div',null,root,'grid');for(const [label,value] of rows){let el=node('article',null,wrap);node('b',value,el);node('span',label,el)}}
function table(title,heads,rows,bar=false){
 const box=node('div',null,root,'panel');node('h2',title,box);
 if(!rows.length){node('p','Aucune donnée pour cette sélection.',box);return}
 let t=node('table',null,box),h=node('tr',null,t);
 for(const x of heads.split('|'))node('th',x,h);
 const max=Math.max(1,...rows.slice(0,2000).map(r=>num(r[1])));
 for(const row of rows.slice(0,2000)){const tr=node('tr',null,t);row.forEach((v,i)=>{const td=node('td',v??'—',tr);if(bar&&i===1){const m=node('meter',null,td);m.max=max;m.value=num(v)}})}
 if(rows.length>2000)node('p','Table limitée aux 2 000 premières lignes. Affine le filtre.',box)
}
function render(){
 root.replaceChildren();document.querySelectorAll('nav button').forEach((b,i)=>b.className=i===tab?'on':'');
 const user=$('who').value,ver=$('version').value;
 const all=events.filter(x=>(!user||x.owner===user)&&(!ver||x.version===ver)),kind=k=>all.filter(x=>x.kind===k);
 const p=profiles.filter(x=>!user||x.owner===user),f=kind('fight'),c=kind('cash'),boxes=kind('chest'),coins=c.filter(x=>x.unit==='coins'),income=a=>sum(a,x=>Math.max(0,num(x.delta))),spent=a=>sum(a,x=>Math.max(0,-num(x.delta))),hours=a=>sum(a,x=>x.seconds)/3600,wins=a=>a.filter(x=>x.result==='win').length;
 const modeRows=groups(f,x=>x.mode,(a,k)=>{let g=income(coins.filter(x=>x.mode===k&&x.source==='Combat'));return [a.length,pct(a.length,f.length),fmt(hours(a)),wins(a),a.filter(x=>x.result==='quit').length,g,div(g,hours(a))]});
 const modeTable=()=>table('Activité par mode','Mode|Parties|Part|Heures|Victoires|Abandons|Pièces combat|Pièces/h',modeRows,true);
 const ss=(a,key)=>sum(a,x=>x[key]),raw=a=>a.filter(x=>x.kind!=='feedback');
 if(tab===0){
 cards([['Comptes du jeu · global',accounts],['Joueurs observés',distinct(raw(all))],['Combats',f.length],['Minutes par joueur actif',div(hours(f)*60,distinct(f))],['Pièces/h · tous gains',div(income(coins),hours(f))],['Niveau moyen de fans',div(sum(p,x=>x.summary.level),p.length)],['Pass+ actif',pct(p.filter(x=>x.summary.plus).length,p.length)]]);
 modeTable();table('Activité quotidienne · UTC','Jour|Participants|Combats|Minutes|Pièces',groups(raw(all),x=>x.happened.slice(0,10),a=>[distinct(a),a.filter(x=>x.kind==='fight').length,fmt(hours(a)*60),income(a.filter(x=>x.unit==='coins'))]).sort((a,b)=>b[0].localeCompare(a[0])));
 }
 if(tab===1){
 const duels=f.filter(x=>x.tries&&x.mode!=='Entraînement'),bots=duels.filter(x=>x.opponent),counter=(a,k)=>sum(a,x=>x.opponent?.[k]);
 cards([['Durée moyenne · s',div(hours(f)*3600,f.length)],['K.O. en duel',pct(duels.filter(x=>x.ko).length,duels.length)],['Parades réussies',pct(ss(duels,'parries'),ss(duels,'attempts'))],['Garde · s',fmt(ss(f,'guard')/1000)],['Dégâts bloqués',ss(f,'absorbed')],['Ruptures',ss(f,'breaks')],['Dégâts après parade',ss(f,'replyDamage')],['Combos de 2',ss(f,'combos')] ]);
 table('Frappes des joueurs','Coup|Tentatives|Touches|Précision|Dégâts|Ripostes après parade',Object.entries({jab:'Direct',hookL:'Crochet gauche',hookR:'Crochet droit',upper:'Uppercut'}).map(([key,title])=>{const n=k=>sum(f,x=>x[k]?.[key]);return [title,n('tries'),n('land'),pct(n('land'),n('tries')),n('damage'),f.filter(x=>x.reply===key).length]}),true);
 table('Défense et feintes','Acteur|Feintes|Avancées|Pièges réussis|Esquives|Parfaites|Parades',[['Joueurs',ss(duels,'feints'),ss(duels,'advanced'),ss(duels,'bites'),sum(duels,x=>sum(Object.values(x.dodges||{}),n=>n)),ss(duels,'perfect'),ss(duels,'parries')],['Bots',counter(bots,'feint'),counter(bots,'advanced'),counter(bots,'feintTrap'),counter(bots,'dodges'),'—',counter(bots,'parry')]]);
 table('Précision des bots','Coup|Tentatives|Touches|Précision|Dégâts',Object.entries({jab:'Direct',hookL:'Crochet gauche',hookR:'Crochet droit',upper:'Uppercut'}).map(([key,title])=>{const n=k=>sum(bots,x=>x.opponent?.[k]?.[key]);return [title,n('tries'),n('land'),pct(n('land'),n('tries')),n('byHit')]}),true);
 table('Lecture de la garde','Acteur|Temps en garde (s)|Ruptures|Dégâts bloqués|Feintes réussies|Avancées touchées',
 [['Joueurs',fmt(ss(duels,'guard')/1000),ss(duels,'breaks'),ss(duels,'absorbed'),pct(ss(duels,'bites'),ss(duels,'feints')),pct(ss(duels,'advHit'),ss(duels,'advanced'))],
 ['Bots',fmt(counter(bots,'guard')/1000),counter(bots,'breaks'),counter(bots,'absorbed'),pct(counter(bots,'feintTrap'),counter(bots,'feint')),pct(counter(bots,'advHit'),counter(bots,'advanced'))]]);
 table('Adversaires virtuels','Bot|Duels|Victoires du bot|Frappes|Touches|Dégâts',groups(bots,x=>x.bot,a=>[a.length,a.filter(x=>x.result==='loss').length,...['atk','hit','damage'].map(k=>counter(a,k))]));
 for(const [label,k] of [['Style équipé','style'],['Profil de combat','profile'],['Elo avant le duel','elo']])table(label,label+'|Duels|Part|Victoires',groups(duels,x=>k==='elo'?(x.elo?Math.floor(num(x.elo)/200)*200+'–'+(Math.floor(num(x.elo)/200)*200+199):'Sans Elo'):x[k],a=>[a.length,pct(a.length,duels.length),pct(wins(a),a.length)]));
 }
 if(tab===2){
 const d=c.filter(x=>x.unit==='diamonds');cards([['Pièces gagnées',income(coins)],['Pièces dépensées',spent(coins)],['Diamants gagnés',income(d)],['Diamants dépensés',spent(d)]]);
 modeTable();table('Flux par origine','Origine|Opérations|Gains|Dépenses',groups(c,x=>x.unit+' · '+x.source,a=>[a.length,income(a),spent(a)]));
 const alerts=[];groups(raw(all),x=>x.owner,a=>{
 const cash=a.filter(x=>x.unit==='coins'),h=hours(a),rate=income(cash)/h,name=a[0].name;
 if(h>=2&&rate>150)alerts.push([name,fmt(rate)+' pièces/h',rate>250?'Prioritaire':'À examiner']);
 const pr=p.find(z=>z.owner===a[0].owner);if(pr&&pr.summary.level>=50&&h<20&&a.some(z=>z.kind==='visit'&&z.tutorial===false)&&a.some(z=>z.kind==='step'))alerts.push([name,'Niveau 50+','Vérifier le temps historique']);
 for(const u of ['coins','diamonds']){let last;for(const x of a.filter(x=>x.unit===u)){if(last!=null&&num(x.balance)-num(x.delta)!==last){alerts.push([name,u,'Discontinuité ou période non suivie']);break}last=num(x.balance)}}
 if(a.some(x=>x.site==='save'&&x.type==='wallet'))alerts.push([name,'Solde ou doublon','Sauvegarde refusée']);const claimed=new Set();for(const x of a.filter(z=>z.kind==='pass')){const key=x.season+'/'+x.key;if(claimed.has(key))alerts.push([name,key,'Réclamation répétée']);claimed.add(key)}
 return []});
 table('Alertes à vérifier · aucune sanction automatique','Compte|Indicateur|Signal',alerts)
 }
 if(tab===3){
 const items=a=>a.flatMap(x=>Array.isArray(x.items)?x.items.filter(Boolean):[]),drops=items(boxes);
 cards([['Ouvertures',boxes.length],['Objets',drops.length],['Doublons',pct(drops.filter(x=>x.dup).length,drops.length)],['Coffres avec obsidienne',pct(boxes.filter(x=>items([x]).some(i=>i.tier===6)).length,boxes.length)]]);
 table('Contenu par coffre','Type|Ouverts|Objets|Doublons|Avec obsidienne|Avec hémorragique',groups(boxes,x=>x.type+(x.table?' · table '+x.table:''),a=>[a.length,items(a).length,items(a).filter(x=>x.dup).length,...[6,7].map(t=>pct(a.filter(x=>items([x]).some(i=>i.tier===t)).length,a.length))]),true);
 table('Équipement au dernier relevé','Objet|Profils équipés',groups(p.flatMap(x=>Array.isArray(x.summary.gear)?x.summary.gear:[]),x=>x,a=>[a.length]));
 table('Objets obtenus','Objet|Exemplaires|Doublons',groups(drops,x=>x.id,a=>[a.length,a.filter(x=>x.dup).length]))
 }
 if(tab===4){
 const users=distinct(raw(all)),steps=[['Participants',users],['Tutoriel commencé',distinct(kind('step').filter(x=>x.step==='Tutoriel commencé'))],['Tutoriel terminé observé',distinct(kind('step').filter(x=>x.step==='Tutoriel terminé'))],['Combat',distinct(f)],['Victoire',distinct(f.filter(x=>x.result==='win'))],['Coffre',distinct(boxes)],['Dépense',distinct(c.filter(x=>x.delta<0))]];
 table('Étapes observées pendant la période','Étape|Joueurs|Part',steps.map(([k,n])=>[k,n,pct(n,users)]),true);
 table('Retour après le premier partage · jours UTC','Délai|Revenus|Éligibles|Taux',[1,7].map(n=>{const day=t=>Math.floor(Date.parse(t)/86400000),a=p.filter(z=>day(z.first_seen)+n<day(new Date())&&Date.parse(z.first_seen)>=Date.now()-num($('days').value)*86400000),ok=a.filter(z=>raw(all).some(e=>e.owner===z.owner&&day(e.happened)===day(z.first_seen)+n));return ['J+'+n,ok.length,a.length,pct(ok.length,a.length)]}));
 table('Académie','Leçon|Débuts|Réussites',groups(kind('lesson'),x=>x.id,a=>[a.filter(x=>!x.done).length,a.filter(x=>x.done).length]));
 table('Difficulté','Étape|Parties|Défaites|Abandons',groups(f.filter(x=>x.table||x.mode==='Urbain'),x=>x.table?'Table '+x.table:'Vague '+x.wave,a=>[a.length,a.filter(x=>x.result==='loss').length,a.filter(x=>x.result==='quit').length]));
 const runs=[];groups(f,x=>x.owner,a=>{let l=0;for(const x of a)l=x.result==='loss'?l+1:0;runs.push(l);return []});table('Série à la dernière partie observée','Défaites consécutives|Joueurs',groups(runs,x=>x,a=>[a.length]));
 }
 if(tab===5){
 table('Dernier relevé par profil','Pseudo|Relevé|Pièces|Total gagné|Diamants|Objets|Fans|Niveau|Pass|Trophées',p.map(({name,seen,summary:s})=>[name,seen.slice(0,10),s.coins,s.total,s.diamonds,s.items,s.fans,s.level,(s.pass||'—')+' '+s.passLevel+(s.plus?' +':''),s.trophies]));
 table('Collection par rareté','Compte|Commun|Rare|Épique|Légendaire|Exotique|Obsidienne|Hémorragique',p.map(x=>[x.name,...(Array.isArray(x.summary.tiers)?x.summary.tiers.slice(1,8):[])]));
 modeTable();table('Sur la période','Compte|Parties|Victoires|Minutes|Gains|Dépenses',groups(raw(all),x=>x.owner,a=>[a[0].name,a.filter(x=>x.kind==='fight').length,wins(a),fmt(hours(a)*60),income(a.filter(x=>x.unit==='coins')),spent(a.filter(x=>x.unit==='coins'))]).map(r=>r.slice(1)))
 }
 if(tab===6){
 const load=kind('visit').filter(x=>x.load>0);
 cards([['Chargement · ms',div(ss(load,'load'),load.length)],['Incidents',kind('error').length],['Échecs de sauvegarde',kind('error').filter(x=>x.site==='save').length],['Coupures détectées',kind('disconnect').length],['Images coffre > 16 ms CPU',ss(kind('opening'),'slow')]]);
 table('Fluidité mesurée en combat','Mode|Images|IPS moyens|Images sous 30 IPS',groups(f,x=>x.mode,a=>[ss(a,'frames'),div(ss(a,'frames')*1000,ss(a,'ms')),pct(ss(a,'slow'),ss(a,'frames'))]));
 table('Incidents','Code|Nombre|Joueurs',groups(kind('error'),x=>x.site+' · '+x.type,a=>[a.length,distinct(a)]));
 }
 if(tab===7)table('Retours des joueurs','Compte|Date|Sujet|Mode|Message|Diagnostics',kind('feedback').reverse().map(x=>[x.name,x.happened.slice(0,16),x.topic,x.mode,x.message,Array.isArray(x.errors)?x.errors.join(' · '):'']));
}
function options(id,values){const sel=$(id),old=sel.value;sel.replaceChildren();for(const [v,s] of values)sel.add(new Option(s,v));if([...sel.options].some(o=>o.value===old))sel.value=old}
async function load(){
 const ticket=++epoch;$('notice').textContent='Lecture des statistiques…';let cursor=0,rows=[],pp=[],count=0;
 try{do{
  const {data,error}=await client.rpc('swb_dashboard44',{days:+$('days').value,cursor_id:cursor});
  if(ticket!==epoch)return;if(error)throw error;
  if(!cursor){pp=data.profiles;count=data.accounts}
  for(const x of data.events)rows.push({...x.payload,...x,version:x.payload?.version||x.version});
  if(data.events.length<500)break;cursor=data.events.at(-1).seq;
 }while(true);
 profiles=pp;accounts=count;events=rows;
 options('version',[['','Toutes versions'],...[...new Set(events.map(x=>x.version))].map(x=>[x,x])]);
 options('who',[['','Tous les comptes'],...new Map([...profiles,...events].map(x=>[x.owner,x.name]))]);
 $('login').hidden=true;$('dash').hidden=$('out').hidden=false;
 $('notice').textContent=fmt(rows.length)+' événements · '+new Date().toLocaleTimeString('fr-FR');render()
 }catch{if(ticket===epoch){clear();$('notice').textContent='Accès refusé ou données indisponibles. Vérifie ton rôle et la migration.'}}
}
function clear(){epoch++;events=[];profiles=[];accounts=0;$('dash').hidden=$('out').hidden=true;$('login').hidden=false;root.replaceChildren();$('who').replaceChildren();$('notice').textContent=''}
$('login').onsubmit=async e=>{e.preventDefault();const [mail,pass,submit]=e.target.elements;submit.disabled=true;
 try{const r=await client.auth.signInWithPassword({email:mail.value.trim(),password:pass.value});if(r.error)throw r.error;await load()}catch{$('notice').textContent='Connexion impossible.'}finally{pass.value='';submit.disabled=false}};
$('out').onclick=()=>{clear();client.auth.signOut({scope:'local'})};
for(const [i,t] of pages.entries())node('button',t,document.querySelector('nav')).onclick=()=>{tab=i;render()};
$('days').onchange=$('refresh').onclick=load;$('who').onchange=$('version').onchange=render;

