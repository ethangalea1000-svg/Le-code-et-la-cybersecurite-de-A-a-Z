(function(){
const COURSES=[
["01","HTML","Structure du web","cours/html.html"],["02","CSS","Style & responsive","cours/css.html"],["03","JavaScript","Logique & interaction","cours/javascript.html"],["04","Python","Programmer","cours/python.html"],["05","Git & GitHub","Versionner","cours/git-github.html"],["06","SQL","Données","cours/sql.html"],["07","Réseaux","Internet","cours/reseaux.html"],["08","Linux","Système","cours/linux.html"],["09","Cybersécurité","Défense","cours/cybersecurite.html"],["10","Cryptographie","Secrets","cours/cryptographie.html"],["11","Sécurité web","Applications","cours/securite-web.html"],["12","OSINT","Information","cours/osint.html"],["13","Analyse d'incidents","Incidents","cours/analyse-incidents.html"],["14","Projet final","Portfolio","cours/projet-final.html"]
];
const PROJECTS=[...document.querySelectorAll(".project-card-integrated")].map((el,i)=>({id:String(i+1).padStart(2,"0"),name:el.querySelector("p")?.textContent||"Projet "+(i+1),href:el.querySelector("a")?.getAttribute("href")||"projets.html"}));
const AZ=window.AZ=window.AZ||{};
AZ.getProgress=function(){const empty={courses:{},projects:{},favorites:[],xp:0,badges:[],courseLessons:{}};try{const raw=JSON.parse(localStorage.getItem("azProgressV1"));if(!raw||typeof raw!=="object"||Array.isArray(raw))return empty;return{...raw,courses:raw.courses&&typeof raw.courses==="object"&&!Array.isArray(raw.courses)?raw.courses:{},projects:raw.projects&&typeof raw.projects==="object"&&!Array.isArray(raw.projects)?raw.projects:{},favorites:Array.isArray(raw.favorites)?raw.favorites.filter(x=>typeof x==="string").slice(0,100):[],xp:Number.isFinite(Number(raw.xp))?Math.max(0,Math.min(10000000,Number(raw.xp))):0,badges:Array.isArray(raw.badges)?raw.badges.filter(x=>typeof x==="string").slice(0,100):[],courseLessons:raw.courseLessons&&typeof raw.courseLessons==="object"&&!Array.isArray(raw.courseLessons)?raw.courseLessons:{}}}catch(e){return empty}};
AZ.saveProgress=function(s){try{const safe=s&&typeof s==="object"&&!Array.isArray(s)?s:{};localStorage.setItem("azProgressV1",JSON.stringify({...safe,schemaVersion:1}));return true}catch(e){return false}};
AZ.resetProgress=function(){const removed=[];try{for(let i=localStorage.length-1;i>=0;i--){const key=localStorage.key(i);if(key&&["azProgressV1","quizAZProgressV3","azExercisesV1","azGuidedChallengesV1","quizAnswered","quizCorrect"].includes(key)){localStorage.removeItem(key);removed.push(key)}}return{ok:true,removed:removed}}catch(error){return{ok:false,removed:removed,error:error}}};
AZ.exportProgress=function(){try{const data=JSON.stringify(AZ.getProgress(),null,2),blob=new Blob([data],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="code-cybersecurite-progression.json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000)}catch(e){alert("L’export a échoué. Vérifie les autorisations de téléchargement du navigateur.")}};
AZ.importProgress=function(file,callback){function done(ok){if(typeof callback==="function")callback(ok)}if(!file||typeof file.text!=="function"){done(false);return}file.text().then(function(raw){let parsed;try{parsed=JSON.parse(raw)}catch(e){done(false);return}if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)){done(false);return}const clean={courses:{},projects:{},favorites:[],xp:0,badges:[],courseLessons:{}};["courses","projects"].forEach(function(group){const source=parsed[group];if(source&&typeof source==="object"&&!Array.isArray(source))Object.entries(source).slice(0,200).forEach(function(pair){const key=pair[0],value=Number(pair[1]);if(/^[a-zA-Z0-9_-]{1,80}$/.test(key)&&Number.isFinite(value))clean[group][key]=Math.max(0,Math.min(100,Math.round(value)))})});clean.favorites=Array.isArray(parsed.favorites)?parsed.favorites.filter(x=>typeof x==="string").map(x=>x.slice(0,120)).slice(0,100):[];clean.badges=Array.isArray(parsed.badges)?parsed.badges.filter(x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(x)).slice(0,100):[];clean.xp=Math.max(0,Math.min(10000000,Math.round(Number(parsed.xp)||0)));if(parsed.courseLessons&&typeof parsed.courseLessons==="object"&&!Array.isArray(parsed.courseLessons))Object.entries(parsed.courseLessons).slice(0,300).forEach(function(pair){if(/^[0-9]{2}-[0-9]{1,3}$/.test(pair[0])&&pair[1]===true)clean.courseLessons[pair[0]]=true});const ok=AZ.saveProgress(clean);done(ok)}).catch(function(){done(false)})};
AZ.favorite=function(key){const s=AZ.getProgress();s.favorites=s.favorites||[];const i=s.favorites.indexOf(key);i>=0?s.favorites.splice(i,1):s.favorites.push(key);AZ.saveProgress(s);return i<0;};
AZ.courseProgress=function(id,pct){const s=AZ.getProgress();s.courses=s.courses||{};s.badges=s.badges||[];const value=Math.max(0,Math.min(100,Math.round(Number(pct)||0)));s.courses[id]=Math.max(s.courses[id]||0,value);if(s.courses[id]>=100&&!s.badges.includes("course-"+id))s.badges.push("course-"+id);s.xp=Math.max(s.xp||0,Object.values(s.courses).reduce((a,b)=>a+b,0)*2);AZ.saveProgress(s);};
AZ.resume=function(){const s=AZ.getProgress(),progress=s.courses||{};const candidates=COURSES.filter(c=>Number(progress[c[0]])>0&&Number(progress[c[0]])<100);if(!candidates.length)return null;candidates.sort((a,b)=>(Number(progress[b[0]])||0)-(Number(progress[a[0]])||0));return candidates[0]||null;};
AZ.renderProgression=function(){
 const s=AZ.getProgress(),dash=document.querySelector("#dashboard"),coursesRoot=document.querySelector("#coursesProgress");if(!dash||!coursesRoot)return;
 let quiz={answered:0,correct:0,streak:0,best:0,byDomain:{}};
 try{const raw=JSON.parse(localStorage.getItem("quizAZProgressV3")||"null");if(raw&&typeof raw==="object"){quiz.answered=Math.max(0,Number(raw.answered)||0);quiz.correct=Math.max(0,Math.min(quiz.answered,Number(raw.correct)||0));quiz.streak=Math.max(0,Number(raw.streak)||0);quiz.best=Math.max(0,Number(raw.best)||0);quiz.byDomain=raw.byDomain&&typeof raw.byDomain==="object"&&!Array.isArray(raw.byDomain)?raw.byDomain:{}}}catch(e){}
 const values=COURSES.map(c=>Math.max(0,Math.min(100,Number(s.courses[c[0]])||0))),completed=values.filter(p=>p>=100).length,started=values.filter(p=>p>0&&p<100).length,average=Math.round(values.reduce((a,b)=>a+b,0)/COURSES.length),lessons=s.courseLessons&&typeof s.courseLessons==="object"?Object.values(s.courseLessons).filter(v=>v===true).length:0,accuracy=quiz.answered?Math.round(quiz.correct/quiz.answered*100):0;
 let exerciseCount=0;try{const ex=JSON.parse(localStorage.getItem("azExercisesV1")||"{}");exerciseCount=Object.values(ex).filter(v=>v&&v.passed===true).length}catch(e){};let guidedCount=0;try{const g=JSON.parse(localStorage.getItem("azGuidedChallengesV1")||"{}");if(g&&g.passed&&typeof g.passed==="object"&&!Array.isArray(g.passed))guidedCount=Object.values(g.passed).filter(v=>v===true).length}catch(e){}; const cards=[["COURS TERMINÉS",completed+" / "+COURSES.length,"cours terminés"],["PROGRESSION MOYENNE",average+" %","moyenne des cours"],["QUIZ",quiz.answered+"","questions répondues · "+accuracy+" % de réussite"],["EXERCICES VALIDÉS",exerciseCount+"","défis réussis · page Exercices"],["CHALLENGES GUIDÉS",guidedCount+" / 6","missions de cybersécurité validées"],["SÉRIE ACTUELLE",quiz.streak+"","meilleure série : "+quiz.best],["LEÇONS VALIDÉES",lessons+"","leçons marquées comme terminées"],["XP ENREGISTRÉS",String(Number(s.xp)||0),"points stockés sur cet appareil"]];
 dash.replaceChildren();const grid=document.createElement("div");grid.className="cards progress-stats-grid";
 cards.forEach(function(item){const card=document.createElement("article"),tag=document.createElement("span"),value=document.createElement("h3"),desc=document.createElement("p");tag.className="tag";tag.textContent=item[0];value.textContent=item[1];desc.textContent=item[2];card.append(tag,value,desc);grid.appendChild(card)});
 const overview=document.createElement("article");overview.className="progress-overview";const title=document.createElement("h2"),intro=document.createElement("p"),track=document.createElement("div"),fill=document.createElement("span"),summary=document.createElement("p");title.textContent="Vue d’ensemble";intro.className="muted";intro.textContent=completed===COURSES.length?"Tous les cours sont terminés. Tu peux consolider tes acquis avec les quiz et les projets.":started?"Tu as commencé "+started+" cours. Continue l’un d’eux ou démarre le suivant.":"Ta progression apparaîtra après tes premières leçons.";track.className="progress-overview-track";track.setAttribute("role","progressbar");track.setAttribute("aria-label","Progression moyenne des cours");track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","100");track.setAttribute("aria-valuenow",String(average));track.setAttribute("aria-valuetext",average+" % de progression moyenne");fill.style.width=average+"%";track.appendChild(fill);summary.className="progress-overview-label";summary.textContent=average+" % en moyenne · "+completed+" cours terminés · "+started+" cours en cours";overview.append(title,intro,track,summary);grid.appendChild(overview);dash.appendChild(grid);
 const domainSection=document.createElement("section");domainSection.className="domain-stats";const domainTitle=document.createElement("h2");domainTitle.textContent="Résultats par matière";domainSection.appendChild(domainTitle);const domains=Object.entries(quiz.byDomain).filter(e=>e[1]&&typeof e[1]==="object"&&Number(e[1].a)>0).sort((a,b)=>(Number(a[1].c)||0)/Number(a[1].a)-(Number(b[1].c)||0)/Number(b[1].a));
 if(!domains.length){const empty=document.createElement("p");empty.className="muted";empty.textContent="Pas encore de résultats par matière. Réponds à quelques questions dans le quiz pour les afficher ici.";domainSection.appendChild(empty)}
 else{const list=document.createElement("div");list.className="domain-stats-list";domains.forEach(function(e){const name=e[0],d=e[1],attempts=Math.max(0,Number(d.a)||0),correct=Math.max(0,Math.min(attempts,Number(d.c)||0)),pct=attempts?Math.round(correct/attempts*100):0,row=document.createElement("article"),head=document.createElement("div"),label=document.createElement("strong"),score=document.createElement("span"),bar=document.createElement("div"),barFill=document.createElement("span"),caption=document.createElement("p");row.className="domain-stat";head.className="domain-stat-head";label.textContent=name;score.textContent=pct+" %";bar.className="domain-stat-track";bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","Réussite en "+name);bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax","100");bar.setAttribute("aria-valuenow",String(pct));bar.setAttribute("aria-valuetext",pct+" % de bonnes réponses");barFill.style.width=pct+"%";bar.appendChild(barFill);caption.className="muted";caption.textContent=correct+" bonne"+(correct>1?"s":"")+" réponse"+(correct>1?"s":"")+" sur "+attempts;head.append(label,score);row.append(head,bar,caption);list.appendChild(row)});domainSection.appendChild(list)}dash.appendChild(domainSection);
 coursesRoot.replaceChildren();COURSES.forEach(function(c,i){const p=values[i],article=document.createElement("article"),tag=document.createElement("span"),title=document.createElement("h3"),desc=document.createElement("p"),bar=document.createElement("div"),fill=document.createElement("span"),pct=document.createElement("p"),link=document.createElement("a");tag.className="num";tag.textContent=c[0];title.textContent=c[1];desc.textContent=c[2];bar.className="progress-mini";bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","Progression du cours "+c[1]);bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax","100");bar.setAttribute("aria-valuenow",String(p));bar.setAttribute("aria-valuetext",p+" % terminé");fill.style.width=p+"%";bar.appendChild(fill);pct.className="progress-course-percent";pct.textContent=p+" % terminé";link.className="btn";link.href=c[3];link.textContent=p>=100?"Revoir le cours →":p>0?"Continuer →":"Commencer →";article.append(tag,title,desc,bar,pct,link);coursesRoot.appendChild(article)});
 const fav=(s.favorites||[]).filter(k=>typeof k==="string").slice(0,100),favRoot=document.querySelector("#favorites");if(!favRoot)return;favRoot.replaceChildren();if(!fav.length){const empty=document.createElement("p");empty.className="muted";empty.textContent="Aucun favori pour le moment.";favRoot.appendChild(empty)}else fav.forEach(function(k){const article=document.createElement("article"),title=document.createElement("h3"),button=document.createElement("button");title.textContent=k;button.className="btn ghost";button.type="button";button.textContent="Retirer "+k+" des favoris";button.addEventListener("click",function(){AZ.favorite(k);AZ.renderProgression()});article.append(title,button);favRoot.appendChild(article)});
};
AZ.initSearch=function(){
 const box=document.querySelector("#searchBox"),out=document.querySelector("#searchResults"),filter=document.querySelector("#searchType"),status=document.querySelector("#searchStatus");
 if(!box||!out)return;
 try{const params=new URLSearchParams(location.search);const initial=params.get("q");if(initial!==null)box.value=initial.slice(0,200)}catch(e){}
 const items=COURSES.map(c=>({name:c[1],type:"Cours",text:c[2],href:c[3]}));
 out.setAttribute("aria-live","polite");
 function render(){
  const q=(box.value||"").trim().toLocaleLowerCase("fr"),kind=filter?filter.value:"all";
  const results=items.filter(x=>(kind==="all"||kind===x.type)&&(!q||(x.name+" "+x.text).toLocaleLowerCase("fr").includes(q)));
  out.replaceChildren();
  if(!results.length){const empty=document.createElement("div");empty.className="search-empty";const glyph=document.createElement("span");glyph.setAttribute("aria-hidden","true");glyph.textContent="\u{1F50D}";const msg=document.createElement("p");msg.className="muted";msg.textContent=q?"Aucun résultat pour « "+q+" ».":"Aucun résultat dans cette catégorie.";const tip=document.createElement("p");tip.className="muted";tip.textContent="Essaie un autre mot (ex. DNS, Python, Git) ou parcours la liste des cours.";const link=document.createElement("a");link.className="btn";link.href="cours.html";link.textContent="Voir les cours →";empty.append(glyph,msg,tip,link);out.appendChild(empty)}
  results.slice(0,100).forEach(function(x){const card=document.createElement("article"),tag=document.createElement("span"),title=document.createElement("h3"),desc=document.createElement("p"),link=document.createElement("a");tag.className="tag";tag.textContent=x.type;title.textContent=x.name;desc.textContent=x.text;link.className="btn";link.href=x.href;link.textContent="Ouvrir →";card.append(tag,title,desc,link);out.appendChild(card)});
  if(status)status.textContent=results.length+" résultat"+(results.length>1?"s":"")+" affiché"+(results.length>1?"s":"")+".";
 }
 box.addEventListener("input",render);if(filter)filter.addEventListener("change",render);render();
 fetch(new URL("projets.html",location.href)).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.text()}).then(function(markup){const doc=new DOMParser().parseFromString(markup,"text/html");doc.querySelectorAll(".project-card-integrated").forEach(function(card){const name=card.querySelector("h3")?.textContent?.trim();if(!name)return;items.push({name:name,type:"Projets",text:card.querySelector("p")?.textContent?.trim()||"Projet pratique",href:card.querySelector("a")?.getAttribute("href")||"projets.html"})});render()}).catch(function(){if(status)status.textContent="Recherche des cours disponible ; les projets n’ont pas pu être chargés."});
};
window.AZ=AZ;
})();
function syncGlobalNav(){
 const main=document.querySelector("main");
 if(main&&!main.id)main.id="mainContent";
 if(!document.querySelector(".skip-link")&&main){const skip=document.createElement("a");skip.className="skip-link";skip.href="#"+main.id;skip.textContent="Aller directement au contenu";document.body.insertBefore(skip,main)}
 const base="/Le-code-et-la-cybersecurite-de-A-a-Z/";
 const primary=[["Commencer ici","demarrer.html","nav-cta"],["Donner un avis","retour.html","nav-avis"]];
 const more=[["Accueil","index.html"],["Parcours","parcours.html"],["Cours","cours.html"],["Projets","projets.html"],["Quiz","quiz.html"],["Exercices","exercices.html"],["Challenges","exercices.html#guidedChallengeLab"],["Atelier de code","atelier.html"],["Python & SQL","laboratoire-python-sql.html"],["Progression","progression.html"],["Glossaire","glossaire.html"],["Recherche","recherche.html"],["Examens","examens.html"],["Certificats","certificats.html"],["Bibliothèque","bibliotheque.html"],["Ressources","ressources.html"]];
 const h=document.querySelector("header");if(!h)return;
 let n=h.querySelector("nav");if(!n){n=document.createElement("nav");h.appendChild(n)}
 n.id="nav";n.setAttribute("aria-label","Navigation principale");
 n.innerHTML=primary.map(x=>'<a class="'+x[2]+'" href="'+base+x[1]+'">'+x[0]+'</a>').join("")+
 '<details class="nav-more"><summary>Plus <span aria-hidden="true">⌄</span></summary><div class="nav-more-menu">'+more.map(x=>'<a href="'+base+x[1]+'">'+x[0]+'</a>').join("")+'</div></details>';
 const current=location.pathname.split("/").pop()||"index.html";
 n.querySelectorAll("a").forEach(a=>{if(a.getAttribute("href")===base+current||a.getAttribute("href")===base+current+location.hash)a.setAttribute("aria-current","page")});
 const b=h.querySelector(".brand")||h.querySelector("a");if(b){b.className="brand";b.href=base+"index.html";b.innerHTML="<span>&lt;/&gt;</span> LE CODE <b>&amp;</b> LA CYBERSÉCURITÉ"}
 let menu=h.querySelector("#menuBtn");if(!menu){menu=document.createElement("button");menu.id="menuBtn";menu.type="button";menu.textContent="☰";h.appendChild(menu)}
 menu.setAttribute("aria-label","Afficher ou masquer le menu");menu.setAttribute("aria-expanded","false");
 menu.onclick=function(){const open=n.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Fermer le menu":"Afficher ou masquer le menu")};
 n.addEventListener("click",function(e){if(e.target.closest("a")&&window.matchMedia("(max-width: 900px)").matches){n.classList.remove("open");menu.setAttribute("aria-expanded","false")}});
}
syncGlobalNav();

/* Reprise personnalisée : une prochaine étape claire, sans pression ni compte à rebours. */
(function(){
 if(!document.querySelector(".hero")||!document.querySelector("#mainContent")||document.querySelector(".quick-start-card"))return;
 const courses=[["01","HTML","cours/html.html"],["02","CSS","cours/css.html"],["03","JavaScript","cours/javascript.html"],["04","Python","cours/python.html"],["05","Git & GitHub","cours/git-github.html"],["06","SQL","cours/sql.html"],["07","Réseaux","cours/reseaux.html"],["08","Linux","cours/linux.html"],["09","Cybersécurité","cours/cybersecurite.html"],["10","Cryptographie","cours/cryptographie.html"],["11","Sécurité web","cours/securite-web.html"],["12","OSINT","cours/osint.html"],["13","Analyse d'incidents","cours/analyse-incidents.html"],["14","Projet final","cours/projet-final.html"]];
 let saved={courses:{}};try{const v=JSON.parse(localStorage.getItem("azProgressV1")||"{}");if(v&&typeof v==="object")saved=v}catch(e){}
 const vals=courses.map(c=>Math.max(0,Math.min(100,Number(saved.courses&&saved.courses[c[0]])||0)));
 let idx=vals.findIndex(v=>v>0&&v<100);if(idx<0)idx=vals.findIndex(v=>v<100);
 const done=idx<0,course=courses[Math.max(0,idx)],pct=done?100:vals[Math.max(0,idx)];
 const section=document.createElement("section");section.className="progress-starter";section.setAttribute("aria-label","Prochaine étape conseillée");
 const card=document.createElement("div");card.className="quick-start-card";const copy=document.createElement("div"),k=document.createElement("div"),h=document.createElement("h2"),p=document.createElement("p"),bar=document.createElement("div"),fill=document.createElement("span"),a=document.createElement("a");
 k.className="quick-kicker";k.textContent=done?"PARCOURS ACCOMPLI":"TA PROCHAINE ÉTAPE";
 h.textContent=done?"Tu as terminé le parcours de base.":pct>0?"Reprends "+course[1]+".":"Commence par "+course[1]+".";
 p.textContent=done?"Passe aux quiz et aux projets pour consolider tes acquis.":pct>0?"Tu as déjà commencé : continue là où tu en es, à ton rythme.":"Une courte séance suffit. Tu reprends quand tu veux.";
 bar.className="quick-meter";bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","Progression du cours "+course[1]);bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax","100");bar.setAttribute("aria-valuenow",String(pct));bar.setAttribute("aria-valuetext",pct+" % terminé");fill.style.width=pct+"%";bar.appendChild(fill);
 a.className="btn";a.href=done?"quiz.html":course[2];a.textContent=done?"Faire un quiz →":pct>0?"Continuer le cours →":"Commencer le cours →";
 copy.append(k,h,p);if(!done)copy.appendChild(bar);card.append(copy,a);section.appendChild(card);
 const hero=document.querySelector(".hero");hero.parentNode.insertBefore(section,hero.nextSibling);
})();

/* Accueil : montrer d'abord les destinations essentielles, puis les outils facultatifs. */
(function(){
 const home=document.body.classList.contains("home-page");
 if(!home)return;
 const grid=document.querySelector(".home-page .section .cards");
 if(!grid||grid.dataset.simplified==="true")return;
 const cards=Array.from(grid.children);
 if(cards.length<=4)return;
 const extra=document.createElement("details");
 extra.className="extra-tools-disclosure";
 const summary=document.createElement("summary");
 summary.textContent="Autres outils et ressources ("+(cards.length-4)+")";
 const extras=document.createElement("div");
 extras.className="cards";
 cards.slice(4).forEach(card=>extras.appendChild(card));
 extra.append(summary,extras);
 grid.dataset.simplified="true";
 grid.after(extra);
})();

/* PWA : installation facultative et cache hors ligne limité à ce site. */
(function(){
  const base = "/Le-code-et-la-cybersecurite-de-A-a-Z/";
  if (!document.querySelector('link[rel="manifest"]')) {
    const manifest = document.createElement("link");
    manifest.rel = "manifest";
    manifest.href = base + "manifest.webmanifest";
    document.head.appendChild(manifest);
  }
  if (!document.querySelector('meta[name="theme-color"]')) {
    const theme = document.createElement("meta");
    theme.name = "theme-color";
    theme.content = "#101923";
    document.head.appendChild(theme);
  }
  if ("serviceWorker" in navigator && location.protocol === "https:" && location.pathname.startsWith(base)) {
    window.addEventListener("load", function(){
      navigator.serviceWorker.register(base + "sw.js", {scope: base}).catch(function(error){
        console.warn("Le mode hors ligne n’a pas pu être activé.", error);
      });
    }, {once:true});
  }
})();


/* Mode Focus : chargé uniquement sur la page des projets. */
(function(){
  if (!document.querySelector(".project-directory")) return;
  const script = document.createElement("script");
  script.src = "/Le-code-et-la-cybersecurite-de-A-a-Z/learning-focus.js";
  script.defer = true;
  document.head.appendChild(script);
})();

/* Challenges guidés : chargés uniquement sur la page des exercices. */
(function(){
  if (!document.querySelector('#exerciseChoices')) return;
  const script = document.createElement('script');
  script.src = '/Le-code-et-la-cybersecurite-de-A-a-Z/guided-challenges.js';
  script.defer = true;
  document.head.appendChild(script);
})();


/* UX globale : thème système + choix mémorisé, progression de lecture et contrôles clavier. */
(function(){
  "use strict";
  const KEY="azThemePreference";
  let preference="system";
  try {
    const saved=localStorage.getItem(KEY);
    if(saved==="light"||saved==="dark"||saved==="system") preference=saved;
  } catch (_) {}
  const media=window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function applyTheme(){
    const resolved=preference==="system"?(media&&media.matches?"dark":"light"):preference;
    document.documentElement.dataset.theme=resolved;
    document.documentElement.style.colorScheme=resolved;
    const button=document.getElementById("azThemeToggle");
    if(button){
      button.setAttribute("aria-pressed",String(preference!=="system"));
      button.textContent=resolved==="dark"?"☀ Mode clair":"☾ Mode sombre";
      /* Le nom accessible contient le libellé visible (WCAG 2.5.3). */
      button.setAttribute("aria-label",button.textContent.trim());
      button.title=preference==="system"?"Thème automatique":resolved==="dark"?"Mode clair":"Mode sombre";
    }
  }
  function toggleTheme(){
    const current=document.documentElement.dataset.theme || (media&&media.matches?"dark":"light");
    preference=current==="dark"?"light":"dark";
    try{localStorage.setItem(KEY,preference)}catch(_){}
    applyTheme();
  }
  function setup(){
    applyTheme();
    if(media){
      const changed=()=>{if(preference==="system")applyTheme()};
      if(media.addEventListener)media.addEventListener("change",changed);
      else if(media.addListener)media.addListener(changed);
    }
    if(!document.getElementById("azThemeToggle")){
      const header=document.querySelector("body > header");
      if(header){
        const button=document.createElement("button");
        button.id="azThemeToggle";button.type="button";button.className="az-theme-toggle";
        button.addEventListener("click",toggleTheme);
        header.appendChild(button);applyTheme();
      }
    }
    /* Mode de lecture renforcée : réglage local, sans police ni requête externe. */
    const readableKey="azReadableMode";
    let readable=false;
    try{readable=localStorage.getItem(readableKey)==="on"}catch(_){}
    function applyReadable(){
      document.documentElement.dataset.readable=readable?"true":"false";
      const button=document.getElementById("azReadableToggle");
      if(button){
        button.setAttribute("aria-pressed",String(readable));
        button.removeAttribute("aria-label");
        button.title="Police simple, lignes plus aérées, liens soulignés";
        button.textContent=readable?"Texte plus lisible : activé":"Texte plus lisible";
      }
    }
    if(!document.getElementById("azReadableToggle")){
      const header=document.querySelector("body > header");
      if(header){
        const button=document.createElement("button");
        button.id="azReadableToggle";button.type="button";button.className="az-readable-toggle";
        button.addEventListener("click",function(){
          readable=!readable;
          try{localStorage.setItem(readableKey,readable?"on":"off")}catch(_){}
          applyReadable();
        });
        header.appendChild(button);
      }
    }
    /* Les deux commandes d'affichage suivent le flux de la page, sous l'en-tête (le header a un backdrop-filter :
       en position fixe elles étaient calées sur le header, se chevauchaient et masquaient le contenu). */
    (function placeDisplayTools(){
      const header=document.querySelector("body > header");
      const theme=document.getElementById("azThemeToggle");
      const reading=document.getElementById("azReadableToggle");
      if(!header||!theme||!reading||document.getElementById("azMobileTools"))return;
      const box=document.createElement("div");
      box.id="azMobileTools";box.className="az-mobile-tools";
      box.setAttribute("role","group");box.setAttribute("aria-label","Préférences d'affichage");
      header.insertAdjacentElement("afterend",box);
      box.appendChild(theme);box.appendChild(reading);
    })();
    applyReadable();
    if(!document.getElementById("azReadingProgress")){
      const bar=document.createElement("div");bar.id="azReadingProgress";
      /* Barre purement visuelle : les jalons sont annoncés séparément par #azReadingProgressStatus. */
      bar.setAttribute("aria-hidden","true");
      const progressStatus=document.createElement("span");
      progressStatus.className="az-sr-only";
      progressStatus.setAttribute("role","status");
      progressStatus.setAttribute("aria-live","polite");
      progressStatus.setAttribute("aria-atomic","true");
      progressStatus.textContent="Progression de lecture : 0 %";
      document.body.prepend(progressStatus);
      document.body.prepend(bar);
      let scheduled=false,scrollRange=0,lastAnnounced=-1;
      function measure(){scrollRange=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);}
      function update(){
        scheduled=false;
        const value=scrollRange>0?Math.round(Math.max(0,Math.min(1,window.scrollY/scrollRange))*100):0;
        bar.style.setProperty("--reading-progress",value+"%");
        bar.setAttribute("aria-valuenow",String(value));
        /* Annonce uniquement aux jalons de 25 % pour éviter le bavardage au défilement. */
        const milestone=Math.min(100,Math.floor(value/25)*25);
        if(milestone!==lastAnnounced){
          lastAnnounced=milestone;
          progressStatus.textContent="Progression de lecture : "+milestone+" %";
        }
      }
      function scheduleUpdate(){if(!scheduled){scheduled=true;window.requestAnimationFrame(update);}}
      measure();
      window.addEventListener("scroll",scheduleUpdate,{passive:true});
      window.addEventListener("resize",function(){measure();scheduleUpdate();},{passive:true});
      if("ResizeObserver" in window){
        const observer=new ResizeObserver(function(){measure();scheduleUpdate();});
        observer.observe(document.body);
      }
      update();
    }
    /* Chargement différé sans retarder les images visibles dès l'arrivée. */
    const pendingImages=Array.from(document.querySelectorAll("img:not([loading])"));
    /* Lire toutes les géométries avant toute écriture DOM évite les recalculs synchrones répétés. */
    const imageVisibility=pendingImages.map(img=>{
      const rect=img.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    });
    pendingImages.forEach((img,index)=>{
      const initiallyVisible=imageVisibility[index];
      if(!img.hasAttribute("fetchpriority"))img.loading=initiallyVisible?"eager":"lazy";
      if(!img.hasAttribute("decoding"))img.decoding="async";
    });
    /* Nettoyage prudent : seules les clés de cache explicitement temporaires sont supprimées. */
    try{
      for(let i=localStorage.length-1;i>=0;i--){
        const key=localStorage.key(i);
        if(key&&/^azTempCache:/i.test(key)){
          const item=localStorage.getItem(key);
          try{const record=JSON.parse(item);if(record&&record.expiresAt&&record.expiresAt<Date.now())localStorage.removeItem(key)}catch(_){}
        }
      }
    }catch(_){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});
  else setup();
})();


/* Préchargement léger des pages internes au survol ou au focus clavier. */
(function(){
  "use strict";
  const base="/Le-code-et-la-cybersecurite-de-A-a-Z/";
  const prefetched=new Set();
  const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  if(connection&&connection.saveData)return;
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-data: reduce)").matches)return;
  function prefetchFrom(event){
    const link=event.target&&event.target.closest?event.target.closest("a[href]"):null;
    if(!link||link.hasAttribute("download")||link.target&&link.target!=="_self")return;
    if(event.type==="pointerover"&&event.relatedTarget&&link.contains(event.relatedTarget))return;
    let url;
    try{url=new URL(link.href,location.href)}catch(_){return}
    if(url.origin!==location.origin||!url.pathname.startsWith(base))return;
    if(url.pathname===location.pathname&&url.search===location.search)return;
    if(!(/\.html$/.test(url.pathname)||url.pathname.endsWith("/")))return;
    url.hash="";
    const href=url.href;
    if(prefetched.has(href))return;
    prefetched.add(href);
    const hint=document.createElement("link");
    hint.rel="prefetch";
    hint.href=href;
    hint.as="document";
    document.head.appendChild(hint);
  }
  document.addEventListener("pointerover",prefetchFrom,{passive:true});
  document.addEventListener("focusin",prefetchFrom);
})();


/* Navigation longue : bouton de retour en haut, discret et accessible au clavier. */
(function(){
  "use strict";
  function setup(){
    if(document.getElementById("azBackToTop"))return;
    const button=document.createElement("button");
    button.id="azBackToTop";button.type="button";button.className="az-back-to-top";
    button.textContent="↑";button.setAttribute("aria-label","Revenir en haut de la page");
    button.title="Revenir en haut";
    button.hidden=true;
    button.addEventListener("click",function(){
      window.scrollTo({top:0,behavior:window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    });
    document.body.appendChild(button);
    let scheduled=false;
    function update(){
      scheduled=false;
      button.hidden=window.scrollY<480;
    }
    window.addEventListener("scroll",function(){
      if(!scheduled){scheduled=true;window.requestAnimationFrame(update)}
    },{passive:true});
    window.addEventListener("resize",update,{passive:true});
    update();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});
  else setup();
})();

/* Consentement aux cookies facultatifs et Microsoft Clarity.
   Clarity ne se charge jamais avant un accord explicite. */
(function(){
  "use strict";
  const CONSENT_KEY = "azCookieConsentV1";
  const CLARITY_ID = "z0obb8vx9w";
  function readConsent(){
    try {
      const value = localStorage.getItem(CONSENT_KEY);
      return value === "accepted" || value === "rejected" ? value : null;
    } catch (_) { return null; }
  }
  function loadClarity(){
    if (window.clarity || document.querySelector('script[data-clarity-consented="true"]')) return;
    window.clarity = window.clarity || function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.clarity.ms/tag/" + CLARITY_ID;
    script.dataset.clarityConsented = "true";
    const first = document.getElementsByTagName("script")[0];
    if (first && first.parentNode) first.parentNode.insertBefore(script, first);
    else document.head.appendChild(script);
  }
  function saveConsent(value){
    try { localStorage.setItem(CONSENT_KEY, value); } catch (_) {}
    closePanel();
    if (value === "accepted") {
      loadClarity();
      announce("Cookies facultatifs acceptés. Microsoft Clarity est activé.");
    } else {
      announce("Cookies facultatifs refusés. Seuls les éléments nécessaires restent actifs.");
      /* Recharger ferme la session Clarity déjà ouverte si le choix est modifié après acceptation. */
      if (window.clarity || document.querySelector('script[data-clarity-consented="true"]')) {
        window.setTimeout(function(){ window.location.reload(); }, 250);
      }
    }
  }
  let panel, status;
  function announce(message){
    if (!status) {
      status = document.getElementById("azCookieStatus");
      if (!status) {
        status = document.createElement("p");
        status.id = "azCookieStatus";
        status.className = "az-cookie-status";
        status.setAttribute("role","status");
        status.setAttribute("aria-live","polite");
        document.body.appendChild(status);
      }
    }
    status.textContent = message;
    status.hidden = false;
    window.setTimeout(function(){ if(status) status.hidden=true; }, 5000);
  }
  function closePanel(){
    if(panel){ panel.remove(); panel=null; }
  }
  function openPanel(){
    closePanel();
    panel=document.createElement("section");
    panel.className="az-cookie-panel";
    panel.setAttribute("role","dialog");
    panel.setAttribute("aria-modal","false");
    panel.setAttribute("aria-labelledby","azCookieTitle");
    panel.innerHTML =
      '<div class="az-cookie-copy"><h2 id="azCookieTitle">Tes choix de confidentialité</h2>' +
      '<p>Les cookies nécessaires assurent le fonctionnement du site. Avec ton accord, Microsoft Clarity nous aide à comprendre l’utilisation du site grâce à des mesures d’audience et des analyses de navigation. Clarity masque par défaut certains contenus sensibles, mais ce service reste facultatif.</p>' +
      '<p>Tu peux modifier ton choix à tout moment depuis « Gérer les cookies ». Consulte aussi la <a href="confidentialite.html">déclaration de confidentialité</a>.</p></div>' +
      '<div class="az-cookie-actions"><button type="button" data-cookie-choice="accepted">Accepter les cookies facultatifs</button>' +
      '<button type="button" data-cookie-choice="rejected">Refuser les cookies facultatifs</button>' +
      '<button type="button" data-cookie-close="true" class="az-cookie-secondary">Fermer</button></div>';
    document.body.appendChild(panel);
    panel.querySelectorAll("[data-cookie-choice]").forEach(function(button){
      button.addEventListener("click",function(){saveConsent(button.dataset.cookieChoice);});
    });
    panel.querySelector("[data-cookie-close]").addEventListener("click",closePanel);
    /* Ne pas forcer le focus pendant le chargement initial : le panneau n'est pas modal. */
  }
  function addStyles(){
    if(document.getElementById("azCookieStyles")) return;
    const style=document.createElement("style");
    style.id="azCookieStyles";
    style.textContent=
      '.az-cookie-panel{position:fixed;z-index:10000;inset:auto 16px 16px;display:flex;gap:24px;align-items:center;justify-content:space-between;max-width:1100px;margin-inline:auto;padding:22px;border:1px solid #b9c9bd;border-radius:16px;background:#fff;color:#202b35;box-shadow:0 12px 40px #0003;font:15px/1.55 system-ui,sans-serif}' +
      '.az-cookie-copy{max-width:690px}.az-cookie-copy h2{margin:0 0 8px;font-size:20px;color:#202b35}.az-cookie-copy p{margin:7px 0;color:#394651}.az-cookie-copy a{color:#155e3d;text-decoration:underline}' +
      '.az-cookie-actions{display:flex;flex-direction:column;gap:8px;min-width:230px}.az-cookie-actions button,.az-cookie-manage{min-height:42px;padding:10px 14px;border:1px solid #286447;border-radius:8px;background:#17633f;color:#fff;font:600 14px/1.3 system-ui,sans-serif;cursor:pointer}.az-cookie-actions button[data-cookie-choice="rejected"],.az-cookie-secondary{background:#fff!important;color:#202b35!important;border-color:#7b8992!important}.az-cookie-manage{position:fixed;z-index:9998;right:12px;bottom:12px;box-shadow:0 3px 12px #0002}.az-cookie-status{position:fixed;z-index:10001;left:12px;top:76px;max-width:calc(100% - 24px);padding:6px 10px;font-size:13px;pointer-events:none;background:#14251c;color:#fff;border-radius:8px}.az-cookie-status[hidden]{display:none}' +
      '.az-cookie-panel button:focus-visible,.az-cookie-manage:focus-visible{outline:3px solid #1669c7;outline-offset:3px}@media(max-width:760px){.az-cookie-panel{inset:auto 8px 8px;display:block;max-height:85vh;overflow:auto;padding:17px}.az-cookie-actions{margin-top:12px;min-width:0}.az-cookie-manage{right:8px;bottom:8px}body:has(.az-cookie-manage){padding-bottom:72px}}' +
      '.az-cookie-panel{padding:14px 18px;gap:20px;font-size:14px;line-height:1.45}.az-cookie-copy h2{font-size:17px;margin-bottom:4px}.az-cookie-copy p{margin:4px 0}.az-cookie-actions{min-width:260px}@media(max-width:760px){.az-cookie-panel{padding:12px;font-size:13px;max-height:60vh}.az-cookie-copy h2{font-size:16px}.az-cookie-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.az-cookie-actions button{min-height:44px;padding:6px 8px;font-size:13px}.az-cookie-actions .az-cookie-secondary{grid-column:1/-1;min-height:40px}}';
    document.head.appendChild(style);
  }
  function setup(){
    addStyles();
    const manage=document.createElement("button");
    manage.type="button";manage.className="az-cookie-manage";manage.textContent="Gérer les cookies";
    manage.setAttribute("aria-haspopup","dialog");
    manage.addEventListener("click",openPanel);
    document.body.appendChild(manage);
    const choice=readConsent();
    if(choice==="accepted") loadClarity();
    else if(!choice) openPanel();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",setup,{once:true});
  else setup();
})();
