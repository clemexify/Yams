// ══ LANGUE ═══════════════════════════════════════════════
// Français par défaut, anglais sur /en. L'adresse décide de la langue ; le choix
// automatique à la première visite est une redirection faite dans le <head>
// d'index.html. Hors production le serveur local ne réécrit pas /en : on passe par
// ?lang=en. Les traductions des textes statiques et des tableaux de données sont dans
// textes-en.js, les chaînes construites ici passent par tr(français, anglais).
const LANG_KEY='yams_lang';
const EN=(()=>{
  const p=new URLSearchParams(location.search).get('lang');
  if(p==='en'||p==='fr')return p==='en';
  // Calendrier de l'avent (/avent/N) : une seule adresse pour les deux langues, qui suit
  // le choix mémorisé, sinon la langue du navigateur, comme le script de l'en-tête.
  if(/^\/avent(\/|$)/.test(location.pathname)){
    let c=null;try{c=localStorage.getItem(LANG_KEY);}catch(e){}
    if(c)return c==='en';
    return !/^fr\b/i.test((navigator.languages&&navigator.languages[0])||navigator.language||'fr');
  }
  return /^\/en\/?$/.test(location.pathname);
})();
function tr(fr,en){return EN?en:fr;}
// Dates et nombres affichés. Les dates enregistrées (records, scores) restent en fr-FR.
const LOCALE=EN?(/^en/i.test(navigator.language||'')?navigator.language:'en-US'):'fr-FR';
// 1er, 2e en français ; 1st, 2nd, 3rd, 4th en anglais
function rang(n){
  if(!EN)return n+(n===1?'er':'e');
  const d=n%100;
  return n+(d>10&&d<14?'th':(['th','st','nd','rd'][n%10]||'th'));
}
// Prénom par défaut quand le joueur n'en a pas saisi
const NOM_DEFAUT=tr('Joueur','Player');
function estNomDefaut(n){return n==='Joueur'||n==='Player';}
function adresseLangue(l){
  if(/^\/avent(\/|$)/.test(location.pathname))return location.pathname; // langue lue dans le choix mémorisé
  if(/(^|\.)monyams\.app$/.test(location.hostname))return l==='en'?'/en':'/';
  const q=new URLSearchParams(location.search);q.set('lang',l);
  return location.pathname+'?'+q;
}
// Bouton de bascule du pied d'accueil. Le choix est mémorisé : il prime ensuite sur
// la langue du navigateur.
function changerLangue(){
  const l=EN?'fr':'en';
  try{localStorage.setItem(LANG_KEY,l);}catch(e){}
  location.href=adresseLangue(l);
}
// Pose l'anglais sur le HTML statique. app.js est chargé en fin de <body>, de façon
// synchrone : tout est remplacé avant le premier affichage, sans éclair de français.
function appliquerLangue(){
  const code=document.getElementById('ss-lang-code'),btn=document.getElementById('ss-lang');
  if(code)code.textContent=EN?'FR':'EN';
  if(btn){btn.setAttribute('aria-label',EN?'Passer en français':'Switch to English');btn.lang=EN?'fr':'en';}
  if(!EN)return;
  document.documentElement.lang='en';
  document.querySelectorAll('[data-t]').forEach(el=>{const t=EN_TXT[el.dataset.t];if(t!==undefined)el.innerHTML=t;});
  document.querySelectorAll('[data-ta]').forEach(el=>{
    const a=EN_ATTR[el.dataset.ta];if(a)Object.keys(a).forEach(k=>el.setAttribute(k,a[k]));
  });
  const regles=document.querySelector('#sr .sr-body');if(regles)regles.innerHTML=EN_RULES;
  // Balises lues par les moteurs (qui exécutent le script) et par l'historique
  document.title=EN_META.title;
  const pose=(sel,attr,v)=>{const m=document.querySelector(sel);if(m)m.setAttribute(attr,v);};
  pose('meta[name="description"]','content',EN_META.description);
  pose('link[rel="canonical"]','href','https://monyams.app/en');
  pose('meta[property="og:url"]','content','https://monyams.app/en');
  pose('meta[property="og:title"]','content',EN_META.title);
  pose('meta[property="og:description"]','content',EN_META.ogDescription);
  pose('meta[name="twitter:title"]','content',EN_META.title);
  pose('meta[name="twitter:description"]','content',EN_META.ogDescription);
}
appliquerLangue();

// ══ BOTS ═════════════════════════════════════════════════
const BOTS=[
  {id:'blaise',name:'Blaise',em:'🎲',
   desc:'Stratège probabiliste',quip:'Pascal dans la tête',
   dice:['Hmm. Intéressant.','Je calcule mes options.','Exactement ce que je voulais.','Pas idéal, mais gérable.'],
   ahead:['+{d} pts. Les probabilités sont de mon côté. 📊','Mes simulations Monte Carlo prédisaient ça. 🤓','Le bonus chiffres, c\'est la clé. Tu le sais ? 🔑'],
   behind:['{a} pts derrière. Je me rattrapperai sur les figures. 💪','Bien joué. Mais la partie est longue. 😤','Profite. Les probabilités s\'équilibrent toujours. 📉'],
   equal:['Serré. Ça va se jouer sur les cases difficiles. ⚡','Le vrai jeu commence. 🎲'],
   trans:['Pascal avait raison sur tout. Sauf peut-être sur ce coup-là.','J\'analyse. Ne sois pas pressé.','Les chiffres ne mentent pas. Moi si, parfois.']},
  {id:'diceman',name:'Diceman',em:'🎰',
   desc:"L'homme dé",quip:'Né pour le yams',
   dice:['Come on les dés !','Alleeez !','C\'est ça qu\'on veut !','Ouais ouais !'],
   ahead:['YEAAH ! Les dés sont avec moi ! 🎰','Je suis en feu ! 🔥','Tu vois ça ? C\'est de la magie. ✨'],
   behind:['Bah. Les dés feront leur travail. 🎲','Je perds ? Non. Je chauffe. 🔥','Attends le yams. Il ARRIVE. 🎰'],
   equal:['Le destin balance. J\'aime ça. ⚖️','On verra qui les dés aiment le plus. 🎲'],
   trans:['Les dés ont parlé. Ça va ? 🎲','Je pourrais faire ça toute la journée.','Ta chance contre ma chance.']},
  {id:'lucky',name:'Lucky Strike',em:'🍀',
   desc:'La chanceuse',quip:'La fortune sourit aux audacieux',
   dice:['🍀 Allez !','Croisons les doigts !','La chance est là !','Ooh yes !'],
   ahead:['La chance, c\'est un talent. 🍀','Fortune et gloire. Dans cet ordre. 🌟','Certains appellent ça de la chance. Moi j\'appelle ça du style. ✨'],
   behind:['Ma chance recharge. Patience. 🍀','Ce n\'est pas de la malchance, c\'est du suspense. 🎭','Le coup de théâtre arrive. Je le sens. ✨'],
   equal:['La chance équilibre tout. Pour l\'instant. 🍀','Coin flip. Sauf que c\'est des dés. 🎲'],
   trans:['Strike ! Ou presque. 🍀','La chance sourit, parfois elle rit aux éclats.','Tu te sens chanceux aujourd\'hui ?']},
  {id:'axiom',name:'Axiom',em:'🤖',
   desc:'La machine froide',quip:'Calcul pur, zéro émotion',
   dice:['Calcul.','Traitement.','Données reçues.','Optimal.'],
   ahead:['Avantage calculé. Maintien de la trajectoire.','Probabilité de victoire : 73.4%. Dans la marge.','Score optimal atteint.'],
   behind:['Déficit temporaire. Recalibration en cours.','Sous-performance enregistrée. Ajustement activé.','Écart de {a} pts. Correction possible.'],
   equal:['Égalité parfaite. Situation nominale.','Score identique. Variance attendue.'],
   trans:['Séquence terminée. Données enregistrées.','Traitement du tour : complet.','Optimisation en cours.']},
  {id:'rosie',name:'Rosie',em:'☕',
   desc:'La joueuse de café',quip:'Expérimentée et redoutable',
   dice:['Mmh. ☕','Je vois ce que je peux faire.','Pas mal, pas mal.','Voilà qui est mieux.'],
   ahead:['J\'ai vu pire. Et j\'ai gagné. ☕','Ça marche encore, cette vieille stratégie. 😌','Quand on a joué autant de parties...'],
   behind:['Patience, mon ami. ☕','J\'ai rattrapé des écarts bien plus grands.','Ce n\'est pas fini tant que ce n\'est pas fini.'],
   equal:['On se tient. Comme souvent à ce stade. ☕','Bien joué. Continue comme ça.'],
   trans:['Un bon coup. Ou pas. Le temps le dira. ☕','J\'en ai vu d\'autres.','La partie se joue souvent à ce moment-là.']},
  {id:'culman',name:'Culman',em:'🍜',
   desc:'Le cul bordé de nouilles',quip:'Imprévisible, toujours chanceux',
   dice:['Oh ! 🍀','Ah bah tiens !','C\'est cadeau ça ! 🍜','Je vais pas me plaindre !'],
   ahead:['Encore ?! Même moi je suis surpris. 🍀','Je comprends pas comment c\'est possible. 🤷','Les nouilles portent bonheur. 🍜'],
   behind:['Mes nouilles chargent. 🍜','Je perds souvent au début. Après ça part.','Normal. Je calibre. 🍀'],
   equal:['C\'est serré ? Attend la fin. 🍜','Ouais c\'est normal je vais doucement. 🍀'],
   trans:['Honnêtement j\'ai pas compris ce que j\'ai fait mais ça marche. 🍀','Les dés m\'aiment. On n\'y peut rien.','🍜 Encore un coup de bol ?']},
];
if(EN)BOTS.forEach(b=>Object.assign(b,EN_BOTS[b.id]||{}));

// ══ CONSTANTES ══════════════════════════════════════════
const SAVE_KEY='yams_save';
const DAILY_KEY='yams_daily';
const DAILY_SAVE_KEY='yams_daily_save';
const DAILY_PSEUDO_KEY='yams_daily_pseudo';
const PLAYER_NAME_KEY='yams_player_name';
const RULES_KEY='yams_rules_seen';
const BADGE_KEY='yams_badges';
const STATS_KEY='yams_stats';
// Le prénom par défaut est enregistré comme un prénom saisi : après un changement de
// langue, on le remet dans la langue en cours, sinon "Player" s'afficherait en français.
try{const n=localStorage.getItem(PLAYER_NAME_KEY);if(n&&estNomDefaut(n)&&n!==NOM_DEFAUT)localStorage.setItem(PLAYER_NAME_KEY,NOM_DEFAUT);}catch(e){}
const CNAME=EN
  ?{normal:'Free',desc:'Down',asc:'Up',seche:'One-shot',annonce:'Called',milieu:'Middle',double:'Double',cadeau:'Gift',triple:'Triple'}
  :{normal:'Normale',desc:'Descendante',asc:'Montante',seche:'Sèche',annonce:'Annoncée',milieu:'Milieu',double:'Double',cadeau:'Cadeau',triple:'Triple'};
const BADGES=[
  {id:'premiere',em:'🌱',name:'Première partie',desc:'Jouer sa première partie',cat:'regularite'},
  {id:'r10',em:'⚀',name:'Régulier',desc:'10 parties jouées',cat:'regularite'},
  {id:'r20',em:'⚁',name:'Habitué',desc:'20 parties jouées',cat:'regularite'},
  {id:'r30',em:'⚂',name:'Assidu',desc:'30 parties jouées',cat:'regularite'},
  {id:'r40',em:'⚃',name:'Vétéran',desc:'40 parties jouées',cat:'regularite'},
  {id:'r50',em:'⚄',name:'Expert',desc:'50 parties jouées',cat:'regularite'},
  {id:'r60',em:'⚅',name:'Maître',desc:'60 parties jouées',cat:'regularite'},
  {id:'yams_master',em:'🏆',name:'Yams Master',desc:'Dépasser 1250 pts en une partie',cat:'performance'},
  {id:'pojuste',em:'☘️',name:"C'est Pô Juste",desc:'Terminer une partie sous 800 pts',cat:'performance'},
  {id:'bol',em:'🍀',name:'Monsieur le Bol',desc:'3 Yams réussis dans une partie',cat:'performance'},
  {id:'boumbacar',em:'👊',name:'Boumbacar',desc:'Yams avec les cinq dés à 6',cat:'performance'},
  {id:'yams_seche',em:'🍑',name:'Culman',desc:'Réussir un Yams sec',cat:'performance'},
  {id:'brasgueille',em:'🧦',name:'Bras de Gueille',desc:'Terminer sans aucun bonus +30',cat:'technique'},
  {id:'propre',em:'🧹',name:'Monsieur Propre',desc:'Aucune figure barrée (sauf Yams)',cat:'technique'},
  {id:'bonus30',em:'⭐',name:'Le Bonus',desc:'Décrocher un bonus +30 dans une colonne',cat:'technique'},
  {id:'col_parfaite',em:'🏛️',name:'Colonne Parfaite',desc:'+30 ET aucune figure barrée dans une colonne',cat:'technique'},
  {id:'suite_ideas',em:'🧵',name:'De la Suite',desc:'Une suite dans chaque colonne (3 colonnes minimum)',cat:'technique'},
  {id:'madame',em:'🌸',name:'Madame Parfaite',desc:'Bonus +30 dans chaque colonne (3 colonnes minimum)',cat:'technique'},
  {id:'seum_master',em:'😤',name:'Seum Master',desc:'Placer un Yams hors de la case Yams',cat:'technique'},
  {id:'beat_culman',em:'🍜',name:'Culman Crusher',desc:'Battre Culman',cat:'bots'},
];
if(EN)BADGES.forEach(b=>{const e=EN_BADGES[b.id];if(e){b.name=e[0];b.desc=e[1];}});
// ══ ICÔNES ═══════════════════════════════════════════════
// Pictos en trait fin, dans le style des onglets de mode. Les emojis restent
// réservés aux tuiles de badges et aux personnages (bots), où ils se lisent
// comme des vignettes assumées et non comme des icônes d'interface.
const ICON_PATHS={
  de:'<rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/>',
  publier:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  livre:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  flamme:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  trophee:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
  medaille:'<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
  grille:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  cadenas:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  cible:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  valide:'<polyline points="20 6 9 17 4 12"/>',
};
function icone(nom,taille=14,style=''){
  const d=ICON_PATHS[nom];if(!d)return'';
  return`<svg width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;flex-shrink:0;${style}">${d}</svg>`;
}

const SB_URL='https://lsxjukvyadhdqlobpdcw.supabase.co/rest/v1';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxzeGp1a3Z5YWRoZHFsb2JwZGN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3MTAzNjcsImV4cCI6MjA5NDI4NjM2N30.v7GquWhNK7W_ss04Ed1u7hn8Z-wby515TJI8MyG929A';
const SB_HDR={'Content-Type':'application/json','apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY};
// Hors de monyams.app (serveur local, test depuis un téléphone sur le réseau), aucune
// écriture ne part vers la base de production : suivi, scores, parcours, tout est
// bloqué d'un coup. Seules les lectures passent, plus la fonction de stats de
// l'accueil, qui est une lecture appelée en POST.
if(!/(^|\.)monyams\.app$/.test(location.hostname)){
  const _fetch=window.fetch.bind(window);
  window.fetch=function(url,opts){
    const m=((opts&&opts.method)||'GET').toUpperCase();
    if(String(url).startsWith(SB_URL)&&m!=='GET'&&m!=='HEAD'&&!/\/rpc\/(get_homepage_stats|advent_board|advent_case|advent_today)/.test(String(url))){
      console.info('[hors prod] écriture bloquée :',m,String(url).replace(SB_URL,''));
      return Promise.resolve(new Response(null,{status:204}));
    }
    return _fetch(url,opts);
  };
  if(navigator.sendBeacon){
    const _beacon=navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon=function(url,data){
      if(String(url).startsWith(SB_URL)){console.info('[hors prod] beacon bloqué');return true;}
      return _beacon(url,data);
    };
  }
}
function trackEvent(type,evtMode,nb_players,pseudo,score,level_id,nb_cols){
  const m=evtMode==='solo'?'local':evtMode;
  if(type==='game_start')noterJoueurArrive(pseudo);
  fetch(SB_URL+'/events',{method:'POST',headers:{...SB_HDR,'Prefer':'return=minimal'},
    body:JSON.stringify({type,mode:m,nb_players,pseudo:pseudo||null,score:score??null,level_id:level_id||null,nb_cols:nb_cols||null})}).catch(()=>{});
}
// Suivi du tunnel des deux fonctionnalités de grille, et des clics sur Ko-fi (type
// `kofi_clic`, depuis 1.11.1) : même table, qui n'a ni contrainte ni filtre sur `type`.
// Table dédiée `grille_events`, séparée de `events` : le tunnel n'est pas une
// partie, et le mélanger fausserait tous les comptages existants qui agrègent
// `events` sans filtrer sur le type. Voir sql/grille_events.sql.
// `o.beacon` sert aux clics qui quittent la page : un fetch y serait interrompu.
function suiviGrille(type,o){
  o=o||{};
  try{
    const corps=JSON.stringify({type,
      nb_cols:o.cols||null,
      brelans:(o.brelans===undefined?null:!!o.brelans),
      pseudo:localStorage.getItem(PLAYER_NAME_KEY)||null});
    if(o.beacon&&navigator.sendBeacon){
      navigator.sendBeacon(SB_URL+'/grille_events?apikey='+encodeURIComponent(SB_KEY),
        new Blob([corps],{type:'application/json'}));
      return;
    }
    fetch(SB_URL+'/grille_events',{method:'POST',headers:{...SB_HDR,'Prefer':'return=minimal'},
      body:corps,keepalive:true}).catch(()=>{});
  }catch(e){}
}
// Provenance des nouveaux visiteurs (1.16.7). À la toute première visite d'un appareil
// (aucune clé yams_ en mémoire, relevé par le script de l'en-tête avant tout le reste),
// on note d'où il vient dans grille_events, ligne `arrivee:<source>:<page>:<appareil>`,
// puis `joueur:<source>:<page>:<appareil>` avec le prénom à sa première partie. La table
// n'a pas d'autre champ texte libre que `type`, d'où ce format (aucun « : » dans les champs).
// Source : paramètre ?s= des liens (wa-defi, wa-solo, partage, jeu, ou tout lien posté à la
// main, par exemple ?s=reddit), sinon utm_source, sinon le site précédent (nom de domaine,
// plus deux niveaux d'adresse pour un site qui n'est pas un moteur : reddit.com/r/boardgames), sinon
// « direct ». Page : /, /en, /avent/7, /?feuille. Appareil : m téléphone, t tablette,
// o ordinateur. Le site précédent est perdu par la redirection vers /en : l'en-tête le
// garde dans sessionStorage (`yams_ref`) avant de rediriger. Lu par la page de pilotage.
const ARRIVEE_KEY='yams_arrivee';
const MOTEURS=/(^|\.)(google|bing|duckduckgo|qwant|ecosia|yahoo|yandex|startpage|lilo|brave|baidu)\.|googlequicksearchbox/;
function nettoyer(v,n){return String(v).toLowerCase().replace(/[^a-z0-9._\/-]/g,'').slice(0,n)||'inconnu';}
function sourceArrivee(q){
  const s=q.get('s')||q.get('utm_source');
  if(s)return nettoyer(s,30);
  let ref=null;try{ref=sessionStorage.getItem('yams_ref');}catch(e){}
  if(ref===null)ref=document.referrer;
  if(!ref)return 'direct';
  try{
    const u=new URL(ref),h=(u.hostname||u.protocol.replace(':','')).replace(/^www\./,'');
    if(/(^|\.)monyams\.app$/.test(h)||h===location.hostname)return nettoyer('site'+(u.pathname.replace(/\.html$/,'')||'/'),40);
    const dossier=MOTEURS.test(h)?'':u.pathname.split('/').filter(Boolean).slice(0,2).join('/');
    return nettoyer(h+(dossier?'/'+dossier:''),50);
  }catch(e){return 'inconnu';}
}
function appareil(){
  const ua=navigator.userAgent;
  if(/iPad|Tablet/i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua))||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return 't';
  return /Mobi|iPhone|iPod|Android/i.test(ua)?'m':'o';
}
function noterArrivee(){
  try{
    const q=new URLSearchParams(location.search);
    if(window.__nouveauVisiteur&&!localStorage.getItem(ARRIVEE_KEY)
       &&!/bot|crawl|spider|slurp|lighthouse|preview|headless/i.test(navigator.userAgent)){
      const page=(location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/')||'/')+(q.has('feuille')?'?feuille':'');
      const a={s:sourceArrivee(q),p:nettoyer(page,30),a:appareil()};
      localStorage.setItem(ARRIVEE_KEY,JSON.stringify(a));
      suiviGrille(`arrivee:${a.s}:${a.p}:${a.a}`);
    }
    // La marque du lien partagé ne doit pas repartir dans un partage suivant
    if(q.has('s')){q.delete('s');history.replaceState(history.state,'',location.pathname+(q.toString()?'?'+q:'')+location.hash);}
  }catch(e){}
}
function noterJoueurArrive(pseudo){
  try{
    const a=JSON.parse(localStorage.getItem(ARRIVEE_KEY)||'null');
    if(!a||a.j||!pseudo||estNomDefaut(pseudo))return;
    a.j=1;localStorage.setItem(ARRIVEE_KEY,JSON.stringify(a));
    suiviGrille(`joueur:${a.s}:${a.p}:${a.a||'?'}`);
  }catch(e){}
}
noterArrivee();
// Les lignes Paire et Brelan sont actives dans la feuille en cours
function feuilleAvecBrelans(){return ROWS.includes('paire');}

async function submitToLeaderboard(pseudo,score,date,grid,opponents,duration_s){
  try{
    const r=await fetch(SB_URL+'/scores',{method:'POST',headers:{...SB_HDR,'Prefer':'return=minimal'},
      body:JSON.stringify({pseudo,score,date,grid,opponents,duration_s})});
    if(r.ok&&typeof gtag==='function')gtag('event','conversion',{send_to:'AW-18204197353/gqIcCIqhrbccEOmDuOhD',value:1.0,currency:'EUR'});
    return r.ok;
  }catch(e){return false;}
}
async function loadLeaderboard(){
  try{
    const r=await fetch(SB_URL+'/scores?select=pseudo,score,date,grid,opponents&order=score.desc&limit=20',{headers:SB_HDR});
    if(!r.ok)return[];
    return await r.json();
  }catch(e){return[];}
}
const FULL_COLS=['normal','desc','asc','seche','annonce'];
let COLS=[...FULL_COLS];
const CLBL={normal:tr('N','F'),desc:'↓',asc:'↑',seche:tr('S','O'),annonce:tr('A','C'),milieu:'↕',double:'×2',cadeau:'✦',triple:'×3'};
const CNLBL={normal:'normal',desc:'descendant',asc:'montant',seche:'sec',annonce:'annoncé',milieu:'du milieu',double:'double',cadeau:'cadeau',triple:'triple'};
const CNLBL_P={normal:'normaux',desc:'descendants',asc:'montants',seche:'secs',annonce:'annoncés',milieu:'du milieu',double:'doubles',cadeau:'cadeau',triple:'triples'};
const CNLBL_F={normal:'normale',desc:'descendante',asc:'montante',seche:'sèche',annonce:'annoncée',milieu:'du milieu',double:'double',cadeau:'cadeau',triple:'triple'};
const FIGS_FEM=['suite','psuite'];
function cadj(col,row,plural=false){if(FIGS_FEM.includes(row))return CNLBL_F[col];return plural?CNLBL_P[col]:CNLBL[col];}
// Nom d'une figure dans une phrase, avec son article : "une petite suite descendante".
function nomFig(row){
  if(EN)return{psuite:'Small straight',suite:ROWS.includes('psuite')?'Large straight':'Straight',
    brelan:'Three of a kind',carre:'Four of a kind'}[row]||RLBL[row];
  return{psuite:'Petite suite',suite:ROWS.includes('psuite')?'Grande suite':'Suite'}[row]||RLBL[row];
}
function figAvec(row,col){
  if(EN)return`a ${row==='yams'?'Yams':nomFig(row).toLowerCase()} in the ${CNAME[col]} column`;
  return`${FIGS_FEM.includes(row)?'une':'un'} ${nomFig(row).toLowerCase()} ${cadj(col,row)}`;
}
// Ordre d'affichage des colonnes. La Double ferme toujours la grille.
const ORDRE_COLS=['normal','desc','asc','milieu','seche','annonce','cadeau','double','triple'];
const FULL_ROWS=['1','2','3','4','5','6','bonus','plus','minus','diff','paire','brelan','full','suite','carre','yams'];
const BASE_ROWS=FULL_ROWS.filter(r=>r!=='paire'&&r!=='brelan');
// Petite et grande suite : la grande garde l'identifiant 'suite' (même calcul que
// l'ancienne Suite), ce qui laisse intacts badges, coach et grilles existantes.
const SUITES_ROWS=BASE_ROWS.flatMap(r=>r==='suite'?['psuite','suite']:[r]);
const RLBL=EN
 ?{'1':'Ones','2':'Twos','3':'Threes','4':'Fours','5':'Fives','6':'Sixes',
  'bonus':'Bonus','plus':'+','minus':'−','diff':'Diff',
  'paire':'Pair','brelan':'3 of a kind',
  'full':'Full house','psuite':'S. straight','suite':'Straight','carre':'4 of a kind','yams':'Yams'}
 :{'1':'As','2':'Deux','3':'Trois','4':'Quatre','5':'Cinq','6':'Six',
  'bonus':'Bonus','plus':'+','minus':'−','diff':'Diff',
  'paire':'Paire','brelan':'Brelan',
  'full':'Full','psuite':'P. suite','suite':'Suite','carre':'Carré','yams':'Yams'};
let ROWS,DESC,ASC,FIGS;
function setRows(rows){
  ROWS=rows;
  RLBL.suite=ROWS.includes('psuite')?tr('G. suite','L. straight'):tr('Suite','Straight');
  DESC=ROWS.filter(r=>r!=='bonus'&&r!=='diff');
  ASC=[...DESC].reverse();
  FIGS=ROWS.filter(r=>!'123456'.includes(r)&&r!=='bonus'&&r!=='plus'&&r!=='minus'&&r!=='diff');
}
setRows([...FULL_ROWS]);
const DP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const NM={'2':6,'3':9,'4':12,'5':15,'6':18};

// ══ PARCOURS (ancien) ═════════════════════════════════════
// Le mode Parcours a laissé place au Mont Yams (1.14.0, mont.js). Ses niveaux restent :
// ils fournissent les variantes du Défi (DAILY_VARIANTS), dont l'historique dépend de
// cette liste.
const PARCOURS_TIERS=[
  {name:'1 colonne',levels:[
    {id:'t1l1',name:'Premiers pas',cols:['normal'],desc:'1 colonne normale : place tes figures librement.',target:165,
      tip:"Une seule colonne, totalement libre : tu places chaque figure où tu veux, dans l'ordre que tu veux. Vise les combinaisons qui rapportent gros (suite, full, carré, yams) et essaie d'atteindre 60 pts sur les chiffres 1 à 6 pour gagner le bonus de +30."},
    {id:'t1l2',name:'Coup sec',cols:['seche'],desc:'1 colonne sèche : un seul lancer, tout ou rien.',target:105,
      tip:"Pas de stratégie de garde ici : un seul lancer décide de tout. Place toujours la figure la plus rentable obtenue par ce lancer plutôt que d'attendre une combinaison précise, tu n'auras pas de seconde chance."},
    {id:'t1l3',name:'Pari osé',cols:['annonce'],desc:'1 colonne annoncée : annonce ta cible et assume.',target:115,
      tip:"Après ton premier lancer, tu dois annoncer la case que tu vises pour ce tour. Sinon, tu ne pourras rien poser. Choisis une figure que tes dés actuels permettent déjà, ou une que tu as de bonnes chances d'obtenir avec 2 lancers restants."},
    {id:'t1l3b',name:'Paire & Brelan',cols:['normal'],desc:'1 colonne normale : découvre les figures Paire et Brelan.',target:175,
      tip:"Deux nouvelles figures font leur apparition : la Paire (la valeur la plus haute présente au moins deux fois, ×2 + 10) et le Brelan (la valeur la plus haute présente au moins trois fois, ×3 + 20). Elles comptent dans toutes les colonnes, y compris celle-ci. Repère-les dès ton premier lancer, elles sont souvent plus rentables qu'on ne le croit."},
    {id:'t1l4',name:'Défie la machine',cols:['normal'],desc:'Bats Culman en 1 colonne normale.',boss:true,
      tip:"Le combat final du tier 1 ! Mêmes règles qu'au niveau 1 : une colonne libre. Optimise chaque tour sans attendre la combinaison parfaite. Culman ne perd pas de temps, lui."},
  ]},
  {name:'2 colonnes',levels:[
    {id:'t2l1',name:'Descente',cols:['normal','desc'],desc:'2 colonnes : normale + descendante.',target:320,
      tip:"Nouvelle règle : la colonne Descendante (↓) est une colonne à contrainte. Tu dois remplir ses cases dans l'ordre, de haut en bas (1, 2, 3, 4, 5, 6, puis +, −, full, suite, carré, yams). Dès que tes dés correspondent à la case du moment, priorise-la : sinon tu devras parfois sacrifier une case (la remplir à 0) pour pouvoir avancer."},
    {id:'t2l2',name:'Montée',cols:['normal','asc'],desc:'2 colonnes : normale + montante.',target:320,
      tip:"La colonne Montante (↑) est l'inverse de la Descendante : tu commences par les figures les plus dures (yams, carré, suite, full, puis −, +) et tu termines par les chiffres. Même logique : priorise cette colonne quand tes dés collent à la case du moment, et accepte un sacrifice si besoin pour ne pas rester bloqué."},
    {id:'t2l3',name:'Funambule',cols:['desc','asc'],desc:'2 colonnes : descendante + montante.',target:280,
      tip:"Plus de colonne libre : tout doit aller dans la Descendante ou la Montante. À chaque tour, regarde laquelle des deux a le plus besoin de ce que tes dés proposent, et n'hésite pas à sacrifier une case en retard pour débloquer la suite de la colonne."},
    {id:'t2l3b',name:'Combo gagnant',cols:['desc','asc'],desc:'2 colonnes : descendante + montante, avec Paire et Brelan.',target:300,
      tip:"Paire et Brelan se combinent bien avec la Descendante et la Montante : si tes dés ne collent pas encore à la case du moment, une bonne paire ou un brelan peut patienter sur l'autre colonne sans te faire perdre de tour."},
    {id:'t2l4',name:'Défie la machine',cols:['normal','desc'],desc:'Bats Culman en 2 colonnes (normale + descendante).',boss:true,
      tip:"Boss Culman avec la colonne Descendante en plus. Avance régulièrement dans l'ordre (1 → Yams) sans attendre le coup parfait : un tour perdu peut suffire à laisser Culman prendre l'avantage."},
  ]},
  {name:'3 colonnes',levels:[
    {id:'t3l1',name:'Trois colonnes',cols:['normal','desc','asc'],desc:'3 colonnes : normale, descendante, montante.',target:460,
      tip:"Tu retrouves une colonne libre en plus des deux colonnes à contrainte. Utilise la colonne Normale comme variable d'ajustement : c'est elle qui peut absorber aussi bien tes meilleurs lancers que ceux qui ne collent ni à la Descendante ni à la Montante."},
    {id:'t3l2',name:'Sec et tendu',cols:['desc','asc','seche'],desc:'3 colonnes : descendante, montante, sèche.',target:370,
      tip:"La colonne Sèche revient (un seul lancer, tous les dés relancés à chaque fois). Garde-la pour un lancer où le hasard te donne directement une bonne figure, sans perturber ta progression dans la Descendante et la Montante."},
    {id:'t3l3',name:'Le grand pari',cols:['normal','asc','annonce'],desc:'3 colonnes : normale, montante, annoncée.',target:410,
      tip:"La colonne Annoncée revient, mais cette fois tu as d'autres colonnes pour te rattraper si l'annonce échoue. Annonce une figure ambitieuse quand tes deux premiers lancers sont déjà bons ailleurs : c'est l'occasion de gratter des points en plus, sans risque de tout perdre."},
    {id:'t3l3b',name:'Triple menace',cols:['normal','desc','asc'],desc:'3 colonnes : normale, descendante, montante, avec Paire et Brelan.',target:435,
      tip:"Trois colonnes à gérer, et désormais 16 figures possibles par colonne grâce à Paire et Brelan. Utilise-les comme valeurs de repli sur la colonne libre quand ni la Descendante ni la Montante n'ont besoin de tes dés."},
    {id:'t3l4',name:'Défie la machine',cols:['normal','desc','asc'],desc:'Bats Culman en 3 colonnes.',boss:true,
      tip:"Le boss du tier 3, avec trois colonnes à gérer. Garde un œil sur tes deux colonnes à contrainte : ne laisse pas Culman creuser l'écart pendant que tu cherches le coup parfait sur la colonne libre."},
  ]},
  {name:'4 colonnes',levels:[
    {id:'t4l1',name:'Quatre colonnes',cols:['normal','desc','asc','seche'],desc:'4 colonnes : normale, descendante, montante, sèche.',target:550,
      tip:"Quatre colonnes ouvertes : tu as presque toujours un coup à jouer. Ne gaspille jamais un lancer, il y a quasiment toujours une case (libre, Descendante, Montante ou Sèche) qui peut en profiter."},
    {id:'t4l2',name:"L'annonce finale",cols:['normal','desc','asc','annonce'],desc:'4 colonnes : normale, descendante, montante, annoncée.',target:560,
      tip:"L'Annoncée est de retour aux côtés des deux colonnes à contrainte. Une bonne annonce bien placée peut faire gagner gros : vise une figure que tu as de bonnes chances de réussir avec 2 lancers restants."},
    {id:'t4l3',name:'Sans filet',cols:['desc','asc','seche','annonce'],desc:'4 colonnes sans la normale : descendante, montante, sèche, annoncée.',target:500,
      tip:"Plus de colonne libre cette fois : chaque case compte double. Anticipe tes sacrifices sur la Descendante et la Montante, et utilise la Sèche et l'Annoncée pour rattraper les lancers qui ne collent à aucune des deux."},
    {id:'t4l3b',name:'Sans pitié',cols:['desc','asc','seche','annonce'],desc:'4 colonnes sans la normale, avec Paire et Brelan.',target:520,
      tip:"Sans colonne libre, chaque case compte double. Paire et Brelan deviennent de précieuses valeurs de secours pour ne jamais sacrifier une case importante de la Descendante, de la Montante, de la Sèche ou de l'Annoncée."},
    {id:'t4l4',name:'Défie la machine : Finale',cols:['normal','desc','asc','seche'],desc:'Le combat final avant le mode Expert (5 colonnes) !',boss:true,final:true,
      tip:"Toutes les règles apprises sont réunies : gère ta colonne libre, avance dans l'ordre sur la Descendante et la Montante, et profite de chaque coup sec. Bats Culman et tu seras prêt pour l'aventure à 5 colonnes !"},
  ]},
];
if(EN)PARCOURS_TIERS.forEach((t,i)=>{
  t.name=EN_TIERS[i]||t.name;
  t.levels.forEach(l=>{const e=EN_LEVELS[l.id];if(e){l.name=e[0];l.desc=e[1];l.tip=e[2];}});
});

// ══ MODE LOCAL & DÉFI DU JOUR ═════════════════════════════
const LOCAL_VARIANTS={
  1:{cols:['normal'],name:'Classique',short:'1 colonne',
     desc:"Le Yams classique : une seule colonne libre, dans l'ordre que tu veux."},
  3:{cols:['normal','desc','asc'],name:'Complexe',short:'3 colonnes',
     desc:"3 colonnes : Normale, Descendante et Montante. Les deux dernières imposent un ordre de remplissage."},
  5:{cols:[...FULL_COLS],name:'Expert',short:'5 colonnes',
     desc:"Les 5 colonnes : Normale, Descendante, Montante, Sèche et Annoncée. Le Yams complet."},
};
if(EN)Object.keys(EN_SOLO).forEach(n=>{const v=LOCAL_VARIANTS[n],e=EN_SOLO[n];v.name=e[0];v.short=e[1];v.desc=e[2];});
const LOCAL_COLS_KEY='yams_local_cols';
let localColsVariant=+(localStorage.getItem(LOCAL_COLS_KEY))||1;

const DAILY_VARIANTS=[
  ...PARCOURS_TIERS.flatMap(t=>t.levels.filter(l=>!l.boss).map(l=>({id:l.id,cols:l.cols,name:l.name,desc:l.desc}))),
  {id:null,cols:[...FULL_COLS],name:tr('Yams expert',EN_DAILY.expert[0]),desc:tr('Les 5 colonnes au complet : Normale, Descendante, Montante, Sèche et Annoncée.',EN_DAILY.expert[1])},
];
const PB_LEVEL_IDS=new Set(['t1l3b','t2l3b','t3l3b','t4l3b']);
// Variantes inédites du Défi (1.12.0) : colonnes Milieu et Double, petite et grande
// suite. Trois règles de composition : jamais plus de 5 colonnes, la Double toujours
// en dernier, et jamais les suites avec Paire et Brelan (trop de lignes).
const NOUVEAUTES={
  double:tr("Colonne Double : tout y compte deux fois si tu t'arrêtes en 1 ou 2 lancers.",
    'Double column: everything counts twice if you stop after 1 or 2 rolls.'),
  milieu:tr("Colonne Milieu : commence par la case\u00a0+ ou la case\u00a0−, puis remplis en t'éloignant du centre.",
    'Middle column: start with the\u00a0+ or the\u00a0− box, then fill outward from the center.'),
  suites:tr('Petite suite (4 dés qui se suivent, 30 pts) et grande suite (les 5 dés, somme + 30).',
    'Small straight (4 dice in a row, 30 pts) and large straight (all 5 dice, sum + 30).'),
};
const DAILY_NEW_VARIANTS=[
  {id:'n1',name:'Quitte ou double',cols:['normal','desc','asc','double'],desc:'4 colonnes : normale, descendante, montante et double.'},
  {id:'n2',name:'Plein centre',cols:['normal','milieu'],desc:'2 colonnes : normale et milieu.'},
  {id:'n3',name:'Petite et grande',cols:['normal','desc','asc'],rows:'suites',desc:'3 colonnes : normale, descendante et montante, avec petite et grande suite.'},
  {id:'n4',name:'Coup double',cols:['normal','seche','double'],desc:'3 colonnes : normale, sèche et double.'},
  {id:'n5',name:'Dans tous les sens',cols:['desc','asc','milieu'],desc:'3 colonnes : descendante, montante et milieu.'},
  {id:'n6',name:'Suites doublées',cols:['normal','double'],rows:'suites',desc:'2 colonnes : normale et double, avec petite et grande suite.'},
  {id:'n7',name:'Le juste milieu',cols:['normal','milieu','annonce'],rows:'suites',desc:'3 colonnes : normale, milieu et annoncée, avec petite et grande suite.'},
  {id:'n8',name:'Le grand jeu',cols:['desc','asc','milieu','annonce','double'],desc:'5 colonnes : descendante, montante, milieu, annoncée et double.'},
];
if(EN)DAILY_NEW_VARIANTS.forEach(v=>{const e=EN_DAILY[v.id];if(e){v.name=e[0];v.desc=e[1];}});
// À partir de cette date, le Défi suit une rotation fixe : une variante inédite puis
// deux anciennes, en boucle. Le premier jour tombe sur la Double. Modifier l'une des
// deux listes réécrit aussi les variantes affichées pour les jours passés dans
// l'historique : pour en ajouter, prévoir une nouvelle date de bascule.
const DAILY_ROTATION_START='2026-11-11';
const DAILY_ROTATION=(()=>{
  // Pas de 5 pour mélanger les tailles de grille, décalé d'un cran pour ne pas
  // rejouer dès le 12 novembre la variante du 10 ("Premiers pas").
  const n=DAILY_VARIANTS.length,anciens=DAILY_VARIANTS.map((_,i)=>DAILY_VARIANTS[((i+1)*5)%n]);
  const r=[];let o=0;
  DAILY_NEW_VARIANTS.forEach(v=>{r.push(v);for(let k=0;k<2&&o<n;k++)r.push(anciens[o++]);});
  return r.concat(anciens.slice(o));
})();
// Le badge "new" s'efface à cette date, l'explication reste.
const NOUVEAU_JUSQUAU='2027-01-11';
function nouveautes(v){
  if(v.avent)return[]; // les cases du calendrier ont leur propre règle, affichée en entier
  return[v.cols.includes('double')&&'double',v.cols.includes('milieu')&&'milieu',v.rows==='suites'&&'suites'].filter(Boolean);
}
function lignesVariante(v){
  if(v.rows==='brelans')return[...FULL_ROWS];
  if(v.rows==='suites')return[...SUITES_ROWS];
  return PB_LEVEL_IDS.has(v.id)?[...FULL_ROWS]:[...BASE_ROWS];
}
function getDailyVariant(){return getDailyVariantForDate(getDailyDateStr());}
// Colonnes d'une variante en symboles colorés, comme les en-têtes de la grille : N ↓ ↑ ↕ ×2…
function colsSymboles(cols){return`<span class="dsyms">${tr('Colonnes\u00a0:','Columns:')}\u00a0${cols.map(c=>`<span class="dsym dsym-${c}" title="${CNAME[c]}">${CLBL[c]}</span>`).join('')}</span>`;}
function lignesTexte(v){
  const r=v.rows||(PB_LEVEL_IDS.has(v.id)?'brelans':'');
  return r==='brelans'?tr(', avec paire et brelan',', with pair and three of a kind'):r==='suites'?tr(', avec petite et grande suite',', with small and large straights'):'';
}

// ══ ÉTAT ════════════════════════════════════════════════
let mode='solo';
let players=[],cur=0,over=false;
let rollN=0,dice=[0,0,0,0,0],kept=[false,false,false,false,false];
let hasRolled=false,secheOk=false,announced=null,suggestCell=null,botTarget=null,culmanFallbackCell=null;
let transTimer=null;
let pendingSubmit=null;
let undoState=null;
let lastEndWasDaily=false;
let lastCarreFx=null;
let _lbPrefix='sh-d';
let gameStartTime=0;
let gameEvents={boumbacar:false,yams_seche:false,seum_master:false};
let isDailyMode=false,seededRng=null,dailyTurnPool=[],dailyTurnIndex=0;
// Feuille de score : le joueur lance ses vrais dés et saisit les valeurs,
// l'application tient les totaux, le bonus et la différence.
let feuilleMode=false;
let coachOn=true;
let transNextIdx=0;

// ══ HELPERS ═════════════════════════════════════════════
function sum(d){return d.reduce((a,b)=>a+b,0);}
function mkCnt(d){const c={};d.forEach(v=>c[v]=(c[v]||0)+1);return c;}
function sc(row,d){
  // Dé étoile (calendrier de l'avent) : la valeur 7 est un joker qui prend la face la
  // plus utile à la case, la plus petite pour la case −.
  if(d.includes(7)){
    const v=[1,2,3,4,5,6].map(j=>sc(row,d.map(x=>x===7?j:x)));
    return row==='minus'?Math.min(...v):Math.max(...v);
  }
  const s=sum(d),c=mkCnt(d),vv=Object.values(c).sort((a,b)=>b-a);
  if('123456'.includes(row)){const n=+row;return d.filter(v=>v===n).reduce((a,v)=>a+v,0);}
  if(row==='plus'||row==='minus')return s;
  if(row==='paire'){const pv=Object.keys(c).filter(k=>c[k]>=2).map(Number);return pv.length?Math.max(...pv)*2+10:0;}
  if(row==='brelan'){const bv=Object.keys(c).filter(k=>c[k]>=3).map(Number);return bv.length?Math.max(...bv)*3+20:0;}
  if(row==='full'){if((vv[0]>=3&&vv.length>=2&&vv[1]>=2)||vv[0]===5)return s+20;return 0;}
  if(row==='suite'){const u=[...new Set(d)].sort((a,b)=>a-b);return u.length===5&&u[4]-u[0]===4?s+30:0;}
  if(row==='psuite'){const u=new Set(d);return[[1,2,3,4],[2,3,4,5],[3,4,5,6]].some(q=>q.every(v=>u.has(v)))?30:0;}
  if(row==='carre'){if(vv[0]<4)return 0;const qv=+Object.keys(c).find(k=>c[k]>=4);return qv*4+40;}
  if(row==='yams')return vv[0]===5?s+50:0;
  return 0;
}
function canPlace(col,row,scores,ann,rn,sok){
  return placementStrict(col,row,scores,ann,rn,sok)||barrageForce(col,row,scores,ann,rn,sok);
}
// Au 3e lancer, s'il ne reste que des cases Sèche (sans lancer sec) ou Annoncées (sans
// annonce), plus rien n'était jouable et le tour restait bloqué, y compris après
// rechargement, ce qui rendait le Défi injouable. On autorise alors à barrer l'une d'elles.
// Nombre de lancers par tour : 3, sauf défi de l'avent qui en décide autrement.
function maxLancers(){return aventActif()?aventLancers():3;}
function barrageForce(col,row,scores,ann,rn,sok){
  if(rn<maxLancers()||ann!==null||(col!=='seche'&&col!=='annonce'))return false;
  if(!scores[col]||scores[col][row]!==null||row==='bonus'||row==='diff')return false;
  if(placementStrict(col,row,scores,ann,rn,sok))return false;
  return!COLS.some(c=>scores[c]&&ROWS.some(r=>placementStrict(c,r,scores,ann,rn,sok)));
}
function placementStrict(col,row,scores,ann,rn,sok){
  if(!scores[col])return false;
  if(scores[col][row]!==null||row==='bonus'||row==='diff')return false;
  if(ann!==null&&col!=='annonce')return false;
  if(col==='desc'){const i=DESC.indexOf(row);if(i<0)return false;return DESC.slice(0,i).every(r=>scores[col][r]!==null);}
  if(col==='asc'){const i=ASC.indexOf(row);if(i<0)return false;return ASC.slice(0,i).every(r=>scores[col][r]!==null);}
  if(col==='milieu')return milieuOk(row,scores[col]);
  if(col==='seche')return sok;
  if(col==='annonce'){if(ann!==null)return ann===row;return rn===1;}
  return true;
}
// Milieu : on ouvre par la case + ou la case −, puis chaque case posée doit toucher
// le bloc déjà rempli, au-dessus ou en dessous. Le bloc reste donc d'un seul tenant.
function milieuOk(row,colSc){
  const i=DESC.indexOf(row);if(i<0)return false;
  const pris=DESC.map((r,k)=>colSc[r]!==null?k:-1).filter(k=>k>=0);
  if(!pris.length)return row==='plus'||row==='minus';
  return i===Math.min(...pris)-1||i===Math.max(...pris)+1;
}
// Points réellement marqués : la colonne Double compte deux fois si l'on pose en 1
// ou 2 lancers, simple au 3e.
function doubleActif(col,rn){return col==='double'&&rn<3;}
// Colonne Triple (calendrier de l'avent) : points triplés si l'on pose dès le 1er lancer
function tripleActif(col,rn){return col==='triple'&&rn===1;}
function valeur(col,row,d,rn){
  const v=sc(row,d)*(doubleActif(col,rn)?2:1)*(tripleActif(col,rn)?3:1);
  // Calendrier de l'avent : multiplicateur du feu d'artifice, case cadeau
  return aventActif()?Math.round(v*aventMult(col,row,v)):v;
}
function colTot(col,sc2){return ROWS.reduce((a,r)=>{if(r==='plus'||r==='minus')return a;const v=sc2[col][r];return a+(typeof v==='number'?v:0);},0);}
function grandTot(sc2){return COLS.reduce((a,c)=>a+colTot(c,sc2),0);}
function numTot(col,sc2){return '123456'.split('').reduce((a,r)=>{const v=sc2[col][r];return a+(typeof v==='number'?v:0);},0);}
// La Double compte tout deux fois, son bonus aussi : seuil à 120, prime de +60.
function seuilBonus(col){return col==='double'?120:col==='triple'?180:60;}
function primeBonus(col){return col==='double'?60:col==='triple'?90:30;}
function updBonus(col,sc2){
  if('123456'.split('').every(r=>sc2[col][r]!==null)){
    const s='123456'.split('').reduce((a,r)=>a+(typeof sc2[col][r]==='number'?sc2[col][r]:0),0);
    const was=sc2[col]['bonus'];
    sc2[col]['bonus']=s>=seuilBonus(col)?primeBonus(col):0;
    if(!(was>0)&&sc2[col]['bonus']>0)setTimeout(()=>triggerBonus(col),200);
  }
}
function updDiff(col,sc2){
  const p=sc2[col]['plus'],m=sc2[col]['minus'];
  const pv=typeof p==='number'?p:(p==='X'?0:null);
  const mv=typeof m==='number'?m:(m==='X'?0:null);
  if(pv!==null&&mv!==null)sc2[col]['diff']=pv-mv;
}
function updAll(col,sc2){updBonus(col,sc2);updDiff(col,sc2);}
function autoAnn(sc2){
  const f=[];COLS.forEach(c=>ROWS.forEach(r=>{if(r!=='bonus'&&r!=='diff'&&sc2[c][r]===null)f.push({c,r});}));
  if(f.length===1&&f[0].c==='annonce')return f[0].r;return null;
}
function updProj(){
  const sc2=players[cur].sc;
  const pl=ROWS.filter(r=>r!=='bonus'&&r!=='diff'),tot=pl.length*COLS.length;
  let fi=0,cv=0;
  COLS.forEach(c=>{
    pl.forEach(r=>{const v=sc2[c][r];if(v!==null){fi++;if(typeof v==='number')cv+=v;}});
    const b=sc2[c]['bonus'];if(typeof b==='number')cv+=b;
    const d=sc2[c]['diff'];if(typeof d==='number')cv+=d;
  });
  const proj=fi?'~'+Math.round(cv/fi*tot):'·';
  const dp=document.getElementById('desk-proj-val');if(dp)dp.textContent=proj;
}
function bonusReach(col,sc2){
  let p=numTot(col,sc2);
  const k=seuilBonus(col)/60;
  '23456'.split('').forEach(r=>{if(sc2[col][r]===null)p+=NM[r]*k;});
  if(sc2[col]['1']===null)p+=4*k;return p>=seuilBonus(col);
}
function bonusProj(col,sc2,row,s){
  const k=seuilBonus(col)/60;
  let p=numTot(col,sc2)+((row in NM||row==='1')?s:0);
  '23456'.split('').forEach(r=>{if(sc2[col][r]===null&&r!==row)p+=NM[r]*k;});
  if(sc2[col]['1']===null&&row!=='1')p+=4*k;return p;
}

// ══ AUDIO ════════════════════════════════════════════════
let AC=null;
function aEn(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}
function aDiceSoftImpact(vol){
  const sr=AC.sampleRate,dur=0.06+Math.random()*0.04;
  const buf=AC.createBuffer(1,Math.ceil(sr*dur),sr);
  const data=buf.getChannelData(0);
  for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*(Math.exp(-j/(sr*.028))*.6+Math.exp(-j/(sr*.08))*.4);
  const src=AC.createBufferSource(),g=AC.createGain();
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=400+Math.random()*80;
  src.buffer=buf;src.connect(lp);lp.connect(g);g.connect(AC.destination);
  g.gain.setValueAtTime(vol,AC.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);
  src.start();
}
async function aDice(n){
  aEn();
  if(AC.state!=='running')await AC.resume();
  const durations=[0.12,0.22,0.35,0.48,0.60].sort(()=>Math.random()-.5);
  for(let i=0;i<Math.min(n,5);i++){
    const dieStart=i*60+Math.random()*30;
    const totalDur=durations[i];
    const N=Math.max(1,Math.round(totalDur/0.10));
    for(let b=0;b<N;b++){
      const ratio=b/Math.max(N-1,1);
      const offset=totalDur*1000*ratio*ratio;
      const vol=1.0*Math.pow(0.82,b);
      setTimeout(()=>aDiceSoftImpact(vol),dieStart+offset);
    }
  }
}
function aFig(type){
  aEn();
  const pl=(f,d,v,w='sine',t=0)=>setTimeout(()=>{
    const o=AC.createOscillator(),g=AC.createGain();
    o.type=w;o.frequency.setValueAtTime(f,AC.currentTime);
    g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
    o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d);
  },t);
  const cr=(f,v,t=0)=>setTimeout(()=>{
    const buf=AC.createBuffer(1,Math.ceil(AC.sampleRate*.045),AC.sampleRate);
    const data=buf.getChannelData(0);
    for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*Math.pow(1-j/data.length,1.8);
    const src=AC.createBufferSource(),g=AC.createGain(),f2=AC.createBiquadFilter();
    f2.type='bandpass';f2.frequency.value=f;f2.Q.value=.9;
    src.buffer=buf;src.connect(f2);f2.connect(g);g.connect(AC.destination);
    g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.06);
    src.start();
  },t);
  if(type==='bonus'){pl(523,.2,.12,'sine',0);pl(659,.2,.12,'sine',110);pl(784,.28,.14,'sine',220);cr(600,.2,220);}
  else if(type==='full'){pl(440,.18,.12,'sine',0);cr(800,.28,80);pl(660,.22,.14,'sine',120);}
  else if(type==='suite'){[330,440,550,660].forEach((f,i)=>{pl(f,.15,.1,'sine',i*80);cr(f*1.2,.2,i*80);});}
  else if(type==='carre'){pl(330,.35,.18,'sine',0);pl(415,.35,.14,'sine',0);pl(495,.35,.12,'sine',0);cr(700,.35,0);pl(660,.25,.12,'sine',180);cr(900,.25,200);}
  else if(type==='yams'){[0,60,120,180,240].forEach((t,i)=>{const fr=[440,554,659,880,1108];pl(fr[i],.5,.18,'sine',t);cr(fr[i]*1.5,.4,t);});pl(880,.6,.25,'sine',350);cr(1200,.5,370);}
  else if(type==='seche'){cr(1000,.4,0);pl(660,.3,.14,'sine',0);cr(1200,.3,100);pl(880,.25,.12,'sine',110);}
}
function aPlace(){
  aEn();
  const o=AC.createOscillator(),g=AC.createGain();
  o.connect(g);g.connect(AC.destination);
  o.frequency.setValueAtTime(500,AC.currentTime);o.frequency.exponentialRampToValueAtTime(750,AC.currentTime+.06);
  g.gain.setValueAtTime(.1,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.09);
  o.start();o.stop(AC.currentTime+.09);
}
function aAnnounce(){
  aEn();
  [[660,0,.12],[880,80,.12],[1175,160,.18]].forEach(([f,delay,dur])=>{
    setTimeout(()=>{
      const o=AC.createOscillator(),g=AC.createGain();
      o.type='triangle';o.frequency.setValueAtTime(f,AC.currentTime);
      g.gain.setValueAtTime(.13,AC.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);
      o.connect(g);g.connect(AC.destination);
      o.start();o.stop(AC.currentTime+dur);
    },delay);
  });
}

// ══ SETUP UI ════════════════════════════════════════════
function setMode(m){
  mode=m;
  ['solo','daily','parcours'].forEach(x=>{
    document.getElementById('mt-'+x).classList.toggle('on',x===m);
    document.getElementById('cfg-'+x).style.display=x===m?'flex':'none';
  });
  if(m==='daily'){
    const saved=localStorage.getItem(PLAYER_NAME_KEY)||localStorage.getItem(DAILY_PSEUDO_KEY)||'';
    document.getElementById('dname-daily').value=saved;
    updateDailyDesc();
    loadDailyStreak(saved);
  }
  if(m==='parcours'){
    document.getElementById('pname-parcours').value=localStorage.getItem(PLAYER_NAME_KEY)||'';
    majAccueilMont();
  }
}
function onGo(){
  // nouveau joueur : on lui demande son prénom avant la première partie
  if(!prenomConnu()){ouvrirPrenom(onGo);return;}
  if(mode==='daily')launchDaily();
  else if(mode==='parcours'){
    const name=document.getElementById('pname-parcours').value.trim()||NOM_DEFAUT;
    localStorage.setItem(PLAYER_NAME_KEY,name);
    ouvrirMont();
  }
  else launch();
}
function setColsVariant(n){
  localColsVariant=n;
  localStorage.setItem(LOCAL_COLS_KEY,n);
  [1,3,5].forEach(i=>document.getElementById('cv'+i)?.classList.toggle('on',i===n));
  const lbl=document.querySelector('.nb-lbl');if(lbl)lbl.textContent=n===1?tr('colonne','column'):tr('colonnes','columns');
  const v=LOCAL_VARIANTS[n];
  const desc=document.getElementById('solo-desc');
  if(desc)desc.innerHTML=`<div class="daily-tagline">${v.name}</div><div class="daily-sub">${v.desc}</div>`;
}

// ══ LAUNCH ══════════════════════════════════════════════
function mkSc(){return Object.fromEntries(COLS.map(c=>[c,Object.fromEntries(ROWS.map(r=>[r,null]))]));}
// ══ FEUILLE DE SCORE ═════════════════════════════════════
// Valeurs possibles ligne par ligne : la plupart des cases n'acceptent qu'une
// poignée de résultats, les proposer évite de taper au clavier.
function valeursPossibles(row){
  if('123456'.includes(row)){const n=+row;return [1,2,3,4,5].map(k=>k*n);}
  if(row==='suite')return [45,50];
  if(row==='carre')return [44,48,52,56,60,64];
  if(row==='yams')return [55,60,65,70,75,80];
  if(row==='paire')return [12,14,16,18,20,22];
  if(row==='brelan')return [23,26,29,32,35,38];
  return null;
}
let _saisieCol=null,_saisieRow=null;
function saisirCase(col,row){
  _saisieCol=col;_saisieRow=row;
  document.getElementById('mf-titre').textContent=RLBL[row];
  document.getElementById('mf-sous').textContent=tr('Colonne '+CNAME[col],CNAME[col]+' column');
  const vals=valeursPossibles(row);
  const zone=document.getElementById('mf-vals');
  zone.innerHTML=vals
    ? vals.map(v=>`<button type="button" class="mf-val" onclick="validerSaisie(${v})">${v}</button>`).join('')
    : '';
  const champ=document.getElementById('mf-libre');
  champ.value='';
  champ.parentElement.style.display=vals?'none':'';
  document.getElementById('mf').classList.add('on');
  if(!vals)setTimeout(()=>champ.focus(),60);
}
function fermerSaisie(){document.getElementById('mf').classList.remove('on');}
function saisirLibre(){
  const v=parseInt(document.getElementById('mf-libre').value,10);
  if(isNaN(v)||v<0||v>200)return;
  validerSaisie(v);
}
function saisirBarrer(){validerSaisie(0);}
function validerSaisie(v){
  if(_saisieCol===null)return;
  const p=players[0];
  p.sc[_saisieCol][_saisieRow]=v;
  updAll(_saisieCol,p.sc);
  fermerSaisie();
  renderTable();
  effetFeuille(_saisieRow,v);
  if(!_feuilleSaisieVue){_feuilleSaisieVue=true;suiviGrille('feuille_saisie',{cols:COLS.length,brelans:feuilleAvecBrelans()});}
  sauverFeuille();
  _saisieCol=null;_saisieRow=null;
}
// Les animations du mode jeu rendent la grille plus vivante : on les déclenche
// sur la valeur saisie, puisqu'il n'y a pas de dés pour les détecter.
function effetFeuille(row,v){
  if(!v||v<=0)return;
  const t={full:'full',suite:'suite',carre:'carre',yams:'yams'}[row];
  if(!t)return;
  aPlace&&aPlace();
  spawnFx(t,window.innerWidth/2,window.innerHeight*0.42);
}
const FEUILLE_KEY='yams_feuille';
function sauverFeuille(){
  try{localStorage.setItem(FEUILLE_KEY,JSON.stringify({cols:COLS,rows:ROWS,sc:players[0].sc}));}catch(e){}
}
function chargerFeuille(){
  try{
    const f=JSON.parse(localStorage.getItem(FEUILLE_KEY));
    if(!f||!f.cols||!f.sc)return false;
    COLS=[...f.cols];setRows([...(f.rows&&f.rows.length?f.rows:BASE_ROWS)]);
    players=[{name:'',sc:f.sc,isBot:false,bot:null,lastMove:null}];
    return true;
  }catch(e){return false;}
}
function effacerFeuille(){
  // "Nouvelle grille" repasse par la configuration : c'est le seul endroit
  // d'où l'on peut changer de variante une fois la feuille ouverte.
  try{localStorage.removeItem(FEUILLE_KEY);}catch(e){}
  quitterFeuille();
  montrerConfigFeuille();
}

// ── Configuration de la feuille de score ─────────────────────
const FEUILLE_CFG_KEY='yams_feuille_cfg';
let feuilleCols=1, feuilleBrelans=false;
function chargerCfgFeuille(){
  try{
    const c=JSON.parse(localStorage.getItem(FEUILLE_CFG_KEY));
    if(c){
      if([1,3,5].includes(+c.cols))feuilleCols=+c.cols;
      feuilleBrelans=!!c.brelans;
    }
  }catch(e){}
}
function sauverCfgFeuille(){
  try{localStorage.setItem(FEUILLE_CFG_KEY,JSON.stringify({cols:feuilleCols,brelans:feuilleBrelans}));}catch(e){}
}
function majCfgFeuille(){
  [1,3,5].forEach(i=>document.getElementById('fcv'+i)?.classList.toggle('on',i===feuilleCols));
  const cb=document.getElementById('fbrelan');if(cb)cb.checked=feuilleBrelans;
  const d=document.getElementById('gs-cfg-d');
  if(d){
    const v=LOCAL_VARIANTS[feuilleCols];
    d.textContent=v?v.desc:'';
  }
}
function setFeuilleCols(n){feuilleCols=n;sauverCfgFeuille();majCfgFeuille();}
function setFeuilleBrelans(v){feuilleBrelans=!!v;sauverCfgFeuille();}

function montrerConfigFeuille(){
  chargerCfgFeuille();majCfgFeuille();
  document.getElementById('mgs').classList.add('on');
}
function ouvrirFeuille(){
  suiviGrille('feuille_choix');
  // Une feuille déjà commencée se reprend telle quelle, sans reposer la question
  if(aUneFeuille()){
    document.getElementById('mgs').classList.remove('on');
    lancerFeuille(true);
    suiviGrille('feuille_reprise',{cols:COLS.length,brelans:feuilleAvecBrelans()});
    return;
  }
  montrerConfigFeuille();
}
function aUneFeuille(){
  try{
    const f=JSON.parse(localStorage.getItem(FEUILLE_KEY));
    if(!f||!f.sc)return false;
    return Object.values(f.sc).some(col=>Object.values(col).some(v=>v!==null&&v!==undefined));
  }catch(e){return false;}
}
function demarrerFeuille(){
  document.getElementById('mgs').classList.remove('on');
  try{localStorage.removeItem(FEUILLE_KEY);}catch(e){}
  lancerFeuille(false);
  suiviGrille('feuille_start',{cols:feuilleCols,brelans:feuilleBrelans});
}

// Fin volontaire par le bouton Terminer. quitterFeuille() sert aussi au passage
// par "Nouvelle grille", qui ne doit pas compter comme une sortie du tunnel.
function terminerFeuille(){
  suiviGrille('feuille_fin',{cols:COLS.length,brelans:feuilleAvecBrelans()});
  quitterFeuille();
}

// ── Grille à imprimer ───────────────────────────────────────
// Même mémoire de variante que la feuille en ligne : on joue rarement autrement
// sur papier qu'à l'écran. Les PDF et leurs miniatures sont fabriqués par
// modeles-de-grilles/generer-pdf.py, sous des noms à ne pas changer (SEO).
function fichierGrille(){
  return '/grilles/grille-yams-'+(feuilleCols===1?'1-colonne':feuilleCols+'-colonnes')
    +(feuilleBrelans?'-paire-brelan':'')+'-a-imprimer';
}
function majImpression(){
  [1,3,5].forEach(i=>document.getElementById('gcv'+i)?.classList.toggle('on',i===feuilleCols));
  const cb=document.getElementById('gbrelan');if(cb)cb.checked=feuilleBrelans;
  const f=fichierGrille();
  const img=document.getElementById('gi-img');
  if(img){img.src=f+'.png';img.alt='Aperçu de la grille de yams '+feuilleCols+' colonne'+(feuilleCols>1?'s':'')+' à imprimer';}
  const d=document.getElementById('gi-d');
  if(d)d.textContent={1:'Douze',3:'Huit',5:'Six'}[feuilleCols]+' grilles par page A4';
  const go=document.getElementById('gi-go');if(go)go.href=f+'.pdf';
}
function setImpressionCols(n){feuilleCols=n;sauverCfgFeuille();majImpression();}
function setImpressionBrelans(v){feuilleBrelans=!!v;sauverCfgFeuille();majImpression();}
function ouvrirImpression(){
  suiviGrille('grille_lien');
  chargerCfgFeuille();majImpression();
  document.getElementById('mgi').classList.add('on');
}
let _feuilleSaisieVue=false;
function lancerFeuille(reprendre){
  isDailyMode=false;feuilleMode=true;over=false;cur=0;
  _feuilleSaisieVue=false;
  undoState=null;
  if(!(reprendre&&chargerFeuille())){
    chargerCfgFeuille();
    COLS=[...LOCAL_VARIANTS[feuilleCols].cols];
    setRows(feuilleBrelans?[...FULL_ROWS]:[...BASE_ROWS]);
    players=[{name:'',sc:mkSc(),isBot:false,bot:null,lastMove:null}];
  }
  localStorage.removeItem(SAVE_KEY);
  document.body.classList.add('feuille');
  buildTabs();show('sg');renderTable();updUndoBtn();
}
function quitterFeuille(){
  feuilleMode=false;
  document.body.classList.remove('feuille');
  show('ss');
}

function launch(){
  feuilleMode=false;document.body.classList.remove('feuille');
  isDailyMode=false;seededRng=null;dailyTurnPool=[];dailyTurnIndex=0;
  COLS=[...LOCAL_VARIANTS[localColsVariant].cols];
  setRows([...BASE_ROWS]);
  gameStartTime=Date.now();
  const name=document.getElementById('mn0')?.value.trim()||localStorage.getItem(PLAYER_NAME_KEY)||NOM_DEFAUT;
  localStorage.setItem(PLAYER_NAME_KEY,name);
  trackEvent('game_start',mode,1,name,null,null,COLS.length);
  clearSave();players=[{name,sc:mkSc(),isBot:false,lastMove:null}];over=false;cur=0;
  gameEvents={boumbacar:false,yams_seche:false,seum_master:false};
  buildTabs();show('sg');startTurn();
}

// ══ SCREEN ══════════════════════════════════════════════
let _ecranActuel='ss';
let _ignorerHistorique=false;
function show(id){
  if(id==='ss'&&typeof majPrenom==='function')majPrenom();
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
  document.body.dataset.ecran=id; // thème de Noël : neige atténuée pendant la partie
  if(id===_ecranActuel)return;
  _ecranActuel=id;
  // Bouton retour Android : sans état d'historique, le retour système quittait
  // l'application en pleine partie au lieu de revenir à l'écran précédent.
  if(!_ignorerHistorique){try{history.pushState({ecran:id},'');}catch(e){}}
}

// ══ MODALES ══════════════════════════════════════════════
// Rôle de dialogue, fermeture par Échap, focus capturé puis restitué.
let _focusAvantModale=null;
function modaleOuverte(){return document.querySelector('.mov.on');}
function focusablesDe(el){
  return [...el.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')]
    .filter(e=>!e.disabled&&e.offsetParent!==null);
}
function fermerModale(m){
  m.classList.remove('on');
  if(m.id==='smr'&&typeof lacherTip==='function')lacherTip();
  if(_focusAvantModale&&document.contains(_focusAvantModale)){try{_focusAvantModale.focus();}catch(e){}}
  _focusAvantModale=null;
}
document.addEventListener('keydown',e=>{
  const m=modaleOuverte();if(!m)return;
  if(e.key==='Escape'){e.preventDefault();fermerModale(m);return;}
  if(e.key!=='Tab')return;
  const f=focusablesDe(m);if(!f.length)return;
  const premier=f[0],dernier=f[f.length-1];
  if(e.shiftKey&&document.activeElement===premier){e.preventDefault();dernier.focus();}
  else if(!e.shiftKey&&document.activeElement===dernier){e.preventDefault();premier.focus();}
});
// Les modales s'ouvrent depuis une dizaine d'endroits : on observe la classe
// plutôt que de modifier chaque appelant.
new MutationObserver(muts=>{
  muts.forEach(mu=>{
    const el=mu.target;
    if(!el.classList||!el.classList.contains('mov'))return;
    const ouverte=el.classList.contains('on');
    const etait=el._etaitOuverte===true;
    if(ouverte===etait)return;
    el._etaitOuverte=ouverte;
    if(ouverte){
      _focusAvantModale=document.activeElement;
      const f=focusablesDe(el);
      if(f.length)setTimeout(()=>f[0].focus(),30);
    }
  });
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});

window.addEventListener('popstate',e=>{
  // Une modale ouverte se ferme d'abord, sans quitter l'écran
  const m=modaleOuverte();
  if(m){fermerModale(m);try{history.pushState({ecran:_ecranActuel},'');}catch(err){}return;}
  const cible=(e.state&&e.state.ecran)||'ss';
  _ignorerHistorique=true;show(cible);_ignorerHistorique=false;
});

// ══ TABS ════════════════════════════════════════════════
function buildTabs(){
  const wrap=document.getElementById('htabs');
  wrap.innerHTML=players.map((p,i)=>{
    const isBot=p.isBot;
    return`<div class="htab${isBot?' bot-tab':''}" data-i="${i}">${p.name}</div>`;
  }).join('');
  updTabs();
}
function updTabs(){
  document.querySelectorAll('.htab').forEach((t,i)=>t.classList.toggle('on',i===cur));
}

// ══ TURN ════════════════════════════════════════════════
function startTurn(){
  rollN=0;dice=[0,0,0,0,0];kept=[false,false,false,false,false];
  hasRolled=false;secheOk=false;announced=null;suggestCell=null;lastCarreFx=null;
  if(isDailyMode){
    dailyTurnPool=[];
    for(let i=0;i<15;i++)dailyTurnPool.push(seededRng());
    dailyTurnIndex++;
    // Calendrier de l'avent : case emballée du tour (colonne Cadeau)
    aventTourDebut();
  }else if(mode==='mont'){
    // Mont Yams : 15 dés tirés d'avance en duel (le boss les rejoue après le joueur),
    // dés préparés au tout premier niveau, dés ordinaires ailleurs (réserve vide)
    dailyTurnPool=montReserve()||[];
  }
  const dn=document.getElementById('dname');if(dn)dn.textContent=players[cur].name;
  const br=document.getElementById('broll');br.disabled=false;br.innerHTML=rollBtnLabel();
  updBadge();updTabs();renderDice(false);renderTable();
  if(players[cur].isBot){setCoach(players[cur].name+tr(' réfléchit…',' is thinking…'));setTimeout(botTurn,800);}
  else setCoach(msgATonTour());
  saveGame();
}
function updBadge(){const el=document.getElementById('dbadge');if(!el)return;el.textContent=rollN+'/'+maxLancers();el.className='dbadge'+(rollN>=maxLancers()?' dn':'');}
// Lancer bonus (calendrier de l'avent) : au 3e lancer, le bouton propose le 4e lancer tant qu'il est disponible
const bonusPossible=()=>typeof aventBonusPossible==='function'&&aventBonusPossible();
function rollBtnLabel(){
  // lancer bonus : bouton doré brillant, bien distinct du bouton vert habituel
  const bonus=rollN>=maxLancers()&&bonusPossible();document.getElementById('broll')?.classList.toggle('bonus',bonus);
  if(bonus)return'<span>✦</span><span>Bonus</span>';return rollN>=maxLancers()?'<span>✓</span><span>Place</span>':'<span>🎲</span><span>'+tr('Lancer','Roll')+'</span>';}
function msgATonTour(){return tr('À toi '+players[cur].name+' !','Your turn, '+players[cur].name+'!');}

// ══ ROLL ════════════════════════════════════════════════
function doRoll(){
  if(rollN>=maxLancers()&&bonusPossible())aventUtiliserBonus();
  if(rollN>=maxLancers()||over||players[cur].isBot)return;
  aEn();
  const n=kept.filter(k=>!k).length;
  rollN++;secheOk=(n===5);
  if(undoState?.type==='placement'||(undoState?.type==='annonce'&&rollN>=2)){undoState=null;updUndoBtn();}
  if(isDailyMode||(mode==='mont'&&dailyTurnPool.length===15)){
    for(let i=0;i<5;i++){const r=rollN>3&&typeof aventDeBonus==='function'?aventDeBonus(i):dailyTurnPool[(rollN-1)*5+i];const v=Math.floor(r*6)+1;if(!kept[i])dice[i]=v;}
  }else{
    for(let i=0;i<5;i++)if(!kept[i])dice[i]=Math.floor(Math.random()*6)+1;
  }
  if(aventActif())aventApresLancer();
  hasRolled=true;
  aDice(n);renderDice(true);updBadge();
  if(rollN>=maxLancers()){const br=document.getElementById('broll');br.disabled=!bonusPossible();br.innerHTML=rollBtnLabel();}
  const sv=hasRolled;hasRolled=false;renderTable();hasRolled=sv;
  setTimeout(()=>{
    if(rollN===1&&!announced){
      const auto=autoAnn(players[cur].sc);
      if(auto)announced=auto;
    }
    if(rollN===1&&!announced&&COLS.length===1&&COLS[0]==='annonce'){
      document.getElementById('broll').disabled=true;
      setCoach(tr('📢 Annonce une ligne avant de relancer, sinon tu ne pourras rien poser !','📢 Call a row before rolling again, or you will not be able to place anything!'));
    }else if(coachOn)setCoach(coachMsg());
    renderTable();
    detectFx();
    saveGame();
    maybeOnboard();
  },360);
}

// ══ DICE RENDER ═════════════════════════════════════════
function renderDice(rolling){
  const row=document.getElementById('drow');if(!row)return;
  const ex=row.querySelectorAll('.die');
  for(let i=0;i<5;i++){
    // Lancer bonus encore possible au 3e lancer : on peut choisir les dés à garder pour le 4e
    const locked=(rollN>=maxLancers()&&!bonusPossible())||!hasRolled||players[cur].isBot&&rollN>0;
    let el=ex[i];
    if(!el){el=document.createElement('button');el.type='button';
      for(let j=0;j<9;j++){const d=document.createElement('div');d.className='dot off';el.appendChild(d);}row.appendChild(el);}
    const rolling_i=rolling&&!kept[i];
    let cls='die'+(kept[i]?' kept':'')+(locked?' lk':'')+(rolling_i?' roll':'');
    if(aventActif())cls+=aventDeClasse(i);
    if(rolling_i){el.className=cls.replace(' roll','');void el.offsetWidth;}
    el.className=cls;el._i=i;
    el.onclick=(!locked)?dieTap:null;
    el.disabled=locked;
    el.setAttribute('aria-pressed',kept[i]?'true':'false');
    el.setAttribute('aria-label',tr(`Dé ${i+1}, valeur ${dice[i]===7?'étoile':dice[i]||'non lancé'}${kept[i]?', gardé':''}`,
      `Die ${i+1}, value ${dice[i]===7?'star':dice[i]||'not rolled'}${kept[i]?', kept':''}`));
    const face=DP[dice[i]]||[];
    el.querySelectorAll('.dot').forEach((d,j)=>d.className='dot'+(face.includes(j)?'':' off'));
  }
}
function dieTap(e){
  const i=e.currentTarget._i;
  if(!hasRolled||(rollN>=maxLancers()&&!bonusPossible())||players[cur].isBot)return;
  kept[i]=!kept[i];
  renderDice(false);
  saveGame(); // les dés gardés survivent au rechargement
}

// ══ ANNONCE ═════════════════════════════════════════════
function doAnn(row){
  if(!hasRolled||rollN!==1||announced)return;
  undoState={type:'annonce'};
  announced=row;renderTable();
  aAnnounce();updUndoBtn();
  if(rollN<maxLancers()){const br=document.getElementById('broll');br.disabled=false;}
  setCoach(tr('Annoncé ','Called ')+nomFig(row)+' 🎯');
}


// ══ TABLE ═══════════════════════════════════════════════
const DICE_GLYPHS=['⚀','⚁','⚂','⚃','⚄','⚅'];
function renderTable(){
  const sc2=players[cur].sc;
  const fillN=FULL_COLS.length-COLS.length;
  let fillIdx=0;
  const fillCell=tag=>{
    let s='';
    for(let i=0;i<fillN;i++)s+=`<${tag} class="cc-fill"><span class="fill-die">${DICE_GLYPHS[fillIdx++%6]}</span></${tag}>`;
    return s;
  };
  // Le nom du tableau passe par aria-label et non par un <caption class="sr-only">.
  // Sur WebKit, une légende en position absolue à l'intérieur d'un tableau placé
  // dans un conteneur flexible défilant fait quand même réserver la hauteur de son
  // texte : 27 px de bande vide entre l'en-tête et la première ligne sur iPhone,
  // invisible sous Chrome. Mesuré le 2026-10-08 sur iPhone 12, retirer la légende
  // ramène l'écart de 26,9 px à 0. aria-label donne le même nom accessible sans
  // élément qui occupe de la place. Ne pas réintroduire de <caption> ici.
  let h='<thead><tr><th class="cl" scope="col"><span class="sr-only">'+tr('Ligne','Row')+'</span></th>';
  COLS.forEach(c=>h+=`<th class="cc cc-${c}" scope="col" onclick="infoCol('${c}')" title="${CNAME[c]}"><span class="cname" aria-hidden="true">${CLBL[c]}</span><span class="sr-only">${CNAME[c]}</span></th>`);
  h+=fillCell('th');
  h+='</tr></thead><tbody>';
  ROWS.forEach(row=>{
    const sep=(row==='plus'||row===(ROWS.includes('paire')?'paire':'full'))?' sep':'';
    const rnLbl='123456'.includes(row)?row
      :nomFig(row)!==RLBL[row]?`<span aria-hidden="true">${RLBL[row]}</span><span class="sr-only">${nomFig(row)}</span>`:RLBL[row];
    h+=`<tr class="${sep}"><th class="cl" scope="row" onclick="infoRow('${row}')"><span class="rn">${rnLbl}</span></th>`;
    COLS.forEach(col=>h+='<td>'+cellH(col,row,sc2)+'</td>');
    h+=fillCell('td');
    h+='</tr>';
    if(row==='6'){
      h+='<tr class="rnt"><th class="cl" scope="row"><span class="rn">Total</span></th>';
      COLS.forEach(col=>{
        const ns=numTot(col,sc2);
        let ob=0,mn=0,filled=0;
        '123456'.split('').forEach(r=>{
          const v=sc2[col][r];
          if(typeof v==='number'){
            ob+=v;filled++;
            // Référence : 3 dés par face, multipliée dans la Double (120) et la Triple (180)
            if(r!=='1') mn+=NM[r]*seuilBonus(col)/60;
          }
        });
        const df=ob-mn;
        let dh='';
        if(filled>0){const cls=df>0?'p':df<0?'n':'z';dh=`<span class="cntd ${cls}">${df>0?'+':''}${df}</span>`;}
        h+=`<td><div class="cnt">${ns}${dh}</div></td>`;
      });
      h+=fillCell('td');
      h+='</tr>';
    }
  });
  h+='<tr class="rtot"><th class="cl" scope="row"><span class="rn" style="font-weight:700">Score</span></th>';
  COLS.forEach(c=>h+=`<td><span class="ctot">${colTot(c,sc2)}</span></td>`);
  h+=fillCell('td');
  h+=`</tr>`;
  const gt=grandTot(sc2);
  const dgt=document.getElementById('desk-grand-tot');if(dgt)dgt.textContent=gt+' pts';
  const hs=document.getElementById('hdr-score');if(hs)hs.textContent=gt;
  const fb=document.getElementById('fb-total');if(fb)fb.textContent=gt;
  const hc=document.getElementById('hdr-coups');if(hc){const c=COLS.reduce((b,col)=>b+ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&players[cur].sc[col][r]===null).length,0);hc.innerHTML=`<strong style="color:var(--g);font-size:inherit;font-weight:800">${c}</strong> ${c>1?tr('tours','turns'):tr('tour','turn')}`;hc.style.display=c>0?'':'none';}
  h+='</tbody>';
  const tblEl=document.getElementById('tbl');
  tblEl.setAttribute('aria-label',
    tr(`Grille de score, ${COLS.length} colonne${COLS.length>1?'s':''} : ${COLS.map(c=>CNAME[c]).join(', ')}`,
       `Score grid, ${COLS.length} column${COLS.length>1?'s':''}: ${COLS.map(c=>CNAME[c]).join(', ')}`));
  tblEl.innerHTML=h;
  // Au-delà de 14 lignes de jeu (suites, ou Paire et Brelan), la grille débordait
  // de quelques pixels en 375x667 : on resserre la hauteur minimale des cases.
  tblEl.classList.toggle('dense',ROWS.length>14);
  // Mini-grilles du Mont Yams : peu de lignes, on ne les étire pas sur toute la hauteur
  tblEl.classList.toggle('court',ROWS.length<11);
  updProj();
  majBandeMont();
  if(aventActif())aventBande();
}

// "Full, colonne Normale" ou "Full house, Free column" : libellé d'une case pour les lecteurs d'écran
function ouCase(row,col){return tr(`${nomFig(row)}, colonne ${CNAME[col]}`,`${nomFig(row)}, ${CNAME[col]} column`);}
function cellH(col,row,sc2){
  const v=sc2[col][row];
  if(feuilleMode){
    if(row==='bonus')return v===null?`<span class="cell vbonus">${numTot(col,sc2)}/${seuilBonus(col)}</span>`
                                    :`<span class="cell vf">${v>0?'+'+v:'0'}</span>`;
    if(row==='diff')return v===null?`<span class="cell ve">·</span>`
                                   :`<span class="cell vf">${v>=0?'+'+v:v}</span>`;
    const lbl=ouCase(row,col);
    if(v!==null)return`<button type="button" class="cell vf" onclick="saisirCase('${col}','${row}')" aria-label="${tr('Modifier','Edit')} ${lbl}">${(v==='X'||v===0)?'✕':v}</button>`;
    return`<button type="button" class="cell vn" onclick="saisirCase('${col}','${row}')" aria-label="${tr('Saisir','Enter')} ${lbl}">·</button>`;
  }
  if(row==='bonus'){
    if(v!==null)return`<span class="cell vf">${v>0?'+'+v:'0'}</span>`;
    return`<span class="cell vbonus">${numTot(col,sc2)}/${seuilBonus(col)}</span>`;
  }
  if(row==='diff'){
    if(v!==null)return`<span class="cell vf">${v>=0?'+'+v:v}</span>`;
    return`<span class="cell ve">·</span>`;
  }
  if(v!==null)return`<span class="cell vf">${(v==='X'||v===0)?'✕':v}</span>`;
  const emballee=aventActif()&&aventCadeau(col,row);
  if(!hasRolled)return`<span class="cell ve${emballee?' av-emb':''}">${emballee?'✦':'·'}</span>`;
  if(!canPlace(col,row,sc2,announced,rollN,secheOk))return`<span class="cell vl${emballee?' av-emb':''}">${emballee?'✦':'·'}</span>`;
  if(barrageForce(col,row,sc2,announced,rollN,secheOk))
    return`<button type="button" class="cell vn" onclick="cross('${col}','${row}')" aria-label="${tr('Barrer','Scratch')} ${ouCase(row,col)}">✕</button>`;
  if(col==='seche'&&FIGS.includes(row)&&sc(row,dice)===0&&rollN<maxLancers())return`<span class="cell vl">·</span>`;
  const isBot=players[cur]?.isBot;
  if(col==='annonce'){
    if(!announced&&rollN===1){
      const s=valeur(col,row,dice,rollN),c2=mkCnt(dice);
      const good=(FIGS.includes(row)&&s>0)||('123456'.includes(row)&&(c2[+row]||0)>=3);
      if(isBot)return`<span class="cell ${good?'vp':'vn'}">${s||'·'}</span>`;
      if(FIGS.includes(row)&&s>0)return`<button type="button" class="cell vp" onclick="doAnn('${row}')" aria-label="${tr('Annoncer','Call')} ${nomFig(row)}, ${s} points">${s}✓</button>`;
      if('123456'.includes(row)&&(c2[+row]||0)>=3)return`<button type="button" class="cell vp" onclick="doAnn('${row}')" aria-label="${tr('Annoncer','Call')} ${nomFig(row)}, ${s} points">${s}✓</button>`;
      return`<button type="button" class="cell va" onclick="doAnn('${row}')" aria-label="${tr('Annoncer','Call')} ${nomFig(row)}">${tr('Ann.','Call')}</button>`;
    }
    if(!announced||announced!==row)return`<span class="cell vl">·</span>`;
    // valeur() et non sc() : la case affiche ce qui sera posé (feu d'artifice compris)
    const s=valeur(col,row,dice,rollN);
    if(isBot)return`<span class="cell ${s>0?'vp':'vn'}">${s>0?s:'✕'}</span>`;
    const achieved='123456'.includes(announced)?dice.filter(d=>d===+announced).length>=3:s>0;
    return`<button type="button" class="cell ${achieved?'vpann':'vann'}" onclick="place('${col}','${row}')" aria-label="${tr(`Placer ${RLBL[row]} annoncé, ${s>0?s+' points':'barré'}`,`Place called ${nomFig(row)}, ${s>0?s+' points':'scratched'}`)}">${s>0?s:'✕'}</button>`;
  }
  const s=valeur(col,row,dice,rollN);
  const isSuggest=coachOn&&suggestCell&&suggestCell.col===col&&suggestCell.row===row;
  // Les cases de la Double passent en or tant que les points y comptent double
  const sg=(isSuggest?' vs':'')+(doubleActif(col,rollN)||tripleActif(col,rollN)||emballee?' vx2':'')+(emballee?' av-emb':'');
  const isGreen=isSuggest&&lastCoachMsg&&lastCoachMsg.startsWith('💡 Place');
  const x2a=doubleActif(col,rollN)?tr(', compte double',', counts double'):tripleActif(col,rollN)?tr(', compte triple',', counts triple'):'';
  if(isBot){
    const isTgt=botTarget?.col===col&&botTarget?.row===row;
    if(isTgt)return`<span class="cell vbt">${s>0?s:'✕'}</span>`;
    if('123456'.includes(row)){const cnt=dice.filter(d=>d===+row).length;return`<span class="cell ${cnt>=3?'vp':'vn'}">${s}</span>`;}
    if(s>0)return`<span class="cell vp">${s}</span>`;
    return`<span class="cell vn">✕</span>`;
  }
  if('123456'.includes(row)){
    const cnt=dice.filter(d=>d===+row).length;
    return`<button type="button" class="cell ${cnt>=3?'vp':'vn'}${sg}" onclick="place('${col}','${row}')" aria-label="${tr('Placer','Place')} ${s} point${s>1?'s':''}, ${ouCase(row,col)}${x2a}">${s}</button>`;
  }
  const isPM=row==='plus'||row==='minus';
  if(s>0)return`<button type="button" class="cell ${isPM?'vn':'vp'}${sg}" onclick="place('${col}','${row}')" aria-label="${tr('Placer','Place')} ${s} point${s>1?'s':''}, ${ouCase(row,col)}${x2a}">${s}</button>`;
  return`<button type="button" class="cell vn${sg}" onclick="cross('${col}','${row}')" aria-label="${tr('Barrer','Scratch')} ${ouCase(row,col)}">✕</button>`;
}

// ══ UNDO ════════════════════════════════════════════════
function updUndoBtn(){
  const btn=document.getElementById('hundo');
  if(!btn)return;
  btn.style.visibility=(undoState&&!players[cur]?.isBot)?'visible':'hidden';
}
function doUndo(){
  if(!undoState)return;
  if(undoState.type==='placement'){
    const p=players[cur];
    p.sc[undoState.col][undoState.row]=null;
    p.sc[undoState.col]['bonus']=undoState.prevBonus;
    p.sc[undoState.col]['diff']=undoState.prevDiff;
    p.lastMove=undoState.prevLastMove;
    dice=[...undoState.dice];kept=[...undoState.kept];
    rollN=undoState.rollN;hasRolled=undoState.hasRolled;
    secheOk=undoState.secheOk;announced=undoState.announced;
    const br=document.getElementById('broll');
    br.disabled=rollN>=maxLancers()&&!bonusPossible();
    br.innerHTML=rollBtnLabel();
    updBadge();renderDice(false);renderTable();
    if(hasRolled&&coachOn)setCoach(coachMsg());
    else setCoach(msgATonTour());
  }else if(undoState.type==='annonce'){
    announced=null;
    renderTable();
    setCoach(msgATonTour());
  }
  undoState=null;updUndoBtn();
}

// ══ PLACE ═══════════════════════════════════════════════
function place(col,row){
  if(!hasRolled||players[cur].isBot)return;
  const p=players[cur];
  if(!canPlace(col,row,p.sc,announced,rollN,secheOk))return;
  if(col==='annonce'&&!announced&&rollN===1){doAnn(row);return;}
  if(barrageForce(col,row,p.sc,announced,rollN,secheOk)){cross(col,row);return;}
  const s=valeur(col,row,dice,rollN);
  // Badge détection
  if(sc('yams',dice)>0&&row!=='yams')gameEvents.seum_master=true;
  if(dice.every(d=>d===6)&&sc('yams',dice)>0)gameEvents.boumbacar=true;
  if(col==='seche'&&row==='yams'&&s>0)gameEvents.yams_seche=true;
  undoState=null;
  // Pas d'annulation en Défi : le tour suivant a déjà tiré ses dés, revenir en arrière
  // ferait jouer les lancers d'un autre tour et révélerait la suite.
  if(mode==='solo'&&!isDailyMode){
    undoState={type:'placement',col,row,
      prevBonus:p.sc[col]['bonus'],prevDiff:p.sc[col]['diff'],
      dice:[...dice],kept:[...kept],rollN,hasRolled,secheOk,announced,
      prevLastMove:p.lastMove};
  }
  p.sc[col][row]=s;updAll(col,p.sc);
  p.lastMove={col,row,s};
  if(aventActif())aventApresPose(col,row,s);
  aPlace();setCoach(afterMsg(row,s));hasRolled=false;renderTable();
  updUndoBtn();setTimeout(doNext,320);
}
function cross(col,row){
  if(!hasRolled||players[cur].isBot)return;
  const p=players[cur];
  if(!canPlace(col,row,p.sc,announced,rollN,secheOk))return;
  undoState=null;
  // Pas d'annulation en Défi : le tour suivant a déjà tiré ses dés, revenir en arrière
  // ferait jouer les lancers d'un autre tour et révélerait la suite.
  if(mode==='solo'&&!isDailyMode){
    undoState={type:'placement',col,row,
      prevBonus:p.sc[col]['bonus'],prevDiff:p.sc[col]['diff'],
      dice:[...dice],kept:[...kept],rollN,hasRolled,secheOk,announced,
      prevLastMove:p.lastMove};
  }
  p.sc[col][row]='X';updAll(col,p.sc);
  p.lastMove={col,row,s:'X'};
  if(aventActif())aventApresPose(col,row,'X');
  aPlace();setCoach(afterMsg(row,'X'));hasRolled=false;renderTable();
  updUndoBtn();setTimeout(doNext,320);
}
function afterMsg(row,s){
  if(EN){
    if(s==='X')return'✂️ '+nomFig(row)+' scratched.';
    if(s===0)return'😬 Zero in '+nomFig(row)+'.';
    if(row==='yams')return'🎉 YAMS! Legendary!';
    if(row==='carre')return'💪 Four of a kind for '+s+' pts!';
    if(row==='suite'||row==='psuite')return'🎯 '+nomFig(row)+' for '+s+' pts!';
    if(row==='full')return'✅ Full house for '+s+' pts!';
    return s>=20?'💚 '+s+' pts!':'👌 '+s+' pts.';
  }
  if(s==='X')return'✂️ '+RLBL[row]+' barré.';
  if(s===0)return'😬 Zéro sur '+RLBL[row]+'.';
  if(row==='yams')return'🎉 YAMS ! Légendaire !';
  if(row==='carre')return'💪 Carré à '+s+' pts !';
  if(row==='suite'||row==='psuite')return'🎯 '+nomFig(row)+' à '+s+' pts !';
  if(row==='full')return'✅ Full à '+s+' pts !';
  return s>=20?'💚 '+s+' pts !':'👌 '+s+' pts.';
}

// ══ NEXT / TRANSITION ════════════════════════════════════
function doNext(){
  if(montAvantSuite())return;
  const allDone=players.every(p=>COLS.every(c=>ROWS.filter(r=>r!=='bonus'&&r!=='diff').every(r=>p.sc[c][r]!==null)));
  if(allDone){endGame();return;}
  const prevIdx=cur;
  let nextIdx=(cur+1)%players.length,tries=0;
  while(tries<players.length&&COLS.every(c=>ROWS.filter(r=>r!=='bonus'&&r!=='diff').every(r=>players[nextIdx].sc[c][r]!==null))){
    nextIdx=(nextIdx+1)%players.length;tries++;
  }
  if(players.length===1||nextIdx===prevIdx){startTurn();return;}
  transNextIdx=nextIdx;
  showTrans(players[prevIdx],players[nextIdx]);
}
function showTrans(prev,next){
  undoState=null;updUndoBtn();show('st');
  const nameColor=prev.isBot?'var(--p)':'var(--g)';
  document.getElementById('tr-who').innerHTML=
    `<span class="tr-prev-name" style="color:${nameColor}">${prev.name}</span>`+
    `<span class="tr-prev-lbl">${tr('a joué :','played:')}</span>`;
  document.getElementById('tr-sc').textContent=grandTot(prev.sc)+' pts';
  const mv=prev.lastMove;
  const moveEl=document.getElementById('tr-move');
  if(mv){
    const s=mv.s;
    let l1;
    if(s==='X'||s===0)l1=tr(`${RLBL[mv.row]} barré`,`${nomFig(mv.row)} scratched`);
    else if('123456'.includes(mv.row))l1=tr(`${s} aux ${RLBL[mv.row]}`,`${s} in ${RLBL[mv.row]}`);
    else if(mv.row==='plus')l1=tr(`${s} au +`,`${s} in +`);
    else if(mv.row==='minus')l1=tr(`${s} au −`,`${s} in −`);
    else l1=tr(`${RLBL[mv.row]}${s>0?' : '+s+' pts':''}`,`${nomFig(mv.row)}${s>0?': '+s+' pts':''}`);
    moveEl.innerHTML=`<div class="tr-move-main">${l1}</div><div class="tr-move-col">${tr('colonne '+CNAME[mv.col],CNAME[mv.col]+' column')}</div>`;
  } else {moveEl.innerHTML='';}
  const qEl=document.getElementById('tr-quote');
  if(prev.isBot&&prev.bot){
    const pool=prev.bot.trans;
    qEl.textContent=citation(pool[Math.floor(Math.random()*pool.length)]);
  } else {qEl.textContent='';}
  const nextEl=document.getElementById('tr-next');
  nextEl.textContent=next.name;
  nextEl.style.color=next.isBot?'var(--p)':'var(--g)';
  const f=document.getElementById('tr-fill');
  f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
  if(transTimer)clearTimeout(transTimer);
  transTimer=setTimeout(()=>{transTimer=null;cur=transNextIdx;show('sg');startTurn();},2850);
}
// Guillemets français ou anglais autour d'une réplique de bot
function citation(t){return tr('« '+t+' »','“'+t+'”');}
function skipTrans(){
  if(!transTimer)return;
  clearTimeout(transTimer);transTimer=null;
  cur=transNextIdx;show('sg');startTurn();
}

// ══ COACH ════════════════════════════════════════════════
let lastCoachMsg='';let idleTimer=null;
function setCoach(msg){
  const b=document.getElementById('coach-bulb');
  if(!coachOn){lastCoachMsg='';if(b)b.style.display='none';return;}
  if(b)b.style.display='';
  lastCoachMsg=msg||'';
  _scheduleWiggle();
}
function _scheduleWiggle(){
  const b=document.getElementById('coach-bulb');if(!b)return;
  clearTimeout(idleTimer);b.classList.remove('wiggle');
  if(lastCoachMsg)idleTimer=setTimeout(()=>b.classList.add('wiggle'),10000);
}
// Bulle d'information générique, partagée par le coach et les explications de grille
function showTip(txt){
  const tip=document.getElementById('coach-tip');if(!tip||!txt)return;
  tip.textContent=txt;tip.classList.add('on');
  // 5 s minimum, plus un tiers de seconde par mot au-delà de 15 mots
  const duree=5000+Math.max(0,txt.split(/\s+/).length-15)*330;
  clearTimeout(tip._hide);tip._hide=setTimeout(()=>tip.classList.remove('on'),duree);
}
function showCoachTip(){showTip(lastCoachMsg);}

// ══ EXPLICATIONS DE LA GRILLE ════════════════════════════
const COL_INFO=EN?{
  normal:'Free: fill the boxes in any order you like.',
  desc:'Down: fill from top to bottom, without skipping a box.',
  asc:'Up: fill from bottom to top, without skipping a box.',
  seche:'One-shot: the combo must come from a roll of all 5 dice, with none kept.',
  annonce:'Called: you call your box after the 1st roll, and you have to make it.',
  milieu:'Middle: start with the + or the − box, then fill upward or downward, always right next to the boxes already filled.',
  double:'Double: in any order you like. Place after 1 or 2 rolls and your points count double. On the 3rd roll, they count once. Bonus: +60 if the Ones to Sixes boxes reach 120.',
  triple:'Triple: in any order you like. Place right after the 1st roll and your points count triple. After that, they count once. Bonus: +90 if the Ones to Sixes boxes reach 180.',
  cadeau:'Gift: in any order you like. Each turn, one box of this column is gift-wrapped (gold): fill it this turn and its points count double.',
}:{
  normal:"Normale : tu remplis les cases dans l'ordre que tu veux.",
  desc:'Descendante : tu remplis de haut en bas, sans sauter de case.',
  asc:'Montante : tu remplis de bas en haut, sans sauter de case.',
  seche:'Sèche : la figure doit sortir sur un lancer des 5 dés, sans en avoir gardé aucun.',
  annonce:'Annoncée : tu annonces ta case après le 1er lancer, et tu dois la réussir.',
  milieu:'Milieu : commence par la case + ou la case −, puis remplis vers le haut ou vers le bas, toujours juste à côté des cases déjà remplies.',
  double:"Double : dans l'ordre que tu veux. Pose en 1 ou 2 lancers et tes points comptent double. Au 3e lancer, ils comptent simple. Bonus : +60 si les cases As à Six atteignent 120.",
  triple:"Triple : dans l'ordre que tu veux. Pose juste après le 1er lancer et tes points comptent triple ; ensuite, ils comptent simple. Bonus : +90 si les cases 1 à 6 atteignent 180.",
  cadeau:"Cadeau : dans l'ordre que tu veux. À chaque tour, une case de cette colonne est emballée (en or) : remplis-la pendant ce tour et ses points comptent double.",
};
const ROW_INFO=EN?{
  bonus:'Bonus: +30 if the Ones to Sixes boxes of the column add up to 60 points, roughly three dice of each number.',
  plus:'The + box: the sum of your 5 dice. Save it for a big total.',
  minus:'The − box: the sum of your 5 dice too. Save it for a small total.',
  diff:'Diff: the + box minus the − box. It is worked out for you and can be negative.',
  paire:'Pair: 2 matching dice. You score 2 times the value, plus 10.',
  brelan:'Three of a kind: 3 matching dice. You score 3 times the value, plus 20.',
  full:'Full house: 3 matching dice and a pair. Sum of the 5 dice, plus 20.',
  suite:'Straight: 5 values in a row. Sum of the 5 dice, plus 30.',
  psuite:'Small straight: 4 values in a row (1-2-3-4, 2-3-4-5 or 3-4-5-6). 30 points.',
  carre:'Four of a kind: 4 matching dice. You score 4 times the value, plus 40.',
  yams:'Yams: all 5 dice matching. Sum of the 5 dice, plus 50.',
}:{
  bonus:'Bonus : +30 si les cases As à Six de la colonne totalisent 60 points, soit en gros 3 dés de chaque chiffre.',
  plus:'La case + : la somme de tes 5 dés. Garde-la pour un gros total.',
  minus:'La case − : la somme de tes 5 dés aussi. Garde-la pour un petit total.',
  diff:'Diff : la case + moins la case −. Elle se calcule toute seule et peut être négative.',
  paire:'Paire : 2 dés identiques. Tu marques 2 fois la valeur, plus 10.',
  brelan:'Brelan : 3 dés identiques. Tu marques 3 fois la valeur, plus 20.',
  full:'Full : 3 dés identiques et une paire. Somme des 5 dés, plus 20.',
  suite:'Suite : 5 valeurs qui se suivent. Somme des 5 dés, plus 30.',
  psuite:'Petite suite : 4 valeurs qui se suivent (1-2-3-4, 2-3-4-5 ou 3-4-5-6). 30 points.',
  carre:'Carré : 4 dés identiques. Tu marques 4 fois la valeur, plus 40.',
  yams:'Yams : les 5 dés identiques. Somme des 5 dés, plus 50.',
};
function infoCol(c){showTip(COL_INFO[c]);}
function infoRow(r){
  if(r==='bonus'&&(COLS.includes('double')||COLS.includes('triple')))return showTip(ROW_INFO.bonus
    +(COLS.includes('double')?tr(' Dans la colonne Double : +60 à partir de 120 points.',' In the Double column: +60 from 120 points.'):'')
    +(COLS.includes('triple')?tr(' Dans la colonne Triple : +90 à partir de 180 points.',' In the Triple column: +90 from 180 points.'):''));
  if(r==='suite'&&ROWS.includes('psuite'))return showTip(tr('Grande suite : les 5 dés qui se suivent. Somme des 5 dés, plus 30.','Large straight: all 5 dice in a row. Sum of the 5 dice, plus 30.'));
  if(ROW_INFO[r])return showTip(ROW_INFO[r]);
  if('123456'.includes(r))showTip(tr(`Ligne ${RLBL[r]} : seule la somme des dés montrant ${r} compte.`,`${RLBL[r]} row: only the dice showing ${r} are added up.`));
}

// ══ PREMIÈRE PARTIE ══════════════════════════════════════
// Un néophyte ne découvre ni les dés à garder ni l'ampoule du coach tout seul :
// sur la toute première partie, on pousse les bulles au lieu de les attendre.
let _diceHintShown=false;
function isFirstGame(){return(loadStats().partiesJouees||0)===0;}
function turnsPlayed(){
  const sc=players[cur]?.sc;if(!sc)return 99;
  return COLS.reduce((a,c)=>a+ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&sc[c][r]!==null).length,0);
}
function maybeOnboard(){
  if(!isFirstGame()||over)return;
  if(!_diceHintShown&&rollN===1){
    _diceHintShown=true;
    showTip(tr('Touche les dés que tu veux garder, puis relance.','Tap the dice you want to keep, then roll again.'));
    return;
  }
  if(turnsPlayed()<3&&coachOn)showCoachTip();
}
function resetIdle(){
  const b=document.getElementById('coach-bulb');if(!b)return;
  b.classList.remove('wiggle');
  clearTimeout(idleTimer);
  if(lastCoachMsg)idleTimer=setTimeout(()=>b.classList.add('wiggle'),10000);
}
function coachMsg(){
  const d=dice,sc2=players[cur].sc;
  suggestCell=bestCellFor(d,sc2);
  if(rollN<maxLancers())return culmanDiceAdvice(d,sc2);
  if(suggestCell){
    const{col,row,score:s}=suggestCell;
    if('123456'.includes(row)&&s>0)return tr(`💡 Place ${s} pts aux ${RLBL[row].toLowerCase()} ${cadj(col,row,true)}.`,`💡 Place ${s} pts in ${chiffresEn(row,col)}.`);
    const tgt=figAvec(row,col);
    return s>0?tr(`💡 Place ${tgt} pour ${s} pts.`,`💡 Place ${tgt} for ${s} pts.`):tr(`💡 Barre ${tgt}.`,`💡 Scratch ${tgt}.`);
  }
  return'';
}
// "Sixes, Down column" : une ligne de chiffres désignée en anglais
function chiffresEn(row,col){return`${RLBL[row]}, ${CNAME[col]} column`;}
function culmanDiceAdvice(d,sc2){
  const rl=3-rollN;
  suggestCell=null; // réinitialise — sera mis à jour seulement si conseil = placer
  // 1. Cases à 100% — même logique que le bot
  const sure=culman100(d,sc2,announced,secheOk,rollN);
  if(sure.length>0){
    const s=sure[0];
    const isSeche100=secheOk&&sc2['seche']?.[s.row]===null;
    // Placement immédiat
    if(rl===0||isSeche100||s.row==='yams'||s.row==='suite'||s.row==='full'){
      suggestCell={col:s.col,row:s.row};
      if('123456'.includes(s.row))return tr(`💡 Place ${s.curScore} pts aux ${RLBL[s.row].toLowerCase()} ${cadj(s.col,s.row,true)} !`,`💡 Place ${s.curScore} pts in ${chiffresEn(s.row,s.col)}!`);
      return tr(`💡 Place ${figAvec(s.row,s.col)} !`,`💡 Place ${figAvec(s.row,s.col)}!`);
    }
    // Carré → tenter yams si disponible dans la colonne, sinon placer le carré
    if(s.row==='carre'&&rl>0){
      if(sc2[s.col]['yams']===null){
        const kv=d.filter((_,i)=>botKeep(d,'carre')[i]);
        return tr(`💡 Garde ${fmtDice(kv)} et relance les autres pour viser un yams ${cadj(s.col,'yams')}.`,`💡 Keep ${fmtDice(kv)} and reroll the rest to go for ${figAvec('yams',s.col)}.`);
      }
      suggestCell={col:s.col,row:'carre'};
      return tr(`💡 Place un carré ${cadj(s.col,'carre')} pour ${s.curScore} pts !`,`💡 Place ${figAvec('carre',s.col)} for ${s.curScore} pts!`);
    }
    // Chiffre à 100% → améliorer
    const kv=d.filter((_,i)=>botKeep(d,s.row)[i]),rN=5-kv.length;
    if(rN===0)return tr(`💡 Garde tout pour améliorer les ${RLBL[s.row].toLowerCase()}.`,`💡 Keep everything to improve your ${RLBL[s.row].toLowerCase()}.`);
    return tr(`💡 Garde ${fmtDice(kv)} et relance les autres pour améliorer les ${RLBL[s.row].toLowerCase()}.`,`💡 Keep ${fmtDice(kv)} and reroll the rest to improve your ${RLBL[s.row].toLowerCase()}.`);
  }
  // 2. EV — aucune certitude
  const items=culmanEval(d,sc2,rl,announced,secheOk,rollN);
  const best=items[0];
  if(!best||best.ev<6)return tr('💡 Relance tout.','💡 Reroll everything.');
  const keep=botKeep(d,best.row);
  const keptVals=d.filter((_,i)=>keep[i]);
  const relanceN=keep.filter(k=>!k).length;
  const tgt='123456'.includes(best.row)?tr(`les ${RLBL[best.row].toLowerCase()} ${cadj(best.col,best.row,true)}`,chiffresEn(best.row,best.col)):figAvec(best.row,best.col);
  if(relanceN===0)return tr(`💡 Garde tout pour viser ${tgt}.`,`💡 Keep everything to go for ${tgt}.`);
  if(EN)return keptVals.length?`💡 Keep ${fmtDice(keptVals)} and reroll the rest to go for ${tgt}.`:`💡 Reroll everything to go for ${tgt}.`;
  const keptStr=keptVals.length?`Garde ${fmtDice(keptVals)} et relance`:'Relance';
  return`💡 ${keptStr} les autres pour viser ${tgt}.`;
}

function fmtDice(vals){
  const cnt={};vals.forEach(v=>cnt[v]=(cnt[v]||0)+1);
  return Object.entries(cnt).sort((a,b)=>b[1]-a[1]||b[0]-a[0])
    .map(([v,n])=>EN?`${n} ${n>1?RLBL[v].toLowerCase():['one','two','three','four','five','six'][v-1]}`:`${n} ${RLBL[v].toLowerCase()}`).join(' + ');
}
// ══ BEST CELL ════════════════════════════════════════════
function bestCellFor(d,sc2){
  return botBestPlacement(d,sc2,announced,secheOk,rollN);
}

// ══ BOT ══════════════════════════════════════════════════
function probOfFigure(d, target, rollsLeft){
  const c=mkCnt(d);
  const vv=Object.values(c).sort((a,b)=>b-a);
  if(target==='yams'){
    if(vv[0]>=5)return 1.0;
    if(vv[0]===4)return rollsLeft>=2?0.31:rollsLeft===1?0.17:0;
    if(vv[0]===3)return rollsLeft>=2?0.12:rollsLeft===1?0.03:0;
    return rollsLeft>=2?0.04:0;
  }
  if(target==='carre'){
    if(vv[0]>=4)return 1.0;
    if(vv[0]===3)return rollsLeft>=2?0.70:rollsLeft===1?0.33:0;
    if(vv[0]===2&&rollsLeft>=2)return 0.20;
    return rollsLeft>=2?0.07:0;
  }
  if(target==='full'){
    if(sc('full',d)>0)return 1.0;
    if(vv[0]>=3)return rollsLeft>=2?0.88:rollsLeft===1?0.66:0;
    if(vv[0]>=2&&vv.length>=2&&vv[1]>=2)return rollsLeft>=2?0.70:rollsLeft===1?0.45:0;
    return rollsLeft>=2?0.37:0.15;
  }
  if(target==='suite'){
    if(sc('suite',d)>0)return 1.0;
    const u=[...new Set(d)].sort((a,b)=>a-b);
    let lseq=1,c2=1;
    for(let i=1;i<u.length;i++){if(u[i]===u[i-1]+1){c2++;lseq=Math.max(lseq,c2);}else c2=1;}
    if(lseq===4)return rollsLeft>=2?0.55:rollsLeft===1?0.27:0;
    if(lseq===3)return rollsLeft>=2?0.22:rollsLeft===1?0.06:0;
    return rollsLeft>=2?0.07:0;
  }
  if(target==='psuite'){
    if(sc('psuite',d)>0)return 1.0;
    const u=[...new Set(d)].sort((a,b)=>a-b);
    let lseq=1,c2=1;
    for(let i=1;i<u.length;i++){if(u[i]===u[i-1]+1){c2++;lseq=Math.max(lseq,c2);}else c2=1;}
    if(lseq===3)return rollsLeft>=2?0.70:rollsLeft===1?0.42:0;
    if(lseq===2)return rollsLeft>=2?0.40:rollsLeft===1?0.18:0;
    return rollsLeft>=2?0.25:0.08;
  }
  if('123456'.includes(target)){
    const n=+target,nD=c[n]||0;
    if(nD>=3)return 1.0;
    if(nD===2)return rollsLeft>=2?0.84:rollsLeft===1?0.31:0;
    if(nD===1)return rollsLeft>=2?0.52:rollsLeft===1?0.16:0;
    return rollsLeft>=2?0.20:0.03;
  }
  if(target==='brelan'){
    if(vv[0]>=3)return 1.0;
    if(vv[0]===2)return rollsLeft>=2?0.65:rollsLeft===1?0.31:0;
    return rollsLeft>=2?0.25:rollsLeft===1?0.08:0;
  }
  if(target==='paire'){
    if(vv[0]>=2)return 1.0;
    return rollsLeft>=2?0.85:rollsLeft===1?0.55:0;
  }
  return 0;
}
function botKeep(d,tgt){
  const c=mkCnt(d);
  if(tgt==='yams'){const mv=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return d.map(v=>v===+mv);}
  if(tgt==='carre'){const mv=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];let k=0;return d.map(v=>v===+mv&&k<4?(k++,true):false);}
  if(tgt==='full'){
    const vv=Object.entries(c).sort((a,b)=>b[1]-a[1]);
    if(vv[0][1]>=3){const tv=+vv[0][0];const pv=vv[1]?+vv[1][0]:null;return d.map(v=>v===tv||(pv&&v===pv));}
    const ps=Object.keys(c).filter(k=>c[k]>=2).slice(0,2).map(Number);return d.map(v=>ps.includes(v));
  }
  if(tgt==='suite'||tgt==='psuite'){
    const u=[...new Set(d)].sort((a,b)=>a-b);let bs=[];
    for(let i=0;i<u.length;i++){let cur=[u[i]];for(let j=i+1;j<u.length;j++){if(u[j]===cur[cur.length-1]+1)cur.push(u[j]);else break;}if(cur.length>bs.length)bs=cur;}
    const ss=new Set(bs);const used={};return d.map(v=>ss.has(v)&&!used[v]?(used[v]=1,true):false);
  }
  if('123456'.includes(tgt)){const n=+tgt;return d.map(v=>v===n);}
  if(tgt==='brelan'){const mv=Object.keys(c).sort((a,b)=>c[b]-c[a]||b-a)[0];let k=0;return d.map(v=>v===+mv&&k<3?(k++,true):false);}
  if(tgt==='paire'){const mv=Object.keys(c).sort((a,b)=>c[b]-c[a]||b-a)[0];let k=0;return d.map(v=>v===+mv&&k<2?(k++,true):false);}
  return d.map(()=>false);
}
function botPickTarget(d,sc2,ann,rn,sok){
  const rl=3-rn;
  const c=mkCnt(d),vv=Object.values(c).sort((a,b)=>b-a);
  if(ann)return{target:ann,col:'annonce'};
  if(sc('yams',d)>0)return{target:'yams',col:bestColForFig('yams',sc2,sok)};
  if(sc('suite',d)>0)return{target:'suite',col:bestColForFig('suite',sc2,sok)};
  if(sc('carre',d)>0)return{target:'carre',col:bestColForFig('carre',sc2,sok)};
  if(sc('full',d)>0)return{target:'full',col:bestColForFig('full',sc2,sok)};
  const candidates=[];
  ['yams','carre','suite','full'].forEach(fig=>{
    const col=bestColForFig(fig,sc2,sok);
    if(!col)return;
    const p=probOfFigure(d,fig,rl);
    if(p<=0)return;
    const score=({yams:75,carre:55,suite:50,full:42})[fig];
    const colMult=col==='desc'||col==='asc'?1.5:col==='annonce'?1.3:col==='seche'?1.4:1;
    candidates.push({target:fig,col,prob:p,exp:p*score*colMult});
  });
  const nDesc=nextNeeded('desc',sc2);
  const nAsc=nextNeeded('asc',sc2);
  ['desc','asc'].forEach(dir=>{
    const r=dir==='desc'?nDesc:nAsc;
    if(!r||!'23456'.includes(r))return;
    const p=probOfFigure(d,r,rl);
    if(p<=0.1)return;
    const score=NM[r]+5;
    candidates.push({target:r,col:dir,prob:p,exp:p*score*1.5});
  });
  '23456'.split('').forEach(r=>{
    if(sc2['normal'][r]!==null)return;
    const p=probOfFigure(d,r,rl);
    if(p<=0.3)return;
    candidates.push({target:r,col:'normal',prob:p,exp:p*NM[r]});
  });
  if(candidates.length===0){
    const pairV=Object.keys(c).find(k=>c[k]>=2);
    if(pairV)return{target:pairV,col:'normal'};
    return{target:String(Math.max(...d)),col:'normal'};
  }
  candidates.sort((a,b)=>b.exp-a.exp);
  return candidates[0];
}
function bestColForFig(fig,sc2,sok,rn=3){
  if(canPlaceCol('asc',fig,sc2))return'asc';
  if(canPlaceCol('desc',fig,sc2))return'desc';
  if(canPlaceCol('milieu',fig,sc2))return'milieu';
  if(sok&&sc2['seche']?.[fig]===null)return'seche';
  // Avant le 3e lancer la Double rapporte deux fois plus : elle passe devant la Normale
  if(rn===1&&sc2['triple']?.[fig]===null)return'triple';
  if(rn<3&&sc2['double']?.[fig]===null)return'double';
  if(sc2['normal']?.[fig]===null)return'normal';
  if(sc2['double']?.[fig]===null)return'double';
  if(sc2['cadeau']?.[fig]===null)return'cadeau';
  if(sc2['triple']?.[fig]===null)return'triple';
  return null;
}
function canPlaceCol(col,row,sc2){
  if(!sc2[col]||sc2[col][row]!==null)return false;
  if(col==='desc'){const i=DESC.indexOf(row);if(i<0)return false;return DESC.slice(0,i).every(r=>sc2[col][r]!==null);}
  if(col==='asc'){const i=ASC.indexOf(row);if(i<0)return false;return ASC.slice(0,i).every(r=>sc2[col][r]!==null);}
  if(col==='milieu')return milieuOk(row,sc2[col]);
  return true;
}
function nextNeeded(col,sc2){
  if(!sc2[col])return null;
  const order=col==='desc'?DESC:ASC;
  return order.find(r=>sc2[col][r]===null)||null;
}
function botShouldAnnounce(d,sc2){
  const c=mkCnt(d),vv=Object.values(c).sort((a,b)=>b-a);
  for(const fig of ['yams','carre','suite','full']){
    if(sc('yams',d)>0&&sc2['annonce']?.['yams']===null)return'yams';
    if(sc(fig,d)>0&&sc2['annonce']?.[fig]===null)return fig;
  }
  if(vv[0]===4&&sc2['annonce']?.['yams']===null)return'yams';
  if(vv[0]===3&&sc2['annonce']?.['carre']===null)return'carre';
  if(vv[0]>=2&&vv.length>=2&&vv[1]>=2&&sc2['annonce']?.['full']===null)return'full';
  const u=[...new Set(d)].sort((a,b)=>a-b);
  let lseq=1,c2=1;
  for(let i=1;i<u.length;i++){if(u[i]===u[i-1]+1){c2++;lseq=Math.max(lseq,c2);}else c2=1;}
  if(lseq>=4&&sc2['annonce']?.['suite']===null)return'suite';
  for(const n of [6,5,4,3,2]){
    if((c[n]||0)>=2&&sc2['annonce']?.[String(n)]===null){
      const r=String(n);
      if(sc2['desc'][r]===null||sc2['asc'][r]===null||sc2['normal'][r]===null){
        const canDesc=canPlaceCol('desc',r,sc2);
        const canAsc=canPlaceCol('asc',r,sc2);
        if(!canDesc&&!canAsc&&sc2['normal'][r]!==null)return r;
      }
    }
  }
  return null;
}
// ── Culman : cases sûres à 100% (excl. +, -, 1) ──────────
function culman100(d,sc2,ann,sok,rn){
  const c=mkCnt(d),items=[];
  COLS.forEach(col=>{ROWS.forEach(row=>{
    if(row==='bonus'||row==='diff'||row==='plus'||row==='minus'||row==='1')return;
    if(col==='annonce'&&!ann)return;
    if(!canPlace(col,row,sc2,ann,rn,sok))return;
    if(col==='seche'&&FIGS.includes(row)&&sc(row,d)===0&&rn<3)return;
    const p=FIGS.includes(row)?(sc(row,d)>0?1:0):('23456'.includes(row)?((c[+row]||0)>=3?1:0):0);
    if(p===1)items.push({col,row,curScore:valeur(col,row,d,rn),ev:999});
  });});
  const colOrd={asc:0,desc:1,milieu:1,seche:2,annonce:3,double:4,normal:4};
  return items.sort((a,b)=>(b.curScore-a.curScore)||((colOrd[a.col]??4)-(colOrd[b.col]??4)));
}
// ── Culman : case de repli (yams↑ + as↓ > + > - > as autres > yams autres)
function culmanGetFallback(sc2,ann,sok){
  const checks=[
    ['yams','asc'],['1','desc'],
    ['plus','asc'],['plus','desc'],['plus','seche'],['plus','annonce'],['plus','normal'],
    ['minus','asc'],['minus','desc'],['minus','seche'],['minus','annonce'],['minus','normal'],
    ['1','asc'],['1','seche'],['1','annonce'],['1','normal'],
    ['yams','desc'],['yams','seche'],['yams','annonce'],['yams','normal'],
  ];
  for(const[row,col]of checks){
    if(col==='annonce'&&!ann)continue;
    if(canPlace(col,row,sc2,ann,3,sok))return{col,row};
  }
  return null;
}
// ── Culman : EV pour la sélection hors 100% ──────────────
function culmanEval(d,sc2,rollsLeft,ann,sok,rn){
  const totalFree=COLS.reduce((a,c)=>a+ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&sc2[c][r]===null).length,0);
  const c=mkCnt(d);const items=[];
  COLS.forEach(col=>{ROWS.forEach(row=>{
    if(row==='bonus'||row==='diff')return;
    if(col==='annonce'&&!ann)return;
    if(!canPlace(col,row,sc2,ann,rn,sok))return;
    if(col==='seche'&&FIGS.includes(row)&&sc(row,d)===0&&rn<3)return;
    let prob;
    if(rollsLeft<=0)prob=sc(row,d)>0?1:0;
    else if(FIGS.includes(row))prob=probOfFigure(d,row,rollsLeft);
    else if('123456'.includes(row))prob=(c[+row]||0)>=3?1:probOfFigure(d,row,rollsLeft);
    else prob=1.0;
    const expScore=culmanExpScore(row,d);
    const colW={desc:3.84,asc:3.84,milieu:3.84,annonce:1.8,seche:1.13,double:1.3,triple:1.3,cadeau:1.0,normal:1.0}[col]||1;
    items.push({col,row,ev:prob*expScore*colW,prob,expScore,curScore:valeur(col,row,d,rn)});
  });});
  return items.sort((a,b)=>b.ev-a.ev);
}
function culmanExpScore(row,d){
  const c=mkCnt(d);
  if(row==='yams'){const mv=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||4;return mv*4+50;}
  if(row==='carre'){const mv=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||4;return mv*4+40;}
  if(row==='full')return sum(d)+20;
  if(row==='suite')return 50;
  if(row==='psuite')return 30;
  if('123456'.includes(row)){const n=+row;const cnt=c[n]||0;return cnt>=3?20+(cnt-3)*n:n*3.5;}
  if(row==='plus')return 0;
  if(row==='minus')return 0;
  return sc(row,d);
}

function botQuote(bot,sc2){
  const tot=grandTot(sc2),htot=grandTot(players[0].sc),diff=tot-htot;
  const pool=diff>15?bot.ahead:diff<-15?bot.behind:bot.equal;
  const tpl=pool[Math.floor(Math.random()*pool.length)];
  return tpl.replace('{d}',diff>0?'+'+diff:diff).replace('{a}',Math.abs(diff)).replace('{t}',tot);
}
function botTurn(){
  const p=players[cur];const sc2=p.sc;const bot=p.bot;
  let d=[0,0,0,0,0],bAnn=null,bSok=false;
  const rolls=[];let bKept=[false,false,false,false,false];
  const auto=autoAnn(sc2);
  const directFree=COLS.some(c=>c!=='annonce'&&c!=='seche'&&ROWS.some(r=>r!=='bonus'&&r!=='diff'&&canPlaceCol(c,r,sc2)));
  const secheSafeFree=ROWS.some(r=>r!=='bonus'&&r!=='diff'&&!FIGS.includes(r)&&sc2['seche']?.[r]===null);
  const secheFigFree=FIGS.some(r=>sc2['seche']?.[r]===null);
  if(!auto&&!directFree&&!secheSafeFree&&!secheFigFree){
    const annPrio=['1','2','3','4','5','6','plus','minus','full','suite','carre','yams'];
    for(const r of annPrio){if(sc2['annonce']?.[r]===null){bAnn=r;break;}}
  }
  if(bot.id==='culman'){
    // ── Stratégie Culman v2 ───────────────────────────────
    let culTarget=null,upgradeMode=false;
    culmanFallbackCell=null;
    for(let rn=1;rn<=3;rn++){
      for(let i=0;i<5;i++)if(!bKept[i])d[i]=Math.floor(Math.random()*6)+1;
      const nR=bKept.filter(k=>!k).length;
      bSok=(rn===1||nR===5);
      if(rn===1){
        if(!bAnn){if(auto)bAnn=auto;else{const t=botShouldAnnounce(d,sc2);if(t)bAnn=t;}}
        culmanFallbackCell=culmanGetFallback(sc2,bAnn,bSok);
      }
      const rl=3-rn;
      const secheAvail=ROWS.some(r=>r!=='bonus'&&r!=='diff'&&sc2['seche']?.[r]===null);
      // Vérifier cases à 100% (sauf si en mode amélioration)
      if(!upgradeMode){
        const sure=culman100(d,sc2,bAnn,bSok,rn);
        if(sure.length>0){
          const best=sure[0];
          const isSeche100=bSok&&sc2['seche']?.[best.row]===null;
          if(rl===0||isSeche100||best.row==='yams'||best.row==='suite'||best.row==='full'){
            // Poser immédiatement
            culTarget=best;
            rolls.push({d:[...d],kept:[false,false,false,false,false],rn});break;
          } else if(best.row==='carre'&&rl>0){
            // Carré → tenter yams avec le dé restant
            culTarget={col:best.col,row:'yams',ev:999,curScore:sc('yams',d)};
            upgradeMode=true;
          } else {
            // Chiffre à 100% → garder, tenter d'améliorer
            culTarget=best;upgradeMode=true;
          }
        }
      }
      // 3e lancer : vérification sèche standard
      if(rn===3){
        const bestNow=Math.max(0,...COLS.flatMap(c=>ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&canPlace(c,r,sc2,bAnn,rn,bSok)).map(r=>sc(r,d))));
        {const hasContract='123456'.split('').some(r=>(mkCnt(d)[+r]||0)>=3);
        if(secheAvail&&bestNow<20&&!bAnn&&!hasContract){d=d.map(()=>Math.floor(Math.random()*6)+1);bSok=true;}}
        rolls.push({d:[...d],kept:[false,false,false,false,false],rn});break;
      }
      // Sélection par EV (si pas en mode amélioration)
      if(!upgradeMode){
        const ev=culmanEval(d,sc2,rl,bAnn,bSok,rn);
        if(secheAvail&&!bAnn&&(ev.length===0||ev[0].ev<8)){  // seuil EV
          // EV trop bas → tout relancer pour sèche
          bKept=[false,false,false,false,false];
          rolls.push({d:[...d],kept:[...bKept],rn});
          continue;
        }
        if(ev.length>0&&(!culTarget||ev[0].ev>(culTarget.ev||0)))culTarget=ev[0];
      }
      const keep=culTarget?botKeep(d,culTarget.row):[false,false,false,false,false];
      rolls.push({d:[...d],kept:[...keep],rn});
      bKept=keep;if(keep.every(k=>k))break;
    }
  } else {
    // ── Stratégie par défaut ──
    for(let rn=1;rn<=3;rn++){
      for(let i=0;i<5;i++)if(!bKept[i])d[i]=Math.floor(Math.random()*6)+1;
      const nR=bKept.filter(k=>!k).length;
      bSok=(rn===1||nR===5);
      if(rn===1&&!bAnn){
        if(auto){bAnn=auto;}
        else{const annTarget=botShouldAnnounce(d,sc2);if(annTarget)bAnn=annTarget;}
      }
      if(rn===3){
        const sf=ROWS.some(r=>r!=='bonus'&&r!=='diff'&&sc2['seche']?.[r]===null);
        const bestNow=Math.max(0,...COLS.flatMap(col=>ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&canPlace(col,r,sc2,bAnn,rn,bSok)).map(r=>sc(r,d))));
        {const hasContract='123456'.split('').some(r=>(mkCnt(d)[+r]||0)>=3);
        if(sf&&bestNow<20&&!bAnn&&!hasContract){d=d.map(()=>Math.floor(Math.random()*6)+1);bSok=true;}}
        rolls.push({d:[...d],kept:[false,false,false,false,false],rn});break;
      }
      const pick=botPickTarget(d,sc2,bAnn,rn,bSok);
      const keep=botKeep(d,pick.target);
      rolls.push({d:[...d],kept:[...keep],rn});
      bKept=keep;if(keep.every(k=>k))break;
    }
  }
  const finalD=d,finalSok=bSok,finalAnn=bAnn;
  let ri=0;
  function showRoll(){
    if(ri>=rolls.length){setTimeout(()=>botPlace(finalD,sc2,bAnn,finalSok,bot),400);return;}
    const roll=rolls[ri++];
    dice=[...roll.d];kept=[...roll.kept];rollN=roll.rn;
    const prevKept=ri<=1?null:rolls[ri-2].kept;
    const nThrown=prevKept?prevKept.filter(k=>!k).length:5;
    secheOk=(nThrown===5);announced=finalAnn;hasRolled=true;
    aDice(nThrown);
    const drow=document.getElementById('drow');
    const ex=drow?.querySelectorAll('.die');
    for(let i=0;i<5;i++){
      const el=ex?.[i];if(!el)continue;
      const wasThrown=!prevKept||!prevKept[i];
      const cls='die'+(wasThrown?' roll':roll.kept[i]?' kept':'');
      if(wasThrown){el.className=cls.replace(' roll','');void el.offsetWidth;}
      el.className=cls;
      const face=DP[roll.d[i]]||[];
      el.querySelectorAll('.dot').forEach((d,j)=>d.className='dot'+(face.includes(j)?'':' off'));
    }
    updBadge();
    setTimeout(()=>{
      const ex2=drow?.querySelectorAll('.die');
      for(let i=0;i<5;i++){const e=ex2?.[i];if(e)e.className='die'+(roll.kept[i]?' kept':' lk');}
      renderTable();detectFx();
      if(roll.rn===1&&finalAnn)aAnnounce();
      if(Math.random()<.45)
        setCoach(p.name+tr(' : ',': ')+citation(bot.dice[Math.floor(Math.random()*bot.dice.length)]));
    },720);
    setTimeout(showRoll,1150);
  }
  showRoll();
}
function botPlace(d,sc2,ann,sok,bot){
  const p=players[cur];
  let best=botBestPlacement(d,sc2,ann,sok);
  if(!best&&ann){best={col:'annonce',row:ann,score:sc(ann,d)};}
  if(!best){
    for(const col of COLS){
      for(const row of ROWS){
        if(row==='bonus'||row==='diff')continue;
        if(!canPlace(col,row,sc2,ann,3,sok))continue;
        if(col==='seche'&&FIGS.includes(row)&&sc(row,d)===0)continue;
        best={col,row,score:sc(row,d)};break;
      }
      if(best)break;
    }
  }
  if(!best){doNext();return;}
  const{col,row,score:s}=best;
  dice=[...d];hasRolled=true;rollN=3;secheOk=sok;announced=ann;kept=[false,false,false,false,false];
  botTarget={col,row};
  renderDice(false);renderTable();
  setTimeout(()=>{
    botTarget=null;
    sc2[col][row]=s;updAll(col,sc2);
    p.lastMove={col,row,s};
    aPlace();
    hasRolled=false;renderDice(false);renderTable();
    const m=s>0?tr(`${p.name} → ${RLBL[row]} en ${CLBL[col]} (${s}pts) 🤓`,`${p.name} → ${RLBL[row]} in ${CLBL[col]} (${s} pts) 🤓`)
      :tr(`${p.name} barre ${RLBL[row]} en ${CLBL[col]} 🤓`,`${p.name} scratches ${RLBL[row]} in ${CLBL[col]} 🤓`);
    setCoach(m);
    setTimeout(()=>setCoach(p.name+tr(' : ',': ')+citation(botQuote(bot,sc2))),1000);
    setTimeout(doNext,2100);
  },700);
}
function botBestPlacement(d,sc2,ann,sok,rn=3){
  if(ann){return{col:'annonce',row:ann,score:sc(ann,d)};}
  for(const fig of ['yams','carre','suite','full','psuite']){
    if(sc(fig,d)>0){
      const col=bestColForFig(fig,sc2,sok,rn);
      if(col)return{col,row:fig,score:valeur(col,fig,d,rn)};
    }
  }
  const c=mkCnt(d);
  let bestPos=null,bestVal=-Infinity;
  let hasDirectOption=false;
  COLS.forEach(col=>{
    ROWS.forEach(row=>{
      if(row==='bonus'||row==='diff')return;
      if(!canPlace(col,row,sc2,ann,rn,sok))return;
      if(col==='seche'&&FIGS.includes(row)&&sc(row,d)===0)return;
      hasDirectOption=true;
      const s=valeur(col,row,d,rn);
      let val=botEvalPlacement(col,row,s,d,sc2);
      if(val>bestVal){bestVal=val;bestPos={col,row,score:s};}
    });
  });
  if(!hasDirectOption&&sok){
    for(const fig of FIGS){
      if(sc2['seche']?.[fig]===null){return{col:'seche',row:fig,score:0};}
    }
  }
  // Culman : utiliser la case de repli si aucune option satisfaisante
  if(culmanFallbackCell){
    const c2=mkCnt(d);
    const isBad=!bestPos||(bestPos.score===0&&!['plus','minus'].includes(bestPos.row))||
      ('23456'.includes(bestPos.row)&&(c2[+bestPos.row]||0)<3);
    if(isBad){
      const f=culmanFallbackCell;
      if(canPlace(f.col,f.row,sc2,ann,3,sok))
        return{col:f.col,row:f.row,score:sc(f.row,d)};
    }
  }
  return bestPos;
}
function botEvalPlacement(col,row,s,d,sc2){
  const cp={desc:3,asc:3,milieu:3,annonce:2,seche:2,double:1,triple:1,cadeau:1,normal:1}[col]||1;
  const c=mkCnt(d);
  if(FIGS.includes(row)){
    if(s>0){const w={yams:50,carre:30,suite:25,full:18,psuite:16,brelan:14,paire:8}[row];return s*cp+w*cp;}
    const totalFree=COLS.reduce((a,c2)=>a+ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&sc2[c2][r]===null).length,0);
    if(row==='yams'&&totalFree<10)return -10;
    return-({yams:60,carre:40,suite:50,full:25,psuite:30,brelan:20,paire:10}[row])*cp;
  }
  if('23456'.includes(row)){
    const nD=c[+row]||0;
    if(nD>=3){
      let val=s*cp;
      const proj=bonusProj(col,sc2,row,s)*60/seuilBonus(col);
      if(proj>=60)val+=30*cp;
      else if(proj>=54)val+=24*cp;
      else if(proj>=48)val+=16*cp;
      else if(proj>=42)val+=10*cp;
      else val+=5*cp;
      return val;
    }
    if(nD===2){
      if(col==='desc'||col==='asc'){const bR=bonusReach(col,sc2);if(bR)return s*0.05*cp;return s*0.3*cp;}
      return s*0.4*cp;
    }
    if(col==='desc'||col==='asc')return s*0.02;
    return s*0.08*cp;
  }
  if(row==='1'){
    const nD=c[1]||0;
    if(nD>=4){
      let val=s*cp;
      const proj=bonusProj(col,sc2,row,s)*60/seuilBonus(col);
      if(proj>=60)val+=30*cp;
      else if(proj>=54)val+=24*cp;
      else if(proj>=48)val+=16*cp;
      else if(proj>=42)val+=10*cp;
      else val+=5*cp;
      return val;
    }
    let ob=0,mn=0;
    '23456'.split('').forEach(r=>{const v=sc2[col][r];if(typeof v==='number'){ob+=v;mn+=NM[r]*seuilBonus(col)/60;}});
    const onTrack=(ob-mn)>=0;
    return onTrack?s*1.2*cp:s*0.4*cp;
  }
  if(row==='plus'){
    if(s===0)return -200;
    const totalFree=COLS.reduce((a,c2)=>a+ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&sc2[c2][r]===null).length,0);
    if(col==='normal'&&totalFree>10)return -5;
    return s*0.7*cp;
  }
  if(row==='minus'){
    if(s===0)return -200;
    const totalFree=COLS.reduce((a,c2)=>a+ROWS.filter(r=>r!=='bonus'&&r!=='diff'&&sc2[c2][r]===null).length,0);
    if(col==='normal'&&totalFree>10)return -5;
    return Math.max(0,35-s)*cp;
  }
  return s*cp;
}

// ══ BADGES ═══════════════════════════════════════════════
function loadBadgeData(){try{return JSON.parse(localStorage.getItem(BADGE_KEY))||{obtained:[]};}catch{return{obtained:[]};}}
function saveBadgeData(d){try{localStorage.setItem(BADGE_KEY,JSON.stringify(d));}catch(e){}}
function hasBadge(id){return loadBadgeData().obtained.includes(id);}
function loadStats(){try{return JSON.parse(localStorage.getItem(STATS_KEY))||{partiesJouees:0};}catch{return{partiesJouees:0};}}
function saveStats(s){try{localStorage.setItem(STATS_KEY,JSON.stringify(s));}catch(e){}}

let _toastQueue=[],_toastBusy=false;
function showBadgeToast(badge){
  _toastQueue.push(badge);
  if(!_toastBusy)_processToast();
}
function _processToast(){
  if(!_toastQueue.length){_toastBusy=false;return;}
  _toastBusy=true;
  if(document.body.classList.contains('av-jeu-on')){setTimeout(_processToast,1000);return;} // pas par-dessus un mini-jeu ou la case oubliée
  const b=_toastQueue.shift();
  const el=document.getElementById('badge-toast');
  if(!el){_toastBusy=false;return;}
  el.querySelector('.bt-em').textContent=b.em;
  el.querySelector('.bt-name').textContent=b.name+(b.count>1?' ×'+b.count:'');
  el.querySelector('.bt-label').textContent=b.isNew?tr('Badge débloqué !','Badge unlocked!'):tr('À nouveau !','Again!');
  el.classList.add('show');
  setTimeout(()=>{el.classList.remove('show');setTimeout(_processToast,450);},2600);
}

function checkBadges(humanSc,score,beatenBots){
  const data=loadBadgeData();
  const stats=loadStats();
  stats.partiesJouees=(stats.partiesJouees||0)+1;
  saveStats(stats);
  const gp=stats.partiesJouees;
  const newBadges=[];
  data.counts=data.counts||{};
  const award=(id)=>{
    if(!data.obtained.includes(id)){
      data.obtained.push(id);data.counts[id]=1;
      newBadges.push({id,count:1,isNew:true});
    }else{
      data.counts[id]=(data.counts[id]||1)+1;
      newBadges.push({id,count:data.counts[id],isNew:false});
    }
  };

  // Régularité
  if(!data.obtained.includes('premiere'))award('premiere');
  [{id:'r10',n:10},{id:'r20',n:20},{id:'r30',n:30},{id:'r40',n:40},{id:'r50',n:50},{id:'r60',n:60}]
    .forEach(m=>{if(gp===m.n)award(m.id);});

  // Performance
  const scale=COLS.length/FULL_COLS.length;
  if(score>1250*scale)award('yams_master');
  // Badges "ratés" réservés aux joueurs rodés : sinon ils tombent sur quasi toutes
  // les premières parties et accueillent le débutant par un constat d'échec.
  if(gp>=5&&score<800*scale)award('pojuste');
  const yamsCount=COLS.reduce((a,c)=>{const v=humanSc[c]['yams'];return a+(typeof v==='number'&&v>0?1:0);},0);
  if(yamsCount>=3)award('bol');
  if(gameEvents.boumbacar)award('boumbacar');
  if(gameEvents.yams_seche)award('yams_seche');

  // Technique
  const figs=['full','suite','carre'];
  if(gp>=5&&COLS.every(c=>!(humanSc[c]['bonus']>0)))award('brasgueille');
  if(COLS.every(c=>figs.every(f=>humanSc[c][f]!=='X')))award('propre');
  if(COLS.some(c=>humanSc[c]['bonus']>0))award('bonus30');
  if(COLS.some(c=>humanSc[c]['bonus']>0&&figs.every(f=>humanSc[c][f]!=='X')))award('col_parfaite');
  // Minimum 3 colonnes : sinon une seule suite ou un seul bonus suffit à décrocher
  // un badge dont le libellé promet toutes les colonnes.
  if(COLS.length>=3&&COLS.every(c=>{const v=humanSc[c]['suite'];return typeof v==='number'&&v>0;}))award('suite_ideas');
  if(COLS.length>=3&&COLS.every(c=>humanSc[c]['bonus']>0))award('madame');
  if(gameEvents.seum_master)award('seum_master');

  // Bots
  const botMap={culman:'beat_culman'};
  beatenBots.forEach(botId=>{if(botMap[botId])award(botMap[botId]);});

  saveBadgeData(data);
  newBadges.forEach(({id,count,isNew})=>{
    const b=BADGES.find(x=>x.id===id);
    if(b)_toastQueue.push({...b,count,isNew});
  });
  if(!_toastBusy)_processToast();
  return newBadges;
}

function showBadges(){
  const data=loadBadgeData();
  const stats=loadStats();
  const gp=stats.partiesJouees||0;
  const cats=[
    {id:'regularite',label:tr('Régularité','Consistency')},
    {id:'performance',label:'Performance'},
    {id:'technique',label:'Technique'},
    {id:'bots',label:tr('Tableau de chasse','Trophy wall')},
  ];
  // Régularité : afficher un seul badge évolutif
  const regLevels=[{id:'r10',em:'⚀',n:10},{id:'r20',em:'⚁',n:20},{id:'r30',em:'⚂',n:30},
    {id:'r40',em:'⚃',n:40},{id:'r50',em:'⚄',n:50},{id:'r60',em:'⚅',n:60}];
  const regCurrent=regLevels.slice().reverse().find(l=>gp>=l.n);
  const regNext=regLevels.find(l=>gp<l.n);
  const regHtml=`<div class="badge-item${regCurrent?' on':''}">
    <span class="badge-em">${regCurrent?regCurrent.em:'⚀'}</span>
    <span class="badge-name">${regCurrent?BADGES.find(b=>b.id===regCurrent.id).name:BADGES.find(b=>b.id==='r10').name}</span>
    <span class="badge-desc">${regCurrent?gp+tr(' parties jouées',' games played'):tr(`${regNext?regNext.n:10} parties pour débloquer`,`${regNext?regNext.n:10} games to unlock`)}</span>
  </div>`;

  const regIds=new Set(regLevels.map(l=>l.id));
  const tile=b=>{
    const got=data.obtained.includes(b.id);
    const cnt=data.counts?.[b.id]||0;
    return`<div class="badge-item${got?' on':''}">
      <span class="badge-em">${b.em}</span>
      <span class="badge-name">${b.name}${cnt>1?`<span class="badge-count"> ×${cnt}</span>`:''}</span>
      <span class="badge-desc">${b.desc}</span>
    </div>`;
  };
  let html='';
  cats.forEach(cat=>{
    html+=`<div class="badge-cat"><div class="badge-cat-label">${cat.label}</div><div class="badge-grid">`;
    if(cat.id==='regularite'){
      // badge évolutif des paliers 10 à 60, puis les badges de régularité hors paliers
      html+=regHtml+BADGES.filter(b=>b.cat==='regularite'&&!regIds.has(b.id)).map(tile).join('');
    }else{
      html+=BADGES.filter(b=>b.cat===cat.id).map(tile).join('');
    }
    html+='</div></div>';
  });
  document.getElementById('sb-list').innerHTML=html;
  show('sb');
}

// ══ HIGHSCORES ═══════════════════════════════════════════
const T_CHARGE=tr('Chargement…','Loading…');
const T_AUCUN=tr('Aucun score pour cette période.','No scores for this period.');
const T_ERREUR=tr('Erreur de chargement.','Could not load.');
const LB_COLS_KEY='yams_lb_cols';
let lbCols=+(localStorage.getItem(LB_COLS_KEY))||localColsVariant||1;
let lbScope='all',lbPeriodIdx=null;
function colsSelectorHTML(){
  return`<div class="cols-selector">
    <button class="cols-dot c1${lbCols===1?' on':''}" id="lbc1" onclick="setLbCols(1)">1</button>
    <button class="cols-dot c3${lbCols===3?' on':''}" id="lbc3" onclick="setLbCols(3)">3</button>
    <button class="cols-dot c5${lbCols===5?' on':''}" id="lbc5" onclick="setLbCols(5)">5</button>
  </div>`;
}
function setLbCols(n){
  lbCols=n;
  localStorage.setItem(LB_COLS_KEY,n);
  [1,3,5].forEach(c=>document.getElementById('lbc'+c)?.classList.toggle('on',c===n));
  if(document.getElementById('sh-tab-local')?.classList.contains('on'))renderLocalHSList();
  else loadGlobalLB(lbScope,lbPeriodIdx);
}
const HS_KEY='yams_hs';
function loadHS(){try{return(JSON.parse(localStorage.getItem(HS_KEY))||[]).map(e=>({...e,score:e.score??e.pts??0}));}catch{return[];}}
function saveHS(name,score,grid){
  const hs=loadHS();
  const d=new Date();
  const date=d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'2-digit'});
  hs.push({name,score,date,grid:grid||null});
  hs.sort((a,b)=>b.score-a.score);
  hs.splice(10);
  localStorage.setItem(HS_KEY,JSON.stringify(hs));
}
function isNewRecord(score){
  const hs=loadHS();
  return hs.length<10||score>hs[hs.length-1].score;
}
function showHS(){showLeaderboard();show('sh');}
function showLocalHS(){
  document.getElementById('sh-tab-local').classList.add('on');
  document.getElementById('sh-tab-board').classList.remove('on');
  document.getElementById('sh-tab-defi')?.classList.remove('on');
  document.getElementById('sh-clear').style.display='';
  document.getElementById('sh-list').innerHTML=colsSelectorHTML()+'<div id="sh-local-list"></div>';
  renderLocalHSList();
}
let localHSEntries=[];
function renderLocalHSList(){
  localHSEntries=loadHS().filter(e=>(Object.keys(e.grid||{}).length||1)===lbCols);
  const medals=['🥇','🥈','🥉'];
  const rows=localHSEntries.length===0
    ?'<div class="sh-empty">'+tr('Aucun record pour l\'instant.<br>Lance une partie !','No records yet.<br>Play a game!')+'</div>'
    :localHSEntries.map((e,i)=>`
      <div class="sh-row${i===0?' gold':''}">
        <span class="sh-rank">${medals[i]||i+1}</span>
        <span class="sh-name">${e.name}</span>
        <span class="sh-pts">${e.score} pts</span>
        <span class="sh-date">${e.date}</span>
        ${e.grid?`<button class="sh-grid-btn" onclick="showRecordGrid(${i})">${icone('grille',13)}</button>`:''}
      </div>`).join('');
  document.getElementById('sh-local-list').innerHTML=rows;
}
function showRecordGrid(i){
  const e=localHSEntries[i];if(!e||!e.grid)return;
  document.getElementById('mg-name').textContent=e.name;
  document.getElementById('mg-meta').textContent=e.date+' · '+e.score+' pts';
  document.getElementById('mg-tbl').innerHTML=renderGridHTML(e.grid);
  document.getElementById('mg').classList.add('on');
}
function fmtDate(iso){
  if(!iso)return'·';
  return new Date(iso).toLocaleDateString(LOCALE,{day:'2-digit',month:'2-digit',year:'2-digit',timeZone:'Europe/Paris'});
}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
// Premiers scores en base : les frises de périodes remontent jusque-là.
const SCORES_DEBUT=new Date(2026,4,14);
const DEFI_DEBUT='2026-05-16';
function getMonths(){
  const MONTHS=EN?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    :['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
  const paris=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}));
  const offset=new Date().getTime()-new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})).getTime();
  const n=(paris.getFullYear()-SCORES_DEBUT.getFullYear())*12+paris.getMonth()-SCORES_DEBUT.getMonth();
  const result=[];
  for(let i=n;i>=0;i--){
    const y=paris.getFullYear(),m=paris.getMonth()-i;
    const start=new Date(y,m,1,0,0,0),end=new Date(y,m+1,1,0,0,0);
    // L'année n'apparaît que pour les mois d'une autre année que l'actuelle
    const an=start.getFullYear()!==paris.getFullYear()?' '+String(start.getFullYear()).slice(2):'';
    result.push({label:MONTHS[start.getMonth()]+an,startISO:new Date(start.getTime()+offset).toISOString(),endISO:new Date(end.getTime()+offset).toISOString(),isCurrent:i===0});
  }
  return result;
}
// Jour et mois en chiffres : 13/11 en français, 11/13 en anglais
function jourMois(d){return EN?`${d.getMonth()+1}/${d.getDate()}`:`${d.getDate()}/${d.getMonth()+1}`;}
function getWeeks(){
  const paris=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}));
  const offset=new Date().getTime()-new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})).getTime();
  const day=paris.getDay();
  const mon=new Date(paris);mon.setDate(paris.getDate()+(day===0?-6:1-day));mon.setHours(0,0,0,0);
  const n=Math.floor((mon-SCORES_DEBUT)/(7*864e5))+1;
  const result=[];
  for(let i=n;i>=0;i--){
    const start=new Date(mon);start.setDate(mon.getDate()-i*7);
    const end=new Date(start);end.setDate(start.getDate()+7);
    const label=jourMois(start);
    result.push({label,startISO:new Date(start.getTime()+offset).toISOString(),endISO:new Date(end.getTime()+offset).toISOString(),isCurrent:i===0});
  }
  return result;
}
let boardEntries=[];
function showLeaderboard(){
  document.getElementById('sh-tab-local').classList.remove('on');
  document.getElementById('sh-tab-board').classList.add('on');
  document.getElementById('sh-tab-defi')?.classList.remove('on');
  document.getElementById('sh-clear').style.display='none';
  lbScope='week';lbPeriodIdx=null;
  document.getElementById('sh-list').innerHTML=colsSelectorHTML()+`
    <div class="sh-subtabs">
      <button class="sh-subtab" id="sh-sub-all" onclick="loadGlobalLB('all')">${tr('Depuis toujours','All time')}</button>
      <button class="sh-subtab" id="sh-sub-month" onclick="loadGlobalLB('month')">${tr('Du mois','This month')}</button>
      <button class="sh-subtab on" id="sh-sub-week" onclick="loadGlobalLB('week')">${tr('De la semaine','This week')}</button>
    </div>
    <div id="sh-board-list"><div class="sh-empty">${T_CHARGE}</div></div>`;
  loadGlobalLB('week');
}
async function loadGlobalLB(scope,periodIdx=null){
  lbScope=scope;lbPeriodIdx=periodIdx;
  document.getElementById('sh-sub-all')?.classList.toggle('on',scope==='all');
  document.getElementById('sh-sub-month')?.classList.toggle('on',scope==='month');
  document.getElementById('sh-sub-week')?.classList.toggle('on',scope==='week');
  if(scope==='all'){
    document.getElementById('sh-board-list').innerHTML='<div class="sh-empty">'+T_CHARGE+'</div>';
    try{
      const r=await fetch(`${SB_URL}/scores?select=pseudo,score,created_at,grid&order=score.desc&limit=60`,{headers:SB_HDR});
      let entries=r.ok?await r.json():[];
      entries=entries.filter(e=>(Object.keys(e.grid||{}).length||1)===lbCols).slice(0,20);
      boardEntries=entries;
      const medals=['🥇','🥈','🥉'];
      document.getElementById('sh-board-list').innerHTML=boardEntries.length
        ?boardEntries.map((e,i)=>`
          <div class="sh-row${i===0?' gold':''}">
            <span class="sh-rank">${medals[i]||i+1}</span>
            <span class="sh-name">${escapeHtml(e.pseudo)}</span>
            <span class="sh-pts">${e.score} pts</span>
            <span class="sh-date">${fmtDate(e.created_at)}</span>
            ${e.grid?`<button class="sh-grid-btn" onclick="showBoardGrid(${i})">${icone('grille',13)}</button>`:''}
          </div>`).join('')
        :'<div class="sh-empty">'+T_AUCUN+'</div>';
    }catch(e){document.getElementById('sh-board-list').innerHTML='<div class="sh-empty">'+T_ERREUR+'</div>';}
    return;
  }
  const periods=scope==='month'?getMonths():getWeeks();
  const selIdx=periodIdx!==null?parseInt(periodIdx):periods.length-1;
  const sel=periods[selIdx]||periods[periods.length-1];
  const histHTML=periods.map((p,i)=>`
    <div class="dhist-day${i===selIdx?' dhist-selected':''}${p.isCurrent?' dhist-today':''}" onclick="loadGlobalLB('${scope}',${i})">
      <span class="dhist-label">${p.label}</span>
    </div>`).join('');
  // La frise est reconstruite à chaque choix de période : on garde sa position de défilement
  const avant=document.getElementById('sh-period-hist');
  const defil=avant&&avant.dataset.scope===scope?avant.scrollLeft:null;
  document.getElementById('sh-board-list').innerHTML=`
    <div class="dhist defil" id="sh-period-hist" data-scope="${scope}">${histHTML}</div>
    <div id="sh-lb-rows" style="margin-top:12px"><div class="sh-empty">${T_CHARGE}</div></div>`;
  friseDefilante(document.getElementById('sh-period-hist'),defil);
  try{
    const url=`${SB_URL}/scores?select=pseudo,score,created_at,grid&created_at=gte.${encodeURIComponent(sel.startISO)}&created_at=lt.${encodeURIComponent(sel.endISO)}&order=score.desc&limit=200`;
    const r=await fetch(url,{headers:SB_HDR});
    let entries=r.ok?await r.json():[];
    entries=entries.filter(e=>(Object.keys(e.grid||{}).length||1)===lbCols);
    const byPseudo={};
    entries.forEach(e=>{const k=e.pseudo.trim().toLowerCase();if(!byPseudo[k]||e.score>byPseudo[k].score)byPseudo[k]=e;});
    entries=Object.values(byPseudo).sort((a,b)=>b.score-a.score).slice(0,20);
    boardEntries=entries;
    const medals=['🥇','🥈','🥉'];
    const rowsEl=document.getElementById('sh-lb-rows');
    if(rowsEl)rowsEl.innerHTML=entries.length
      ?entries.map((e,i)=>`
        <div class="sh-row${i===0?' gold':''}">
          <span class="sh-rank">${medals[i]||i+1}</span>
          <span class="sh-name">${escapeHtml(e.pseudo)}</span>
          <span class="sh-pts">${e.score} pts</span>
          <span class="sh-date">${fmtDate(e.created_at)}</span>
          ${e.grid?`<button class="sh-grid-btn" onclick="showBoardGrid(${i})">${icone('grille',13)}</button>`:''}
        </div>`).join('')
      :'<div class="sh-empty">'+T_AUCUN+'</div>';
  }catch(e){const el=document.getElementById('sh-lb-rows');if(el)el.innerHTML='<div class="sh-empty">'+T_ERREUR+'</div>';}
}
function showDefiTab(){
  _lbPrefix='sh-d';
  document.getElementById('sh-tab-local').classList.remove('on');
  document.getElementById('sh-tab-board').classList.remove('on');
  document.getElementById('sh-tab-defi')?.classList.add('on');
  document.getElementById('sh-clear').style.display='none';
  document.getElementById('sh-list').innerHTML=`
    <div class="sd-myscore">${tr('Mon score : ','My score: ')}<strong id="sh-d-my-score">·</strong><span id="sh-d-date" style="margin-left:8px;color:var(--mu);font-size:12px;font-weight:400"></span></div>
    <div class="sd-mode" id="sh-d-mode"></div>
    <div class="dhist" id="sh-d-history"></div>
    <div class="lb-duo" id="sh-d-duo"><div class="lb-col" id="sh-d-col-defi"><div id="sh-d-list"><div class="sh-empty">${T_CHARGE}</div></div></div><div class="lb-col lb-jeu" id="sh-d-col-jeu" hidden></div></div>`;
  loadDailyLB(getDailyDateStr());
}
function showBoardGrid(i){
  const e=boardEntries[i];if(!e||!e.grid)return;
  document.getElementById('mg-name').textContent=e.pseudo;
  document.getElementById('mg-meta').textContent=fmtDate(e.created_at)+' · '+e.score+' pts';
  document.getElementById('mg-tbl').innerHTML=renderGridHTML(e.grid);
  document.getElementById('mg').classList.add('on');
}
// Une grille enregistrée porte ses propres colonnes et lignes, qui ne sont pas forcément
// celles de la partie en cours (Défi à Milieu ou Double, petite et grande suite). On
// bascule le temps du rendu sur celles de la grille, puis on restaure.
const TOUTES_LIGNES=['1','2','3','4','5','6','bonus','plus','minus','diff','paire','brelan','full','psuite','suite','carre','yams'];
function renderGridHTML(sc2){
  const avant={cols:COLS,rows:ROWS};
  COLS=ORDRE_COLS.filter(c=>sc2[c]);
  const cles=Object.keys(sc2[COLS[0]]||{});
  setRows(TOUTES_LIGNES.filter(r=>cles.includes(r)));
  try{return grilleHTML(sc2);}
  finally{COLS=avant.cols;setRows(avant.rows);}
}
function grilleHTML(sc2){
  let h='<thead><tr><th class="cl"></th>';
  COLS.forEach(c=>h+=`<th class="cc"><span class="cname">${CLBL[c]}</span></th>`);
  h+='</tr></thead><tbody>';
  ROWS.forEach(row=>{
    const sep=(row==='plus'||row===(ROWS.includes('paire')?'paire':'full'))?' sep':'';
    const rnLbl2='123456'.includes(row)?row:RLBL[row];
    h+=`<tr class="${sep}"><td class="cl"><span class="rn">${rnLbl2}</span></td>`;
    COLS.forEach(col=>{
      const v=sc2[col][row];
      let cell;
      if(row==='bonus')cell=v!==null?`<span class="cell ${v>0?'vf':'vx'}">${v>0?'+'+v:'0'}</span>`:`<span class="cell vbonus">${numTot(col,sc2)}/${seuilBonus(col)}</span>`;
      else if(row==='diff')cell=v!==null?`<span class="cell ${v>=0?'vf':'vx'}">${v>=0?'+'+v:v}</span>`:`<span class="cell ve">·</span>`;
      else cell=v!==null?`<span class="cell ${v==='X'||v===0?'vx':'vf'}">${v==='X'||v===0?'✕':v}</span>`:`<span class="cell ve">·</span>`;
      h+=`<td>${cell}</td>`;
    });
    h+='</tr>';
    if(row==='6'){
      h+='<tr class="rnt"><th class="cl" scope="row"><span class="rn">Total</span></th>';
      COLS.forEach(col=>h+=`<td><div class="cnt"><span class="cntd">${numTot(col,sc2)}</span></div></td>`);
      h+='</tr>';
    }
  });
  h+=`<tr class="rtot"><td class="cl"><span class="rn" style="font-weight:700">Score</span></td>`;
  COLS.forEach(c=>h+=`<td><span class="ctot">${colTot(c,sc2)}</span></td>`);
  h+=`</tr><tr class="rgr"><td class="cl" colspan="${COLS.length+1}">`;
  h+=`<span style="font-size:10px;color:var(--mu)">${tr('Total : ','Total: ')}</span><span class="cgr">${grandTot(sc2)} pts</span></td></tr>`;
  h+='</tbody>';return h;
}
function clearHS(){
  if(!confirm(tr('Effacer tous les records ?','Clear all records?')))return;
  localStorage.removeItem(HS_KEY);
  showHS();
}

// ══ LEADERBOARD SUBMIT ═══════════════════════════════════
let _submitIdx=0;
function showSubmitModal(idx=0){
  const sub=window._allSubmits?window._allSubmits[idx]:pendingSubmit;
  if(!sub)return;
  _submitIdx=idx;pendingSubmit=sub;
  document.getElementById('ms-pseudo').value=sub.name;
  document.getElementById('ms-err').textContent='';
  document.getElementById('ms-submit').disabled=false;
  document.getElementById('ms-submit').textContent=tr('Publier','Post');
  document.getElementById('ms').classList.add('on');
}
async function doSubmitScore(){
  if(!pendingSubmit)return;
  const btn=document.getElementById('ms-submit');
  const pseudo=document.getElementById('ms-pseudo').value.trim()||tr('Anonyme','Anonymous');
  btn.disabled=true;btn.textContent='…';
  const ok=await submitToLeaderboard(pseudo,pendingSubmit.score,pendingSubmit.date,pendingSubmit.grid,pendingSubmit.opponents,pendingSubmit.duration_s);
  btn.disabled=false;btn.textContent=tr('Publier','Post');
  if(ok){
    document.getElementById('ms').classList.remove('on');
    localStorage.setItem(PLAYER_NAME_KEY,pseudo);
    const multiBtn=document.getElementById(`se-submit-${_submitIdx}`);
    if(multiBtn){multiBtn.innerHTML=icone('valide',13)+tr(' Publié !',' Posted!');multiBtn.disabled=true;}
    else{document.getElementById('se-submit').style.display='none';}
    pendingSubmit=null;
    // Partie solo : la carte prend le relais (rang de la semaine et partage).
    const carteSolo=document.getElementById('se-solo');
    if(carteSolo&&carteSolo.style.display!=='none'){await onSoloPublished(pseudo);return;}
    if(!window._allSubmits)document.getElementById('erecord').innerHTML='<div class="erecord">'+icone('valide',13)+tr(' Score publié !',' Score posted!')+'</div>';
  }else{
    document.getElementById('ms-err').textContent=tr('Erreur de connexion. Réessaie.','Connection error. Try again.');
  }
}

// ══ DAILY MODE ═══════════════════════════════════════════
function mulberry32(seed){
  let s=seed;
  return function(){
    s|=0;s=s+0x6D2B79F5|0;
    let t=Math.imul(s^s>>>15,1|s);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return((t^t>>>14)>>>0)/4294967296;
  };
}
// Hors production, ?jour=AAAA-MM-JJ simule une autre date pour tester le Défi.
function jourDuDefi(){
  if(!/(^|\.)monyams\.app$/.test(location.hostname)){
    const j=new URLSearchParams(location.search).get('jour');
    const d=j&&/^\d{4}-\d{2}-\d{2}$/.test(j)?new Date(j+'T12:00:00'):null;
    if(d&&!isNaN(d))return d;
  }
  return new Date();
}
function getDailyDateStr(){
  const d=jourDuDefi();
  return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function getDailySeed(){
  const d=jourDuDefi();
  return parseInt(`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`);
}
function getSeedForDate(dateStr){
  const[y,m,d]=dateStr.split('-');
  return parseInt(`${y}${m}${d}`);
}
const DAILY_VARIANTS_LAUNCH_DATE='2026-06-13';
function getDailyVariantForDate(dateStr){
  // Décembre : le Défi du jour est la variante de la case du calendrier (avent-regles.js)
  const av=aventVariante(dateStr);if(av)return av;
  if(dateStr<DAILY_VARIANTS_LAUNCH_DATE)return DAILY_VARIANTS[DAILY_VARIANTS.length-1];
  if(dateStr<DAILY_ROTATION_START)return DAILY_VARIANTS[getSeedForDate(dateStr)%DAILY_VARIANTS.length];
  const j=Math.round((Date.parse(dateStr+'T12:00:00Z')-Date.parse(DAILY_ROTATION_START+'T12:00:00Z'))/864e5);
  return DAILY_ROTATION[j%DAILY_ROTATION.length];
}
function updateDailyDesc(){
  const v=getDailyVariant(),nv=nouveautes(v);
  const t=document.getElementById('daily-desc-tagline'),s=document.getElementById('daily-desc-sub');
  // Décembre : le badge « Noël » est posé sur l'onglet Défi (demande de Clément), pas dans le titre
  const mn=document.getElementById('mt-noel');if(mn)mn.hidden=!v.avent;
  const badge=!v.avent&&nv.length&&getDailyDateStr()<NOUVEAU_JUSQUAU?' <span class="badge-new">new</span>':'';
  // Le badge reste collé au dernier mot du nom, sinon il passe seul à la ligne en 320 px
  const mots=v.name.split(' '),fin=mots.pop();
  if(t)t.innerHTML=`${tr('Défi du jour : ','Daily Challenge: ')}${[...mots,''].join(' ')}<span style="white-space:nowrap">${fin}${badge}</span>`;
  // Décembre : une frise des 25 cases du calendrier, la case du jour allumée en doré
  const jd=/^2026-12-(\d\d)$/.exec(getDailyDateStr()),nj=jd?+jd[1]:0;
  let fr=document.getElementById('daily-frise');
  if(nj>=1&&nj<=24&&t){
    if(!fr){fr=document.createElement('button');fr.type='button';fr.id='daily-frise';fr.className='daily-frise';t.parentNode.insertBefore(fr,t);}
    fr.hidden=false;fr.onclick=()=>{if(typeof ouvrirAvent==='function')ouvrirAvent(nj);};
    fr.setAttribute('aria-label',tr(`Calendrier de l'avent, case ${nj}`,`Advent calendar, door ${nj}`));
    fr.innerHTML=Array.from({length:24},(_,i)=>`<span class="${i+1===nj?'on':i+1<nj?'passe':''}">${i+1===nj?nj:''}</span>`).join('');
  }else if(fr)fr.hidden=true;
  // Variante inédite : l'explication de la nouveauté remplace la description, qui ne
  // faisait que répéter la liste des colonnes.
  // Variante du calendrier : sa règle seule, la frise dit déjà de quelle case il s'agit
  if(s&&v.avent){s.innerHTML=aventResume(v.avent);return;}
  // Les colonnes une seule fois, en symboles ; l'explication des nouveautés passe devant
  const cols=`${colsSymboles(v.cols)}${nv.includes('suites')?'':lignesTexte(v)}.`;
  if(s)s.innerHTML=(nv.length?`<span class="daily-nouv">${nv.map(k=>NOUVEAUTES[k]).join(' ')}</span> `:'')
    +cols+' '+tr('Mêmes dés pour tous, seuls tes choix font la différence !','Same dice for everyone: only your choices make the difference!');
}
// Série = jours consécutifs où un score a été PUBLIÉ (pas seulement joué).
// La limite couvre largement toute série réaliste.
async function computeDailyStreak(pseudo){
  if(!pseudo)return 0;
  try{
    const r=await fetch(`${SB_URL}/daily_scores?select=date&pseudo=eq.${encodeURIComponent(pseudo)}&order=date.desc&limit=400`,{headers:SB_HDR});
    const rows=await r.json();
    if(!Array.isArray(rows)||!rows.length)return 0;
    const dates=new Set(rows.map(r=>r.date));
    const today=getDailyDateStr();
    let d=new Date();
    if(!dates.has(today))d.setDate(d.getDate()-1);
    let streak=0;
    for(let i=0;i<400;i++){
      const s=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      if(dates.has(s)){streak++;d.setDate(d.getDate()-1);}else break;
    }
    return streak;
  }catch(e){return 0;}
}
async function loadDailyStreak(pseudo){
  const streak=await computeDailyStreak(pseudo);
  const el=document.getElementById('daily-streak');
  const val=document.getElementById('daily-streak-val');
  if(el&&val&&streak>0){val.textContent=streak;el.style.display='';}
  return streak;
}
// Rang du jour : nombre de scores strictement supérieurs, plus un.
async function getDailyRank(dateStr,score){
  try{
    const hdr={...SB_HDR,'Prefer':'count=exact'};
    const[totalR,betterR]=await Promise.all([
      fetch(`${SB_URL}/daily_scores?select=pseudo&date=eq.${dateStr}`,{method:'HEAD',headers:hdr}),
      fetch(`${SB_URL}/daily_scores?select=pseudo&date=eq.${dateStr}&score=gt.${score}`,{method:'HEAD',headers:hdr}),
    ]);
    const total=+totalR.headers.get('content-range').split('/')[1];
    const better=+betterR.headers.get('content-range').split('/')[1];
    if(!isFinite(total)||!isFinite(better))return null;
    return{rank:better+1,total};
  }catch(e){return null;}
}
function loadDailyState(){try{return JSON.parse(localStorage.getItem(DAILY_KEY));}catch{return null;}}
function saveDailyState(obj){try{localStorage.setItem(DAILY_KEY,JSON.stringify(obj));}catch(e){}}
function saveDailyGame(){
  if(!isDailyMode||over)return;
  try{
    localStorage.setItem(DAILY_SAVE_KEY,JSON.stringify({
      date:getDailyDateStr(),dailyTurnIndex,dailyTurnPool:[...dailyTurnPool],
      players:players.map(p=>({name:p.name,sc:p.sc,lastMove:p.lastMove})),
      cur,rollN,dice:[...dice],kept:[...kept],hasRolled,secheOk,announced,coachOn,
      avent:aventSauvegarde(),debut:gameStartTime
    }));
  }catch(e){}
}
function loadDailyGame(){
  try{
    const s=JSON.parse(localStorage.getItem(DAILY_SAVE_KEY));
    if(!s||s.date!==getDailyDateStr())return false;
    const ds=loadDailyState();
    if(ds&&ds.date===s.date&&ds.played)return false;
    const rng=mulberry32(getDailySeed());
    for(let i=0;i<s.dailyTurnIndex*15;i++)rng();
    isDailyMode=true;seededRng=rng;
    const variant=getDailyVariant();
    COLS=[...variant.cols];
    setRows(lignesVariante(variant));
    dailyTurnIndex=s.dailyTurnIndex;dailyTurnPool=s.dailyTurnPool;
    players=s.players.map(p=>({name:p.name,sc:p.sc,isBot:false,bot:null,lastMove:p.lastMove}));
    cur=s.cur;over=false;rollN=s.rollN;dice=s.dice;kept=s.kept;
    hasRolled=s.hasRolled;secheOk=s.secheOk;announced=s.announced;coachOn=s.coachOn;
    // Sans l'heure de début, un Défi repris publiait une durée comptée depuis 1970
    gameStartTime=s.debut||Date.now();
    mode='solo';aventLierDefi(false);return true;
  }catch(e){localStorage.removeItem(DAILY_SAVE_KEY);return false;}
}
function _restoreDailyUI(){
  buildTabs();show('sg');
  const dn=document.getElementById('dname');if(dn)dn.textContent=players[cur].name;
  const br=document.getElementById('broll');
  br.disabled=rollN>=maxLancers()&&!bonusPossible();
  br.innerHTML=rollBtnLabel();
  updBadge();updTabs();renderDice(false);renderTable();
  if(hasRolled&&coachOn)setCoach(coachMsg());
  else setCoach(msgATonTour());
}
function launchDaily(){
  feuilleMode=false;document.body.classList.remove('feuille');
  const dateStr=getDailyDateStr();
  const ds=loadDailyState();
  if(ds&&ds.date===dateStr&&ds.played){showHS();showDefiTab();return;}
  if(loadDailyGame()){_restoreDailyUI();return;}
  isDailyMode=true;
  const variant=getDailyVariant();
  COLS=[...variant.cols];
  setRows(lignesVariante(variant));
  gameStartTime=Date.now();
  const _dailyName=document.getElementById('dname-daily')?.value.trim()||localStorage.getItem(PLAYER_NAME_KEY)||localStorage.getItem(DAILY_PSEUDO_KEY)||null;
  trackEvent('game_start','daily',1,_dailyName,null,null,COLS.length);
  seededRng=mulberry32(getDailySeed());
  dailyTurnPool=[];dailyTurnIndex=0;
  mode='solo';coachOn=false;
  const savedPseudo=document.getElementById('dname-daily')?.value.trim()||localStorage.getItem(PLAYER_NAME_KEY)||localStorage.getItem(DAILY_PSEUDO_KEY)||'';
  gameEvents={boumbacar:false,yams_seche:false,seum_master:false};
  over=false;cur=0;
  players=[{name:savedPseudo||NOM_DEFAUT,sc:mkSc(),isBot:false,bot:null,lastMove:null}];
  localStorage.removeItem(SAVE_KEY);
  aventLierDefi(true);
  buildTabs();show('sg');startTurn();
  // Variante inédite : on rappelle la règle au premier tour, le coach étant coupé en Défi.
  const nv=nouveautes(variant);
  if(nv.length)setTimeout(()=>tipApresRegles(nv.map(k=>NOUVEAUTES[k]).join(' ')),500);
  else if(variant.avent)setTimeout(()=>tipApresRegles(variant.desc),500);
}
// Si la fenêtre « Comment jouer » est ouverte (première visite), la règle du jour attend sa fermeture
let tipEnAttente=null;
function tipApresRegles(txt){
  if(document.getElementById('smr')?.classList.contains('on'))tipEnAttente=txt;else showTip(txt);
}
function lacherTip(){if(tipEnAttente){const t=tipEnAttente;tipEnAttente=null;setTimeout(()=>showTip(t),300);}}
// Données du dernier Défi terminé, utilisées par le partage.
let _dailyShare={score:0,rank:null,streak:0};
function fmtJourLong(dateStr){
  return new Date(dateStr+'T12:00:00').toLocaleDateString(LOCALE,{weekday:'long',day:'numeric',month:'long'});
}
function fillDailyTiles(rank,streak){
  const rv=document.getElementById('sd-rank-v'),rl=document.getElementById('sd-rank-l');
  const sv=document.getElementById('sd-streak-v'),sl=document.getElementById('sd-streak-l');
  if(rank&&rv){
    rv.textContent=rang(rank.rank);
    rv.classList.toggle('jaune',rank.rank<=3);
    rl.textContent=tr(`sur ${rank.total} joueur${rank.total>1?'s':''}`,`of ${rank.total} player${rank.total>1?'s':''}`);
    document.getElementById('sd-tile-rank').classList.remove('vide');
    rv.classList.add('dtile-pulse');
  }
  if(streak>0&&sv){
    sv.textContent=streak;
    sl.textContent=tr(`jour${streak>1?'s':''} de suite`,'day streak');
    document.getElementById('sd-tile-streak').classList.remove('vide');
    setTimeout(()=>sv.classList.add('dtile-pulse'),180);
  }
}
// Compte à rebours jusqu'au prochain défi, à minuit. S'arrête tout seul dès que
// la carte n'est plus visible, pour ne pas laisser tourner un intervalle inutile.
let _dailyCountdown=null;
function startDailyCountdown(){
  clearInterval(_dailyCountdown);
  const tick=()=>{
    const el=document.getElementById('sd-next');
    if(!el||!el.offsetParent){clearInterval(_dailyCountdown);return;}
    const now=new Date();const next=new Date(now);next.setHours(24,0,0,0);
    const s=Math.max(0,Math.floor((next-now)/1000));
    const h=Math.floor(s/3600),m=Math.floor((s%3600)/60);
    el.textContent=h>0?tr(`Prochain défi dans ${h} h ${String(m).padStart(2,'0')}`,`Next challenge in ${h} h ${String(m).padStart(2,'0')} min`)
                      :tr(`Prochain défi dans ${m} min`,`Next challenge in ${m} min`);
  };
  tick();_dailyCountdown=setInterval(tick,30000);
}
// Lien des partages WhatsApp, marqué pour la provenance (1.16.7) : wa-defi ou wa-solo
const lienPartage=ecran=>'\nhttps://monyams.app'+(EN?'/en':'/')+'?s=wa-'+ecran;
function shareDaily(){
  const{score,rank,streak}=_dailyShare;
  const jour=new Date().toLocaleDateString(LOCALE,{day:'numeric',month:'long'});
  let txt=tr(`Mon Yams, Défi du Jour du ${jour}\n${score} pts`,`Mon Yams, Daily Challenge, ${jour}\n${score} pts`);
  if(rank)txt+=tr(`, ${rang(rank.rank)} sur ${rank.total} joueur${rank.total>1?'s':''}`,`, ${rang(rank.rank)} of ${rank.total} player${rank.total>1?'s':''}`);
  if(streak>0)txt+=tr(`\nSérie en cours : ${streak} jour${streak>1?'s':''}`,`\nCurrent streak: ${streak} day${streak>1?'s':''}`);
  txt+=lienPartage('defi');
  window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank');
}
// ── FIN DE PARTIE SOLO ───────────────────────────────────
let _soloShare={score:0,cols:1,rank:null,record:false};
function variantName(n){return LOCAL_VARIANTS[n]?LOCAL_VARIANTS[n].name:tr(`${n} colonne${n>1?'s':''}`,`${n} column${n>1?'s':''}`);}
// Rang de la semaine, calculé exactement comme l'affiche le classement : on filtre
// par nombre de colonnes, on ne garde que le meilleur score par pseudo, puis on trie.
// Le nombre de colonnes vit dans la grille JSON, le serveur ne peut donc pas compter.
async function getSoloWeekRank(cols,pseudo){
  try{
    const periods=getWeeks();
    const sel=periods[periods.length-1];
    const url=`${SB_URL}/scores?select=pseudo,score,grid&created_at=gte.${encodeURIComponent(sel.startISO)}&created_at=lt.${encodeURIComponent(sel.endISO)}&order=score.desc&limit=500`;
    const r=await fetch(url,{headers:SB_HDR});
    let entries=r.ok?await r.json():[];
    entries=entries.filter(e=>(Object.keys(e.grid||{}).length||1)===cols);
    const byPseudo={};
    entries.forEach(e=>{const k=(e.pseudo||'').trim().toLowerCase();if(!byPseudo[k]||e.score>byPseudo[k].score)byPseudo[k]=e;});
    const list=Object.values(byPseudo).sort((a,b)=>b.score-a.score);
    if(!list.length)return null;
    const k=(pseudo||'').trim().toLowerCase();
    const idx=list.findIndex(e=>(e.pseudo||'').trim().toLowerCase()===k);
    if(idx<0)return null;
    return{rank:idx+1,total:list.length};
  }catch(e){return null;}
}
async function onSoloPublished(pseudo){
  document.getElementById('se-solo-submit').style.display='none';
  document.getElementById('se-solo-done').style.display='flex';
  // Une fois le score publié, rejouer redevient l'action la plus probable.
  document.querySelector('.erestart').classList.remove('secondaire');
  const rank=await getSoloWeekRank(_soloShare.cols,pseudo);
  _soloShare.rank=rank;
  if(rank){
    const rv=document.getElementById('ss-rank-v'),rl=document.getElementById('ss-rank-l');
    rv.textContent=rang(rank.rank);
    rv.classList.toggle('jaune',rank.rank<=3);
    rl.textContent=tr(`sur ${rank.total} de la semaine`,`of ${rank.total} this week`);
    document.getElementById('ss-tile-rank').classList.remove('vide');
    rv.classList.add('dtile-pulse');
  }
}
async function submitSoloScore(){
  if(!pendingSubmit)return;
  const saved=(localStorage.getItem(PLAYER_NAME_KEY)||'').trim();
  // launch() enregistre toujours un prénom, "Joueur" par défaut quand le champ est
  // vide. On le traite comme inconnu, sinon un nouveau joueur apparaîtrait dans un
  // classement public sous ce nom générique sans avoir eu l'occasion d'en choisir un.
  if(!saved||estNomDefaut(saved)){showSubmitModal(0);return;}
  const btn=document.getElementById('ss-submit-btn');
  btn.disabled=true;btn.textContent='…';
  const ok=await submitToLeaderboard(saved,pendingSubmit.score,pendingSubmit.date,pendingSubmit.grid,pendingSubmit.opponents,pendingSubmit.duration_s);
  btn.disabled=false;
  if(ok){pendingSubmit=null;await onSoloPublished(saved);}
  else btn.textContent=tr('Réessayer','Try again');
}
function shareSolo(){
  const{score,cols,rank,record}=_soloShare;
  let txt=tr(`Mon Yams, mode ${variantName(cols)}\n${score} pts`,`Mon Yams, ${variantName(cols)} mode\n${score} pts`);
  if(rank)txt+=tr(`, ${rang(rank.rank)} sur ${rank.total} au classement de la semaine`,`, ${rang(rank.rank)} of ${rank.total} on this week's leaderboard`);
  if(record)txt+=tr('\nNouveau record personnel !','\nNew personal best!');
  txt+=lienPartage('solo');
  window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank');
}
async function submitDailyScore(){
  const btn=document.getElementById('sd-submit-btn');
  const pseudo=document.getElementById('sd-pseudo-end').value.trim()||tr('Anonyme','Anonymous');
  btn.disabled=true;btn.textContent='…';
  localStorage.setItem(PLAYER_NAME_KEY,pseudo);
  localStorage.setItem(DAILY_PSEUDO_KEY,pseudo);
  try{
    const ds=loadDailyState();
    const score=ds?.score||0;
    const r=await fetch(SB_URL+'/daily_scores',{
      method:'POST',
      headers:{...SB_HDR,'Prefer':'return=minimal,resolution=ignore-duplicates'},
      body:JSON.stringify({pseudo,score,date:getDailyDateStr(),seed:getDailySeed(),duration_s:ds?.duration_s||null})
    });
    btn.disabled=false;
    if(r.ok){
      document.getElementById('se-daily-submit').style.display='none';
      document.getElementById('se-daily-done').style.display='flex';
      const[rank,streak]=await Promise.all([
        getDailyRank(getDailyDateStr(),score),
        loadDailyStreak(pseudo)
      ]);
      _dailyShare={score,rank,streak};
      fillDailyTiles(rank,streak);
      if(typeof aventOubliPublie==='function')aventOubliPublie();
    }else{btn.textContent=tr('Publier mon score','Post my score');}
  }catch(e){btn.disabled=false;btn.textContent=tr('Publier mon score','Post my score');}
}
// Frise des jours du Défi, depuis le premier Défi. Les jours sont tous posés d'emblée,
// les vainqueurs se chargent par tranches de 30 jours à mesure qu'on remonte le temps.
function isoLocal(d){return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
async function loadDailyHistory(selectedDate){
  const el=document.getElementById(_lbPrefix+'-history');if(!el)return;
  const todayStr=getDailyDateStr();
  // Frise déjà construite : seule la sélection bouge, la position de défilement reste
  if(el.dataset.jour===todayStr){
    el.querySelectorAll('.dhist-day').forEach(c=>c.classList.toggle('dhist-selected',c.dataset.date===selectedDate));
    return;
  }
  el.dataset.jour=todayStr;
  const DAYS=EN?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
  const dates=[];
  for(const d=new Date(todayStr+'T12:00:00');isoLocal(d)>=DEFI_DEBUT;d.setDate(d.getDate()-1))dates.unshift(isoLocal(d));
  el.classList.add('defil');
  el.innerHTML=dates.map(ds=>{
    const d=new Date(ds+'T12:00:00');
    return`<div class="dhist-day${ds===todayStr?' dhist-today':''}${ds===selectedDate?' dhist-selected':''}" data-date="${ds}" onclick="loadDailyLB('${ds}')">
      <span class="dhist-label">${DAYS[d.getDay()]}</span><span class="dhist-num">${jourMois(d)}</span>
      <span class="dhist-name"></span><span class="dhist-pts"></span>
    </div>`;
  }).join('');
  const cases=[...el.querySelectorAll('.dhist-day')];
  const tranches=new Set();
  const charger=()=>{
    // Tranches de 30 jours comptées depuis aujourd'hui : toutes celles jusqu'au bord gauche
    // visible, plus la suivante, pour qu'un défilement rapide ne laisse pas de trou
    const largeur=cases[0]?cases[0].offsetWidth+4:44;
    const gauche=Math.floor(el.scrollLeft/largeur);
    const t=Math.floor((cases.length-1-gauche)/30);
    Array.from({length:t+2},(_,k)=>k).forEach(k=>{
      const fin=cases.length-30*k,debut=Math.max(0,fin-30);
      if(fin<=0||tranches.has(k))return;
      tranches.add(k);
      remplirVainqueurs(cases.slice(debut,fin));
    });
  };
  friseDefilante(el,null,charger);
}
async function remplirVainqueurs(cases){
  const de=cases[0].dataset.date,a=cases[cases.length-1].dataset.date;
  try{
    const r=await fetch(`${SB_URL}/daily_scores?select=pseudo,score,date&date=gte.${de}&date=lte.${a}&order=date.asc,score.desc`,{headers:SB_HDR});
    const entries=r.ok?await r.json():[];
    const winners={};
    entries.forEach(e=>{if(!winners[e.date])winners[e.date]=e;});
    cases.forEach(c=>{
      const w=winners[c.dataset.date];
      c.querySelector('.dhist-name').textContent=w?w.pseudo:'';
      c.querySelector('.dhist-pts').textContent=w?w.score:'·';
      c.querySelector('.dhist-pts').classList.toggle('dhist-empty',!w);
    });
  }catch(e){}
}
// Rend une frise défilable vers la gauche : position initiale sur la période la plus
// récente (ou position conservée), molette verticale convertie en défilement
// horizontal sur ordinateur, fondu à gauche tant qu'il reste du passé à voir.
function friseDefilante(el,defil,auDefilement){
  if(!el)return;
  el.classList.add('defil');
  const maj=()=>{el.classList.toggle('plus-a-gauche',el.scrollLeft>2);if(auDefilement)auDefilement();};
  el.scrollLeft=defil!=null?defil:el.scrollWidth;
  el.onscroll=maj;
  el.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){el.scrollLeft+=e.deltaY;e.preventDefault();}};
  maj();
}
// Décembre : le classement du Défi et celui du mini-jeu de la case, côte à côte, en entier
let lbDate=null;
const lbCase=d=>{const m=/^2026-12-(\d\d)$/.exec(d||'');const n=m?+m[1]:0;return n&&typeof AVENT_CASES!=='undefined'&&AVENT_CASES[n]?.jeu&&!(n===25&&typeof avent25Cachee==='function'&&avent25Cachee())?n:0;};
function lbLigne(rang,pseudo,score,moi,etoile){
  return`<div class="lb-r${moi?' moi':''}${rang===1?' or':''}"><span class="lb-rg">${rang}</span><span class="lb-nm">${escapeHtml(pseudo)}</span><span class="lb-sc">${score}${etoile?'<i>★</i>':''}</span></div>`;}
async function lbJeu(n){
  const el=document.getElementById('sh-d-col-jeu');if(!el)return;
  const cfg=AVENT_CASES[n],nom=AT(cfg.jeu.nom);
  const ouvert=typeof aventCaseOuverte==='function'&&aventCaseOuverte(n)&&aventJeuOuvert(n);
  const tete=`<div class="lb-t lb-t-jeu"><span>🎁 ${escapeHtml(nom)}</span>${ouvert?`<button type="button" class="lb-jouer" onclick="ouvrirAvent(${n});aventJouerJeu(${n})">${tr('Jouer','Play')} ▸</button>`:''}</div>`+
    (ouvert?'':`<div class="lb-verrou">${tr('Termine le Défi pour jouer','Finish the Daily to play')}</div>`);
  el.innerHTML=tete+'<div class="sh-empty lb-vide">'+T_CHARGE+'</div>';
  let rows=[];try{const r=await fetch(`${SB_URL}/rpc/advent_board`,{method:'POST',headers:SB_HDR,body:JSON.stringify({p_num:n,p_kind:'jeu',p_limit:200})});rows=r.ok?await r.json():[];}catch(e){}
  if(!Array.isArray(rows))rows=[];
  const moi=(localStorage.getItem(PLAYER_NAME_KEY)||'').toLowerCase(),iMoi=moi?rows.findIndex(x=>String(x.pseudo).toLowerCase()===moi):-1;
  const vus=rows;
  el.innerHTML=tete+(vus.length?vus.map((x,i)=>lbLigne(i+1,x.pseudo,x.score,i===iMoi,x.jour_j)).join(''):`<div class="sh-empty lb-vide">${tr('Personne pour l\'instant','Nobody yet')}</div>`)+

    (rows.some(x=>x.jour_j)?`<div class="lb-note">★ ${tr('joué le jour de la case','played on the door\'s day')}</div>`:'');
}
async function loadDailyLB(dateStr){
  const pfx=_lbPrefix;lbDate=dateStr;
  const todayStr=getDailyDateStr();const isToday=dateStr===todayStr;
  const dateEl=document.getElementById(pfx+'-date');
  if(dateEl){const[a,m,j]=dateStr.split('-');dateEl.textContent=EN?`${m}/${j}/${a}`:`${j}/${m}/${a}`;}
  const modeEl=document.getElementById(pfx+'-mode');
  if(modeEl){
    const variant=getDailyVariantForDate(dateStr);
    modeEl.textContent=`${tr('Mode du jour : ',"Today's mode: ")}${variant.name} (${variant.cols.map(c=>CNAME[c]).join(', ')}${variant.rows==='suites'?tr(', avec petite et grande suite',', with small and large straights'):''})`;
  }
  const ds=loadDailyState();
  const myScoreEl=document.getElementById(pfx+'-my-score');
  if(myScoreEl)myScoreEl.textContent='…';
  loadDailyHistory(dateStr);
  const listEl=document.getElementById(pfx+'-list');
  if(listEl)listEl.innerHTML='<div class="sh-empty">'+T_CHARGE+'</div>';
  try{
    const r=await fetch(`${SB_URL}/daily_scores?select=pseudo,score,created_at&date=eq.${dateStr}&order=score.desc&limit=300`,{headers:SB_HDR});
    const entries=r.ok?await r.json():[];
    const myPseudo=localStorage.getItem(PLAYER_NAME_KEY)||localStorage.getItem(DAILY_PSEUDO_KEY)||'';
    const myEntry=myPseudo?entries.find(e=>e.pseudo===myPseudo):null;
    const myScore=isToday?(ds?.score??myEntry?.score??null):(myEntry?.score??null);
    if(myScoreEl)myScoreEl.textContent=myScore!=null?myScore+' pts':'·';
    // décembre, onglet Défi : les deux classements côte à côte
    const n=pfx==='sh-d'?lbCase(dateStr):0,duoEl=document.getElementById('sh-d-duo'),colJeu=document.getElementById('sh-d-col-jeu'),colDefi=document.getElementById('sh-d-col-defi');
    if(duoEl){duoEl.classList.toggle('actif',!!n);if(colJeu)colJeu.hidden=!n;if(colDefi)colDefi.hidden=false;}
    if(n){
      // tout le classement, directement (demande de Clément) : pas de « Tout voir »
      if(listEl){const iMoi=myPseudo?entries.findIndex(e=>e.pseudo===myPseudo):-1,vus=entries;
        listEl.innerHTML=`<div class="lb-t lb-t-defi"><span>${tr('Grille du jour','Daily grid')}</span><small>${escapeHtml(getDailyVariantForDate(dateStr).name)}</small></div>`+
          (vus.length?vus.map((e,i)=>lbLigne(i+1,e.pseudo,e.score,i===iMoi,false)).join(''):`<div class="sh-empty lb-vide">${tr('Aucun score publié ce jour.','No scores posted that day.')}</div>`)+
          '';}
      lbJeu(n);
      return;}
    const medals=['🥇','🥈','🥉'];
    if(listEl)listEl.innerHTML=entries.length
      ?entries.slice(0,10).map((e,i)=>{
          const isMe=myPseudo&&e.pseudo===myPseudo&&e.score===myScore;
          const time=new Date(e.created_at).toLocaleTimeString(LOCALE,{hour:'2-digit',minute:'2-digit'});
          return`<div class="sh-row${i===0?' gold':''}${isMe?' sd-me':''}">
            <span class="sh-rank">${medals[i]||i+1}</span>
            <span class="sh-name">${escapeHtml(e.pseudo)}</span>
            <span class="sh-pts">${e.score} pts</span>
            <span class="sh-date">${time}</span>
          </div>`;
        }).join('')
      :'<div class="sh-empty">'+tr('Aucun score publié ce jour.','No scores posted that day.')+'</div>';
  }catch(e){if(listEl)listEl.innerHTML='<div class="sh-empty">'+T_ERREUR+'</div>';}
}
// ══ SAVE / RESTORE ═══════════════════════════════════════
function saveGame(){
  if(!players.length||over)return;
  if(isDailyMode){saveDailyGame();return;}
  try{
    localStorage.setItem(SAVE_KEY,JSON.stringify({
      mode,COLS,ROWS,
      mont:mode==='mont'?montSauvegarde():null,pool:mode==='mont'&&dailyTurnPool.length?dailyTurnPool:null,
      players:players.map(p=>({name:p.name,sc:p.sc,isBot:p.isBot,botId:p.bot?p.bot.id:null,lastMove:p.lastMove})),
      cur,rollN,dice:[...dice],kept:[...kept],hasRolled,secheOk,announced,coachOn
    }));
  }catch(e){}
}
function clearSave(){
  try{localStorage.removeItem(SAVE_KEY);}catch(e){}
  try{localStorage.removeItem(DAILY_SAVE_KEY);}catch(e){}
}
function confirmQuit(){
  document.getElementById('mq')?.classList.remove('on');
  if(isDailyMode){
    // En Défi la progression est volontairement conservée (anti-triche) : un
    // rechargement la ferait restaurer aussitôt par l'initialisation et le joueur
    // resterait bloqué sur la partie. On revient donc à l'accueil sans recharger.
    try{localStorage.removeItem(SAVE_KEY);}catch(e){}
    isDailyMode=false;over=true;
    setMode('daily');
    show('ss');
    return;
  }
  // Mont Yams : retour à la carte, sans rechargement (le boss joue sans minuterie)
  if(mode==='mont'){quitterMont();return;}
  // Calendrier de l'avent : retour au calendrier, la partie reste sauvegardée (un seul essai)
  // Abandon réel : le rechargement garantit un état propre, y compris face à un
  // tour de bot déjà programmé que l'on ne sait pas annuler.
  clearSave();
  location.reload();
}
function loadSave(){
  try{
    const s=JSON.parse(localStorage.getItem(SAVE_KEY));
    if(!s||!s.players?.length)return false;
    // Partie de l'ancien Parcours (avant 1.14.0) : le mode n'existe plus, on l'abandonne
    if(s.mode==='parcours'||(s.mode==='mont'&&!montRestaurer(s))){clearSave();return false;}
    if(s.mode!=='mont'){montCtx=null;montDuel=null;}
    if(s.pool)dailyTurnPool=s.pool;
    mode=s.mode;COLS=s.COLS?[...s.COLS]:[...FULL_COLS];setRows(s.ROWS?[...s.ROWS]:[...FULL_ROWS]);
    players=s.players.map(p=>({name:p.name,sc:p.sc,isBot:p.isBot,bot:p.botId?BOTS.find(b=>b.id===p.botId)||null:null,lastMove:p.lastMove}));
    cur=s.cur;over=false;rollN=s.rollN;dice=s.dice;kept=s.kept;
    hasRolled=s.hasRolled;secheOk=s.secheOk;announced=s.announced;coachOn=s.coachOn;
    return true;
  }catch(e){clearSave();return false;}
}

// ══ END ══════════════════════════════════════════════════
// Relance une partie sans recharger la page. Le rechargement précédent masquait
// un piège : ni launch() ni startTurn() ne remettent undoState à zéro, or il
// contient encore le placement qui a terminé la partie. Sans cette ligne, le
// bouton d'annulation réapparaîtrait au premier tour et écrirait une valeur de
// la partie précédente dans la nouvelle grille.
function replay(){
  undoState=null;updUndoBtn();
  if(lastEndWasDaily){show('ss');return;}
  launch();
}
function endGame(){
  over=true;clearSave();
  if(mode==='mont')return finMont();
  show('se');
  const restartBtn=document.querySelector('.erestart');
  restartBtn.style.display='';
  // Le Défi du Jour ne se rejoue pas dans la journée : le bouton ramène à l'accueil.
  // isDailyMode est encore vrai ici, il n'est remis à faux que plus bas.
  lastEndWasDaily=isDailyMode;
  restartBtn.textContent=isDailyMode?tr("Retour à l'accueil",'Back to home'):tr('Rejouer','Play again');
  restartBtn.classList.toggle('secondaire',isDailyMode);
  // En Défi, la carte dédiée porte déjà le titre et le score : on masque le titre
  // générique et la liste des résultats, qui faisaient doublon.
  document.querySelector('.etit').style.display=isDailyMode?'none':'';
  document.getElementById('elist').style.display=isDailyMode?'none':'';
  document.getElementById('se-solo').style.display='none';
  const res=players.map(p=>({name:p.name,sc:grandTot(p.sc),bot:p.isBot,botId:p.bot?.id||null,grid:p.sc})).sort((a,b)=>b.sc-a.sc);
  res.filter(r=>!r.bot).forEach(r=>trackEvent('game_end',mode,players.length,r.name,r.sc));
  const m=['🥇','🥈','🥉'];
  document.getElementById('elist').innerHTML=res.map((r,i)=>`
    <div class="erow${i===0?' w':''}">
      <span class="ename">${m[i]||''} ${r.name}</span>
      <span class="epts">${r.sc} pts</span>
    </div>`).join('');
  const recEl=document.getElementById('erecord');
  recEl.innerHTML='';
  // Meilleur score de la variante AVANT d'enregistrer celui qui vient d'être fait,
  // sinon la comparaison se ferait contre lui-même.
  const _recAvant=loadHS()
    .filter(e=>(Object.keys(e.grid||{}).length||1)===COLS.length)
    .reduce((m,e)=>Math.max(m,e.score||0),0);
  let newRecord=false;
  // Les Défis à colonne Milieu ou Double, ou à petite et grande suite, ne ressemblent à
  // aucune variante Solo : la Double gonflerait le record "3 colonnes", par exemple.
  // Ils restent hors de Mes records, sans message de record.
  const horsRecords=isDailyMode&&(nouveautes(getDailyVariant()).length>0||!!getDailyVariant().avent);
  res.filter(r=>!r.bot&&!horsRecords).forEach(r=>{
    if(isNewRecord(r.sc))newRecord=true;
    saveHS(r.name,r.sc,r.grid);
  });
  const humans=res.filter(r=>!r.bot);
  // isNewRecord() signifie "entre dans le top 10 local", pas "bat ton meilleur score".
  // Avec un seul joueur on annonce le vrai record, sinon le message contredisait la
  // tuile de la carte, qui affiche le meilleur score réel de la variante.
  const vraiRecord=!horsRecords&&(humans.length===1?humans[0].sc>_recAvant:newRecord);
  let recHTML=vraiRecord?'<div class="erecord">'+icone('trophee',13)+tr(' Nouveau record !',' New record!')+'</div>':'';
  if(humans.length){
    const humanPlayer=humans[0];
    const beatenBots=res.filter(r=>r.bot&&r.botId&&humanPlayer.sc>r.sc).map(r=>r.botId);
    const earned=checkBadges(humanPlayer.grid,humanPlayer.sc,beatenBots);
    const newCount=earned.filter(b=>b.isNew).length;
    const total=loadBadgeData().obtained.length;
    if(newCount>0)recHTML+=`<div class="erecord">${icone('medaille',13)} ${tr(`${newCount} badge${newCount>1?'s':''} débloqué${newCount>1?'s':''}`,`${newCount} badge${newCount>1?'s':''} unlocked`)} · ${total}/${BADGES.length}</div>`;
    else recHTML+=`<div class="erecord" style="opacity:.5;font-size:11px">${icone('medaille',12)} ${total}/${BADGES.length} badges</div>`;
  }
  recEl.innerHTML=recHTML;
  if(isDailyMode){
    const human=humans[0];
    if(human){
      saveDailyState({date:getDailyDateStr(),played:true,score:human.sc,duration_s:Math.round((Date.now()-gameStartTime)/1000)});
      localStorage.removeItem(DAILY_SAVE_KEY);
    }
    isDailyMode=false;
    document.getElementById('se-submit').style.display='none';
    document.getElementById('se-daily').style.display='flex';
    const score=human?.sc||0;
    document.getElementById('sd-score-end').textContent=score;
    document.getElementById('sd-date-end').textContent=fmtJourLong(getDailyDateStr());
    // Calendrier de l'avent : la carte de fin nomme la case et sa grille
    {const v=getDailyVariant(),k=document.querySelector('#se-daily .dcard-kicker');
     if(k)k.textContent=v?.avent===25?tr(`25 décembre · ${v.name}`,`December 25 · ${v.name}`):v?.avent?tr(`Case ${v.avent} · ${v.name}`,`Door ${v.avent} · ${v.name}`):tr('Défi du Jour','Daily Challenge');}
    // Les tuiles rang et série ne se remplissent qu'après publication : c'est
    // aussi ce qui donne une raison concrète de publier.
    document.getElementById('se-daily-submit').style.display='flex';
    document.getElementById('se-daily-done').style.display='none';
    ['sd-tile-rank','sd-tile-streak'].forEach(id=>document.getElementById(id).classList.add('vide'));
    document.getElementById('sd-rank-v').textContent='·';
    document.getElementById('sd-rank-l').textContent=tr('au classement','on the leaderboard');
    document.getElementById('sd-streak-v').textContent='·';
    document.getElementById('sd-streak-l').textContent=tr('jours de suite','day streak');
    const sdBtn=document.getElementById('sd-submit-btn');
    sdBtn.disabled=false;sdBtn.textContent=tr('Publier mon score','Post my score');
    // Calendrier de l'avent : la case du jour se débloque avec le Défi du jour
    if(typeof aventApresDefiDuJour==='function')aventApresDefiDuJour();
    // Le champ prénom ne sert que si on ne le connaît pas déjà.
    const savedPseudo=localStorage.getItem(PLAYER_NAME_KEY)||localStorage.getItem(DAILY_PSEUDO_KEY)||human?.name||'';
    const sdInput=document.getElementById('sd-pseudo-end');
    sdInput.value=savedPseudo;
    sdInput.style.display=savedPseudo?'none':'';
    _dailyShare={score,rank:null,streak:0};
    startDailyCountdown();
    return;
  }
  const seSubmit=document.getElementById('se-submit');
  const seSubmits=document.getElementById('se-submits');
  if(humans.length){
    const d=new Date();
    const date=d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'2-digit'});
    const duration_s=Math.round((Date.now()-gameStartTime)/1000);
    const allSubmits=humans.map(h=>({
      name:h.name,score:h.sc,date,grid:h.grid,duration_s,
      opponents:res.filter(r=>r!==h).map(r=>({name:r.name,score:r.sc,isBot:r.bot}))
    }));
    if(humans.length===1){
      pendingSubmit=allSubmits[0];
      // Un seul joueur : on passe par la carte, qui remplace l'ancien bouton et la
      // ligne de score devenue redondante.
      seSubmit.style.display='none';
      seSubmits.style.display='none';
      const h=humans[0];
      const cols=COLS.length;
      const recordBattu=h.sc>_recAvant;
      _soloShare={score:h.sc,cols,rank:null,record:recordBattu};
      document.querySelector('.etit').style.display='none';
      document.getElementById('elist').style.display='none';
      document.getElementById('se-solo').style.display='flex';
      document.getElementById('ss-variant').textContent=variantName(cols);
      document.getElementById('ss-score').textContent=h.sc;
      const recV=document.getElementById('ss-rec-v'),recL=document.getElementById('ss-rec-l');
      recV.textContent=Math.max(_recAvant,h.sc);
      recV.classList.toggle('jaune',recordBattu);
      recL.textContent=recordBattu?tr('nouveau record !','new record!'):tr('ton record','your best');
      document.getElementById('se-solo-submit').style.display='flex';
      document.getElementById('se-solo-done').style.display='none';
      document.getElementById('ss-tile-rank').classList.add('vide');
      document.getElementById('ss-rank-v').textContent='·';
      document.getElementById('ss-rank-l').textContent=tr('de la semaine','this week');
      const ssBtn=document.getElementById('ss-submit-btn');
      ssBtn.disabled=false;ssBtn.textContent=tr('Publier mon score','Post my score');
      // Publier d'abord, rejouer ensuite : le bouton du bas passe en secondaire
      // tant que le score n'est pas publié.
      restartBtn.classList.add('secondaire');
    }else{
      pendingSubmit=null;
      seSubmit.style.display='none';
      seSubmits.style.display='flex';
      seSubmits.innerHTML=allSubmits.map((s,i)=>
        `<button class="e-submit" onclick="showSubmitModal(${i})" id="se-submit-${i}">${icone('publier',13)} ${tr('Publier le score de','Post the score of')} ${s.name}</button>`
      ).join('');
      window._allSubmits=allSubmits;
    }
  }else{
    pendingSubmit=null;
    seSubmit.style.display='none';
    seSubmits.style.display='none';
  }
  document.getElementById('se-daily').style.display='none';
}
// ══ FX ═══════════════════════════════════════════════════
const FX={canvas:null,ctx:null,parts:[],id:null};
const FXCFG={
  full:{l:tr('Full !','Full house!'),c:'#27c47e',n:60,fw:false,dur:2400},
  suite:{l:tr('Suite !','Straight!'),c:'#6ee8b0',n:80,fw:false,dur:2400},
  carre:{l:tr('Carré !','Four of a kind!'),c:'#f5c842',n:140,fw:false,dur:2400},
  yams:{l:tr('YAMS !!!','YAMS!!!'),c:'#27c47e',n:300,fw:true,dur:3600},
  seche:{l:'',c:'#36cfc0',n:70,fw:false,dur:2400},
  bonus:{l:'+30 ✓',c:'#f5c842',n:50,fw:false,dur:2000},
  pcwin:{l:'',c:'#27c47e',n:100,fw:false,dur:2600},
  pcboss:{l:'',c:'#f5c842',n:220,fw:true,dur:3200},
};
function spawnFx(type,ox,oy){
  const cfg=FXCFG[type];if(!cfg||!FX.ctx)return;
  if(cfg.l){
    const lbl=document.createElement('div');
    lbl.textContent=cfg.l;
    lbl.style.cssText=`position:fixed;left:${ox}px;top:${oy-30}px;transform:translate(-50%,-50%);font-size:30px;font-weight:800;color:${cfg.c};pointer-events:none;z-index:1000;text-shadow:0 2px 12px rgba(0,0,0,.95);transition:transform ${cfg.dur/1000}s ease-out,opacity ${cfg.dur/1000}s ease-out;`;
    document.body.appendChild(lbl);
    requestAnimationFrame(()=>{lbl.style.transform='translate(-50%,-300%)';lbl.style.opacity='0';});
    setTimeout(()=>lbl.remove(),cfg.dur+100);
  }
  const dec=1/(cfg.dur/16);
  for(let i=0;i<cfg.n;i++){
    const a=cfg.fw?Math.random()*Math.PI*2:-Math.PI/2+(Math.random()-.5)*Math.PI;
    const sp=cfg.fw?5+Math.random()*12:2.5+Math.random()*8;
    FX.parts.push({x:ox,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
      life:1,dec:dec*(.7+Math.random()*.6),sz:4+Math.random()*8,
      color:cfg.c,circle:Math.random()>.5,rot:Math.random()*Math.PI*2,rs:(Math.random()-.5)*.35});
  }
  if(!FX.id)fxLoop();
}
function fxLoop(){
  FX.ctx.clearRect(0,0,FX.canvas.width,FX.canvas.height);
  FX.parts=FX.parts.filter(p=>p.life>0);
  FX.parts.forEach(p=>{
    p.x+=p.vx;p.y+=p.vy;p.vy+=.1;p.vx*=.98;p.life-=p.dec;p.rot+=p.rs;
    FX.ctx.save();FX.ctx.globalAlpha=Math.max(0,p.life);FX.ctx.fillStyle=p.color;
    FX.ctx.translate(p.x,p.y);FX.ctx.rotate(p.rot);
    if(p.circle){FX.ctx.beginPath();FX.ctx.arc(0,0,p.sz/2,0,Math.PI*2);FX.ctx.fill();}
    else FX.ctx.fillRect(-p.sz/2,-p.sz/2,p.sz,p.sz);
    FX.ctx.restore();
  });
  FX.id=FX.parts.length>0?requestAnimationFrame(fxLoop):null;
}
function detectFx(){
  let type=null,fig=null;
  if(sc('yams',dice)>0){type='yams';fig='yams';lastCarreFx=null;}
  else if(sc('carre',dice)>0){
    fig='carre';
    const cnt={};dice.forEach(v=>cnt[v]=(cnt[v]||0)+1);
    const carreVal=+Object.keys(cnt).find(k=>cnt[k]>=4);
    let found=0;
    const carreIdx=dice.map((v,i)=>v===carreVal&&found<4?(found++,i):-1).filter(i=>i>=0);
    const sameCarree=lastCarreFx&&carreVal===lastCarreFx.value&&carreIdx.every(i=>kept[i]);
    if(!sameCarree)type='carre';
    lastCarreFx={value:carreVal,indices:carreIdx};
  } else {
    lastCarreFx=null;
    if(sc('suite',dice)>0){type='suite';fig='suite';FXCFG.suite.l=nomFig('suite')+tr(' !','!');}
    else if(sc('full',dice)>0){type='full';fig='full';}
  }
  if(secheOk&&fig&&fig!=='yams'){
    const masc=['full','carre','yams'];
    FXCFG.seche.l=EN?'One-shot '+nomFig(fig).toLowerCase()+'!':nomFig(fig)+(masc.includes(fig)?' sec !':' sèche !');
    type='seche';
  }
  if(!type)return;
  aFig(fig||type);
  spawnFx(type,window.innerWidth/2,window.innerHeight*.88);
}
function triggerBonus(col){
  aEn();aFig('bonus');
  renderTable();
  setTimeout(()=>{
    const tbl=document.getElementById('tbl');if(!tbl)return;
    const rows=tbl.querySelectorAll('tbody tr');
    const br=rows[7];if(!br)return;
    const ci=COLS.indexOf(col);
    const cell=br.querySelectorAll('td')[ci+1]?.querySelector('.cell');
    if(cell){cell.classList.add('banim');setTimeout(()=>cell.classList.remove('banim'),700);}
  },50);
  const tbl=document.getElementById('tbl');
  let ox=window.innerWidth/2,oy=window.innerHeight*.4;
  if(tbl){const r=tbl.getBoundingClientRect();ox=r.left+(COLS.indexOf(col)+1.5)*(r.width/(COLS.length+1));oy=r.top+r.height*.35;}
  spawnFx('bonus',ox,oy);
}


// ══ FRÉQUENTATION (badge de l'accueil) ═══════════════════
// Joueurs : pseudos distincts ayant lancé une partie, même définition que la page
// de pilotage. Parties aujourd'hui : parties lancées depuis minuit, heure de Paris.
async function loadHomepageStats(){
  try{
    const res=await fetch(`${SB_URL}/rpc/get_homepage_stats`,{method:'POST',headers:{...SB_HDR,'Content-Type':'application/json'},body:'{}'});
    const d=await res.json();
    if(!d||d.code)return;
    const fr=n=>Number(n||0).toLocaleString(LOCALE);
    document.getElementById('st-joueurs').textContent=fr(d.total_players);
    document.getElementById('st-today').textContent=fr(d.today_games);
    document.getElementById('ss-stats').classList.add('on');
  }catch(e){}
}

// ══ MENU DE L'ACCUEIL ════════════════════════════════════
/* Ouverture et fermeture du menu. Échap, focus capturé puis restitué et
   bouton retour Android sont gérés par app.js pour toute modale .mov.
   Safari ne donne pas le focus à un bouton cliqué : on le pose, pour qu'il soit
   bien rendu au bouton menu à la fermeture. */
// ══ PRÉNOM ══ affiché en petit en haut à gauche de l'accueil ; une invite le demande au nouveau joueur
const prenomConnu=()=>{let n='';try{n=localStorage.getItem(PLAYER_NAME_KEY)||localStorage.getItem(DAILY_PSEUDO_KEY)||'';}catch(e){}return n&&!estNomDefaut(n)?n:'';};
let prenomPuis=null;
function majPrenom(){
  const n=prenomConnu(),b=document.getElementById('ss-prenom'),tx=document.getElementById('ss-prenom-t');if(!b||!tx)return;
  tx.textContent=n||tr('Ton prénom','Your name');b.classList.toggle('vide',!n);
  b.setAttribute('aria-label',n?tr(`Prénom : ${n}, modifier`,`Name: ${n}, edit`):tr('Indiquer ton prénom','Enter your name'));
  ['mn0','dname-daily','pname-parcours'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=n;});
}
function ouvrirPrenom(ensuite){
  prenomPuis=typeof ensuite==='function'?ensuite:null;
  const n=prenomConnu(),m=document.getElementById('mprenom'),i=document.getElementById('mprenom-in');
  document.getElementById('mprenom-t').textContent=n?tr('Ton prénom','Your name'):tr('Comment tu t\'appelles ?','What\'s your name?');
  document.getElementById('mprenom-ok').textContent=prenomPuis?tr('C\'est parti !','Let\'s go!'):tr('Valider','Save');
  i.value=n;m.classList.add('on');setTimeout(()=>i.focus(),60);
}
function fermerPrenom(suite){
  const m=document.getElementById('mprenom');if(m.classList.contains('on'))fermerModale(m);
  const f=prenomPuis;prenomPuis=null;if(suite&&f)f();
}
function validerPrenom(){
  const i=document.getElementById('mprenom-in'),v=i.value.trim();if(!v){i.focus();return;}
  try{localStorage.setItem(PLAYER_NAME_KEY,v);}catch(e){}
  majPrenom();fermerPrenom(true);
}
function ouvrirMenu(){document.getElementById('ss-menu-btn').focus({preventScroll:true});document.getElementById('mmenu').classList.add('on');}
function fermerMenu(){const m=document.getElementById('mmenu');if(m.classList.contains('on'))fermerModale(m);}
/* Ferme le menu avant d'ouvrir un autre écran ou une autre modale */
function menuPuis(fn){fermerMenu();fn();}
/* aria-expanded suit l'état réel, y compris après Échap ou retour système */
new MutationObserver(()=>{
  document.getElementById('ss-menu-btn').setAttribute('aria-expanded',
    document.getElementById('mmenu').classList.contains('on')?'true':'false');
}).observe(document.getElementById('mmenu'),{attributes:true,attributeFilter:['class']});
// Année du pied de page, pour ne pas avoir à la changer chaque 1er janvier
{const an=document.getElementById('ss-annee');if(an)an.textContent=new Date().getFullYear();}

// Entrée "Règles" du menu : page /regles en français (elle sert le référencement),
// écran de règles intégré en anglais, la page statique n'étant pas traduite.
function ouvrirRegles(e){
  fermerMenu();
  if(EN){e.preventDefault();showRulesScreen('ss');}
}
// Entrée "Un avis ?" du menu : message WhatsApp prérempli dans la langue du joueur
function ecrireAvis(){
  fermerMenu();
  const txt=tr("Salut Clem ! J'ai un retour sur le jeu de Yams : ",'Hi Clem! I have some feedback about Mon Yams: ');
  window.open('https://wa.me/33688704846?text='+encodeURIComponent(txt),'_blank');
}

// ══ RÈGLES ═══════════════════════════════════════════════
let rulesFrom='ss';
function showRulesScreen(from){
  rulesFrom=from;
  if(from==='smr'){document.getElementById('smr').classList.remove('on');tipEnAttente=null;}
  show('sr');
}
function closeRulesScreen(){
  if(rulesFrom==='smr'){document.getElementById('smr').classList.add('on');show('ss');}
  else show(rulesFrom);
}
function closeRulesModal(){
  document.getElementById('smr').classList.remove('on');
  lacherTip();
}
function onRulesCheckbox(cb){
  if(cb.checked)localStorage.setItem(RULES_KEY,'1');
  else localStorage.removeItem(RULES_KEY);
}

// ══ INIT ═════════════════════════════════════════════════
(function(){
  try{history.replaceState({ecran:'ss'},'');}catch(e){}
  loadHomepageStats();
  montAppliquerDe();
  setColsVariant(localColsVariant);
  updateDailyDesc();
  const c=document.getElementById('fx');
  if(c){FX.canvas=c;FX.ctx=c.getContext('2d');
    c.width=window.innerWidth;c.height=window.innerHeight;
    window.addEventListener('resize',()=>{c.width=window.innerWidth;c.height=window.innerHeight;});}
  const savedName=localStorage.getItem(PLAYER_NAME_KEY)||localStorage.getItem(DAILY_PSEUDO_KEY)||'';
  if(savedName){
    document.getElementById('mn0').value=savedName;
    document.getElementById('dname-daily').value=savedName;
    document.getElementById('pname-parcours').value=savedName;
    document.getElementById('sd-pseudo-end').value=savedName;
  }
  majPrenom();
  document.getElementById('broll').onclick=doRoll;
  document.getElementById('hquit').onclick=()=>{
    const subt=document.getElementById('mq-subt');
    if(subt)subt.textContent=isDailyMode?tr('La progression sera sauvegardée.','Your progress will be saved.'):tr('Les scores seront perdus.','Your scores will be lost.');
    document.getElementById('mq').classList.add('on');
  };
  const bulbEl=document.getElementById('coach-bulb');
  if(bulbEl)bulbEl.onclick=function(){
    this.classList.remove('wiggle');clearTimeout(idleTimer);
    showCoachTip();
    if(lastCoachMsg)idleTimer=setTimeout(()=>this.classList.add('wiggle'),10000);
  };
  document.addEventListener('touchstart',resetIdle,{passive:true});
  document.addEventListener('mousedown',resetIdle);
  const tipEl=document.getElementById('coach-tip');
  if(tipEl)tipEl.addEventListener('click',()=>{clearTimeout(tipEl._hide);tipEl.classList.remove('on');});
  if(new URLSearchParams(location.search).get('feuille')==='1'){
    lancerFeuille(true);
  } else if(loadDailyGame()){
    _restoreDailyUI();
  } else if(loadSave()){
    buildTabs();show('sg');
    const dn=document.getElementById('dname');if(dn)dn.textContent=players[cur].name;
    const br=document.getElementById('broll');
    const annLock=rollN===1&&!announced&&COLS.length===1&&COLS[0]==='annonce';
    br.disabled=rollN>=maxLancers()||annLock;
    br.innerHTML=rollBtnLabel();
      updBadge();updTabs();renderDice(false);renderTable();
    if(players[cur].isBot){setCoach(players[cur].name+tr(' réfléchit…',' is thinking…'));setTimeout(botTurn,800);}
    else if(annLock)setCoach(tr('📢 Annonce une ligne avant de relancer, sinon tu ne pourras rien poser !','📢 Call a row before rolling again, or you will not be able to place anything!'));
    else if(hasRolled&&coachOn)setCoach(coachMsg());
    else setCoach(msgATonTour());
  } else {
    show('ss');
    // Tant que le Défi du jour n'est pas joué, l'accueil s'ouvre sur son onglet : c'est
    // la seule raison de revenir le lendemain, encore faut-il le voir (action D2).
    // Sauf à la toute première visite : le Défi coupe le coach, et la variante du jour
    // peut compter 5 colonnes. Le débutant commence en Solo, avec le coach.
    const dj=loadDailyState();
    if(!isFirstGame()&&!(dj&&dj.date===getDailyDateStr()&&dj.played))setMode('daily');
    if(!localStorage.getItem(RULES_KEY))setTimeout(()=>document.getElementById('smr').classList.add('on'),300);
  }
})();
