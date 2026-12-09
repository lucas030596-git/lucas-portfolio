'use strict';
const DATA=window.PORTFOLIO;

// Public project presentation. Internal case IDs, encryption and analytics stay stable.
const genericProjects = window.PORTFOLIO_CONFIG?.projectPresentation !== 'branded';
const publicProjects = {
 'accessibility-and-privacy': { slug:'accessibility-and-privacy', title:'Mobile checkout compliance', category:'Accessibility and privacy', number:'05' },
 'goodrec': { slug:'mobile-onboarding', title:'Mobile onboarding', category:'Consumer mobile app', kind:'onboarding', number:'01' },
 'qos': { slug:'network-monitoring', title:'Network monitoring', category:'Internal operations platform', kind:'monitoring', number:'02' },
 'b2b-plans': { slug:'plan-selection', title:'Plan selection', category:'B2B subscription platform', kind:'plans', number:'03' },
 'bulk-assignment': { slug:'bulk-workflows', title:'Bulk workflows', category:'B2B administration platform', kind:'bulk', number:'04' }
};
const openCases=DATA.openCases??Object.create(null);
const extraProjects=Object.fromEntries(Object.entries(DATA.publicCases??{}).filter(([id])=>(Object.hasOwn(DATA.encrypted.cases,id)||Object.hasOwn(openCases,id))&&!Object.hasOwn(publicProjects,id)).map(([id,p],i)=>[id,{...p,number:String(Object.keys(publicProjects).length+i+1).padStart(2,'0')}]));
Object.assign(publicProjects,extraProjects);
const projectIDsBySlug = Object.fromEntries(Object.entries(publicProjects).map(([id,project])=>[project.slug,id]));
function publicProjectHref(id){return '#/'+(genericProjects?publicProjects[id].slug:id);}
function normalizeProjectLinks(){
 for(const anchor of root.querySelectorAll('a[href^="#/"]')){
  const id=anchor.getAttribute('href').slice(2);
  if(genericProjects&&Object.hasOwn(publicProjects,id))anchor.setAttribute('href',publicProjectHref(id));
 }
}
function genericCover(kind,featured=false){
 const motifs={
  onboarding:'<div class="abstract-phones"><div class="abstract-phone"><i></i><b></b><span></span><span></span><em></em></div><div class="abstract-phone"><i></i><b></b><span></span><span></span><span></span><em></em></div><div class="abstract-phone"><i></i><b></b><span></span><span></span><em></em></div></div>',
  monitoring:'<div class="abstract-dashboard"><div class="abstract-sidebar"></div><div class="abstract-dashboard-main"><div class="abstract-stat-row"><i></i><i></i><i></i></div><div class="abstract-chart"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><div class="abstract-table"><i></i><i></i><i></i></div></div></div>',
  plans:'<div class="abstract-plans"><div><i></i><b></b><span></span><span></span><em></em></div><div><i></i><b></b><span></span><span></span><em></em></div><div><i></i><b></b><span></span><span></span><em></em></div></div>',
  accessibility:'<div class="abstract-accessibility"><div><i></i><span></span><span></span><b></b></div><div><i></i><span></span><b></b></div></div>',
  bulk:'<div class="abstract-workflow"><div class="abstract-people"><i></i><i></i><i></i><i></i><i></i><i></i></div><b class="abstract-connector"></b><div class="abstract-summary"><i></i><span></span><span></span><em></em></div></div>'
 };
 return `<div class="${featured?'generic-featured-art':'project-image generic-cover'} generic-${kind}" aria-hidden="true"><div class="generic-cover-grid"></div>${motifs[kind]}</div>`;
}
function extraProjectText(p,k){return esc(p.translations?.[language]?.[k]??p[k]);}
function extraProjectCards(){return Object.entries(extraProjects).map(([id,p])=>`<a class="project" href="${publicProjectHref(id)}" aria-label="${esc(t('Explore case study'))}: ${extraProjectText(p,'title')}">${genericCover(p.kind)}<div class="project-info"><div><h3>${extraProjectText(p,'title')}</h3><p>${extraProjectText(p,'category')}</p></div><span class="arrow" aria-hidden="true">↗</span></div><span class="locked">${t(Object.hasOwn(openCases,id)?'Case study':'Password required · Case study')} ${p.number}</span></a>`).join('');}
function accessibilityProjectCard(){
 return `<a class="project" href="#/accessibility-and-privacy">${genericCover('accessibility')}<div class="project-info"><div><h3>${t('Mobile checkout compliance')}</h3><p>${t('Accessibility and privacy')}</p></div><span class="arrow" aria-hidden="true">↗</span></div><span class="locked">${t('Password required · Case study')} ${publicProjects['accessibility-and-privacy'].number}</span></a>`;
}
function publicProjectNote(){return genericProjects?'<p class="public-project-note">'+t("Project names and previews have been anonymized for confidentiality.")+'</p>':'';}
function genericProjectCards(){
 const project=publicProjects.goodrec;
 return `<a class="project featured generic-featured" href="${publicProjectHref('goodrec')}" aria-label="${t('Explore case study')}: ${t(project.title)}"><div class="featured-copy"><div><span class="tag">${t('Featured case study · Mobile product')}</span><h2>${t('A clearer start.<br>A connected journey.')}</h2><p>${t('Designing sign-up, initial preferences, and the paths that help people return.')}</p></div><div class="project-bottom"><div>${t(project.title)}<br><span class="locked">${t('Password required · Case study')} 01</span></div><span class="arrow" aria-hidden="true">↗</span></div></div>${genericCover('onboarding',true)}</a><div class="projects-grid">${['qos','b2b-plans','bulk-assignment'].map(id=>{const project=publicProjects[id];return `<a class="project" href="${publicProjectHref(id)}" aria-label="${t('Explore case study')}: ${t(project.title)}">${genericCover(project.kind)}<div class="project-info"><div><h3>${t(project.title)}</h3><p>${t(project.category)}</p></div><span class="arrow" aria-hidden="true">↗</span></div><span class="locked">${t('Password required · Case study')} ${project.number}</span></a>`;}).join('')}${accessibilityProjectCard()}${extraProjectCards()}</div>`;
}
function genericProjectGate(slug){
 const project=publicProjects[slug];
 return `<div class="wrap"><a class="back" href="#/projects">← ${t('All projects')}</a><section class="gate animate"><span class="tag">${Object.hasOwn(extraProjects,slug)?extraProjectText(project,'category'):t(project.category)} / ${t('Password required')}</span><h1>${Object.hasOwn(extraProjects,slug)?extraProjectText(project,'title'):t(project.title)}</h1><p>${t('This case study is available with a password. Have one? You can explore the full story below.')}</p><form id="access-form" data-slug="${slug}"><label class="field"><span>${t('Case study password')}</span><input type="password" name="password" autocomplete="current-password" required placeholder="${t('Enter your password')}"></label><button type="submit" class="button">${t('Unlock case study')} <span aria-hidden="true">↗</span></button><p class="form-status error" role="alert"></p></form><div class="page-action">${link(t('Request access'),'mailto:hello@lucasescobar.me?subject='+encodeURIComponent(t('Portfolio case study access')))}</div></section></div>${footer()}`;
}

const languages={en:'en',es:'es',pt:'pt-BR'};
function getLanguage(){
 const requested=new URLSearchParams(location.search).get('lang');
 return Object.hasOwn(languages,requested)?requested:'en';
}
let language=getLanguage();
const t=text=>window.PORTFOLIO_TRANSLATIONS?.[text]?.[['es','pt'].indexOf(language)]??text;
const languageLinks=document.querySelector('#language');
function languageURL(code){
 const url=new URL(location.href);
 if(code==='en')url.searchParams.delete('lang');
 else url.searchParams.set('lang',code);
 return url;
}
function updateLanguageLinks(){
 for(const link of languageLinks.querySelectorAll('[data-language]')){
  link.href=languageURL(link.dataset.language).href;
  if(link.dataset.language===language)link.setAttribute('aria-current','true');
  else link.removeAttribute('aria-current');
 }
}
function updateLanguage(){
 document.documentElement.lang=languages[language];
 languageLinks.setAttribute('aria-label',t('Language'));
 document.querySelector('.skip').textContent=t('Skip to content');
 document.querySelector('.brand').setAttribute('aria-label',t('Lucas Escobar home'));
 document.querySelector('.nav nav').setAttribute('aria-label',t('Main navigation'));
 document.querySelectorAll('[data-nav-label]').forEach(label=>{
  label.textContent=t(label.dataset.navLabel);
 });
}
const root=document.querySelector('main');
const lightbox=document.querySelector('#lightbox');
const unlocked=Object.create(null);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=s=>/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(s)?s:'assets/'+s;
const LINKEDIN='https://www.linkedin.com/in/lucasescobar-uxuidesigner/';
const CV='https://www.dropbox.com/scl/fi/fpqngu2htqx3f43pbw84t/CV-Lucas-Escobar-Product-Designer.pdf?rlkey=pfjb8fpx0lw7br0qf4uusk5in&st=hapngzck&dl=1';
let route='home';
function image(name,alt,cls='',lazy=true,width,height){return `<img src="${asset(name)}" alt="${esc(alt)}" class="${cls}" ${width&&height?`width="${Number(width)}" height="${Number(height)}"`:''} ${lazy?'loading="lazy"':''} decoding="async">`;}
const link=(label,href)=>`<a class="text-link" href="${href}">${label}<span aria-hidden="true">↗</span></a>`;
function footer(){return `<div class="wrap"><section class="cta" aria-label="${t("Contact Lucas")}"><div class="cta-top"><h2>${t("Good work starts<br>with a conversation.")}</h2><a class="big-arrow" href="#/contact" aria-label="${t("Start a conversation with Lucas")}">↗</a></div><div class="cta-bottom"><p>${t("Working on a product challenge?<br>I’d like to hear what you’re thinking.")}</p><a class="email" href="mailto:hello@lucasescobar.me">hello@lucasescobar.me</a></div></section><footer class="footer"><span>© ${new Date().getFullYear()} Lucas Escobar · ${t("Built with intention.")}</span><div class="footer-links"><button type="button" class="cookie-footer-link" data-cookie="open">${t("Cookie choices")}</button><a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn ↗</a><a href="${CV}" target="_blank" rel="noopener">${t("Résumé")} ↗</a><a href="#/about">${t("Colombia · Working remotely")}</a></div></footer></div>`;}
function projectCover(kind){
 const top=label=>`<div class="cover-top"><span class="cover-brand">holafly</span><span>${label}</span></div>`;
 const foot=label=>`<div class="cover-foot"><span>${t("HOLΑFLY / PRODUCT DESIGN")}</span><span>${label}</span></div>`;
 if(kind==='qos')return `<div class="project-image case-cover cover-qos">${top(t("QoS Monitoring"))}<div class="cover-title">${t("From signal<br><em>to clarity.</em>")}</div><span class="cover-caption">${t("A clearer view of network incidents.")}</span><div class="cover-screen qos-screen">${image('qos-overview.png',t("QoS Monitoring interface with incident overview and investigation table"))}</div>${foot(t("DETECT → INVESTIGATE"))}</div>`;
 if(kind==='plans')return `<div class="project-image case-cover cover-plans">${top(t("Plans Redesign"))}<div class="cover-title">${t("The right<br>plan,<br><em>made clear.</em>")}</div><span class="cover-caption">${t("Compare.<br>Choose.<br>Keep moving.")}</span><div class="cover-screen plans-screen">${image('plans-cover.png',t("Holafly mobile screens for comparing plans and completing a purchase"))}</div>${foot(t("COMPARE → CHOOSE"))}</div>`;
 return `<div class="project-image case-cover cover-bulk">${top(t("Bulk Assignment"))}<div class="cover-title">${t("One plan.<br><em>Many people.</em>")}</div><span class="cover-caption">${t("A guided flow, from selection to assignment.")}</span><div class="bulk-path" aria-hidden="true"><span>${t("01 / Select")}</span><span>${t("02 / Review")}</span><span>${t("03 / Assign")}</span></div><div class="cover-screen bulk-screen">${image('bulk-1.webp',t("Holafly user management interface for assigning plans in bulk"))}</div><div class="cover-screen bulk-detail">${image('bulk-cover.png',t("Detail of selected users in the bulk assignment flow"))}</div>${foot(t("SELECT → ASSIGN"))}</div>`;
}
function projects(){if(genericProjects)return genericProjectCards();return `<a class="project featured" href="#/goodrec" aria-label="${t("Read GoodRec onboarding case study")}"><div class="featured-copy"><div><span class="tag">${t("Featured case study · Mobile product")}</span><h2>${t("A better start.<br>A clearer way<br>to play.")}</h2><p>${t("Designing the paths between signing up, finding games, and coming back to GoodRec.")}</p></div><div class="project-bottom"><div>${t("GoodRec — Onboarding")}<br><span class="locked">${t("Password required · Case study")} 01</span></div><span class="arrow" aria-hidden="true">↗</span></div></div><div class="featured-art"><span class="art-label">${t("GoodRec / From sign-up to setup")}</span>${image(DATA.images.location,t("GoodRec location selection"))}${image(DATA.images.welcome,t("GoodRec welcome screen"))}${image(DATA.images.sport,t("GoodRec sport preferences"))}<span class="art-foot">${t("01 — 05 / Selected work")}</span></div></a><div class="projects-grid"><a class="project qos-project" href="#/qos" aria-label="${t("Read Holafly QoS Monitoring case study")}">${projectCover('qos')}<div class="project-info"><div><h3>${t("Holafly QoS Monitoring")}</h3><p>${t("Holafly · Incident detection and investigation")}</p></div><span class="arrow" aria-hidden="true">↗</span></div><span class="locked">${t("Password required · Case study")} ${publicProjects.qos.number}</span></a><a class="project" href="#/b2b-plans">${projectCover('plans')}<div class="project-info"><div><h3>${t("HBC Plans Redesign")}</h3><p>${t("Holafly · B2B product experience")}</p></div><span class="arrow" aria-hidden="true">↗</span></div><span class="locked">${t("Password required · Case study")} ${publicProjects['b2b-plans'].number}</span></a><a class="project" href="#/bulk-assignment">${projectCover('bulk')}<div class="project-info"><div><h3>${t("HBC Bulk Assignment")}</h3><p>${t("Holafly · B2B workflows")}</p></div><span class="arrow" aria-hidden="true">↗</span></div><span class="locked">${t("Password required · Case study")} ${publicProjects['bulk-assignment'].number}</span></a>${accessibilityProjectCard()}${extraProjectCards()}</div>`;}

const aiExperiments=[
 {title:'Figma to portfolio',status:'Personal workflow',description:'Updating case studies manually creates friction between the source design and the published story. I connected Figma with coding agents to support updates to this portfolio.',steps:['Figma','Context','Agent','Review','Portfolio'],stack:'Figma · MCP · Codex · GitHub'},
 {title:'Design QA assistant',status:'In exploration',description:'I am exploring how agents can inspect design files, identify potential inconsistencies and surface issues for a designer to verify before handoff.',steps:['Design file','Checks','Findings','Human review'],stack:'Figma · Claude'},
 {title:'Reusable AI skills',status:'Tools in use',description:'I use reusable instruction sets for design tasks such as interface exploration, design systems and web guidelines. I adapt them to the problem rather than treating their output as a final decision.',steps:['Task','Skill','Draft','Refine'],stack:'Markdown · Codex'},
 {title:'Research and product thinking',status:'Personal workflow',description:'I use AI to organize research questions, compare interaction patterns and challenge assumptions. I verify sources and distinguish hypotheses from evidence before making product decisions.',steps:['Question','Explore','Validate','Decide'],stack:'ChatGPT · Research'}
];
function aiLabTeaser(){return `<section class="wrap ai-teaser"><div class="ai-teaser-inner"><div class="ai-evidence"><p class="eyebrow">AI LAB / 2026</p><div class="ai-art"><svg class="ai-wires" viewBox="0 0 400 290" preserveAspectRatio="none" aria-hidden="true"><path d="M 90 63 H 310 V 225 H 90 V 63" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="5 5"/><circle cx="200" cy="63" r="4" fill="currentColor"/><circle cx="200" cy="225" r="4" fill="currentColor"/></svg><div class="ai-art-card ai-art-design"><span class="ai-art-label">01 / FIGMA</span><strong>${t('Design context')}</strong><div class="ai-mini-wire" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><span class="ai-art-small">${t('Workflow illustration')}</span></div><div class="ai-art-card ai-art-review"><span class="ai-art-label">02 / REVIEW</span><strong>${t('Human review')}</strong><ul><li>✓ ${t('Scope')}</li><li>✓ ${t('Content')}</li><li>✓ ${t('Approval')}</li></ul></div><div class="ai-art-card ai-art-code"><span class="ai-art-label">03 / AGENT</span><strong>app.js</strong><code>function aiLabTeaser() {<br>&nbsp;return &#96;...&#96;;<br>}</code><span class="ai-art-small">HTML · CSS · JS</span></div><a class="ai-art-card ai-art-result" href="https://github.com/lucas030596-git/lucas-portfolio/pull/18" target="_blank" rel="noopener"><span class="ai-art-label">04 / GITHUB ↗</span><strong>PR #18 · Merged</strong><span class="ai-art-small">+204 / −3 · 4 ${t('Files')}</span><span class="ai-art-proof">${t('View real pull request')} ↗</span></a></div><span class="ai-evidence-caption">${t('From design context to shipped code')}</span></div><div class="ai-teaser-copy"><h2>${t('Better workflows. More room for design.')}</h2><p>${t('I use AI to explore alternatives, connect tools and turn design decisions into working software. The goal is not to automate judgment, but to make more room for it.')}</p>${link(t('Explore the AI Lab'),'#/ai-lab')}</div></div></section>`;}

function aiLab(){return `<div class="wrap ai-lab"><header class="page-heading animate"><p class="eyebrow">AI Lab / ${t('An evolving design practice')}</p><h1>${t('Better workflows. More room for design.')}</h1><p>${t('I use AI to explore alternatives, connect tools and turn design decisions into working software. The goal is not to automate judgment, but to make more room for it.')}</p></header><section aria-label="${t('Selected experiments')}"><div class="section-top"><p class="eyebrow">${t('Selected experiments')}</p><span class="right">01 — 04</span></div><div class="ai-grid">${aiExperiments.map((e,i)=>`<article class="ai-card"><div class="ai-diagram"><span class="ai-diagram-index" aria-hidden="true">0${i+1} / WORKFLOW</span><ol>${e.steps.map(step=>`<li>${t(step)}</li>`).join('')}</ol></div><div class="ai-copy"><p class="eyebrow">${t(e.status)}</p><h3>${t(e.title)}</h3><p>${t(e.description)}</p><p class="ai-stack">${e.stack}</p></div></article>`).join('')}</div><p class="ai-note">${t('These diagrams describe workflows, not measured performance.')}</p></section><section class="ai-principles"><h2>${t('How I work with AI')}</h2><div class="ai-principles-grid">${[['Frame the problem first.','Give agents context and constraints, not just a request for output.'],['Keep decisions human.','Review generated work for usability, accessibility, accuracy and fit.'],['Build responsibly.','Protect confidential material and test changes before publishing.']].map(([h,p],i)=>`<div><p class="eyebrow">0${i+1}</p><h3>${t(h)}</h3><p>${t(p)}</p></div>`).join('')}</div></section></div>${footer()}`;}

function home(){return `<div class="wrap"><section class="hero animate"><p class="eyebrow"><span class="dot" aria-hidden="true"></span> ${t("Product Designer · Colombia · Working worldwide")}</p><h1>${t("Designing with curiosity,")}<br><span class="hero-line">${t("clarity,")} <span class="hero-pill" aria-hidden="true">↗</span></span><em>${t("and purpose.")}</em></h1><div class="hero-bottom"><p class="intro">${t("I'm a Product Designer with 7 years of experience in design, turning ambiguous problems into intuitive digital products that work for both people and businesses.")}</p><div class="hero-aside">${image('lucas.webp','Lucas Escobar','portrait',false)}<div class="person"><strong>Lucas Escobar</strong><br>${t("Product Designer at Holafly")}<br>${t("Freelance design for GoodRec")}</div></div></div></section><section class="work" aria-label="${t("Selected work")}"><div class="section-top"><p class="eyebrow">${t("Selected work")} <span aria-hidden="true">↓</span></p><span class="right">${t("Different kinds of complexity.")}</span></div>${publicProjectNote()}${projects()}</section></div>${aiLabTeaser()}<section class="approach"><div class="wrap approach-grid"><p class="eyebrow">${t("How I think / How I work")}</p><div><h2>${t("The happy path is<br>only the beginning.")}</h2><div class="principles"><div><span class="index">${t("01 / Ask better questions")}</span><h3>${t("Make the decision explicit.")}</h3><p>${t("What needs to happen now? What can wait? I work with product and engineering to turn those questions into a clear direction.")}</p></div><div><span class="index">${t("02 / Design for continuity")}</span><h3>${t("Keep people moving.")}</h3><p>${t("Interrupted sessions, missing information, and empty states deserve the same care as the ideal experience.")}</p></div></div></div></div></section><div class="wrap"><section class="about-strip"><p>${t("From mobile onboarding to business tools, I connect the larger product journey with the details that make it work.")}</p>${link(t("A little more about me"),'#/about')}</section></div>${footer()}`;}
function listing(){return `<div class="wrap"><header class="page-heading animate"><p class="eyebrow">${t("Selected work / 2026")}</p><h1>${t("Different challenges.<br>One thoughtful approach.")}</h1><p>${t("A closer look at the problems, decisions, and details behind my work.")}</p></header><section class="work" aria-label="${t("All projects")}">${publicProjectNote()}${projects()}</section></div>${footer()}`;}
function about(){
 const roles=[
  {company:'GoodRec',role:t("Freelance Product Designer"),period:t("Oct 2026 — Present"),summary:t("Designing a clearer start for a community built around pickup games."),detail:t("My work covers sign-up, initial preferences, interrupted registrations, and existing accounts with missing information. I map the scenarios around the main journey, including cities with no games, city suggestions, and the invitation to become a host after onboarding."),contribution:t("Benchmarking, user flows, a state matrix, interface design, and implementation documentation — developed with product, engineering, and content."),tags:[t("Mobile onboarding"),t("Returning users"),t("Recovery states")]},
  {company:'Holafly',role:t("Product Designer"),period:t("Jan 2024 — Present"),summary:t("Connecting customer experiences with the operational systems behind them."),detail:t("I design B2B platforms, internal tools, and customer-facing experiences across web and mobile. The work means understanding the needs of product, engineering, operations, and regional teams, then translating them into flows people can use."),contribution:t("I led the design of Holafly Hub 2.0, covering customers, eSIM plans, users, and operational workflows. My B2B work includes bulk plan assignment, permissions, fraud management, and payment-status scenarios. I also designed experiences for the Japanese market, working with regional stakeholders to adapt flows and priorities."),tags:[t("B2B platforms"),t("Internal tools"),t("Regional experiences")]},
  {company:'VML',role:t("Product Designer"),period:t("Jan — Feb 2024"),summary:t("Turning partner requirements into a dashboard for Mastercard."),detail:t("At VML, I designed an internal dashboard experience for Mastercard and its partner network. I worked with stakeholders to define requirements and translate business needs into clear product flows."),contribution:t("The work spanned workshops, user flows, wireframes, high-fidelity interfaces, interactive prototypes, and design specifications for development handoff."),tags:[t("Partner dashboard"),t("Stakeholder alignment"),t("End-to-end design")]},
  {company:'Dynamic Devs',role:t("Product Designer"),period:t("Aug — Nov 2023"),summary:t("Expanding from individual interfaces to reusable product patterns."),detail:t("I designed conversational interfaces, dashboards, websites, and marketing experiences for international clients, collaborating with developers and stakeholders throughout delivery."),contribution:t("I designed and supported the implementation of a chatbot experience, established and maintained the Gepeto Design System, and reviewed implementations to keep the final product consistent with the design."),tags:[t("Conversational UI"),t("Design systems"),t("Design QA")]},
  {company:'Wunderman Thompson Studios',role:t("Product Designer"),period:t("Aug 2022 — Jul 2023"),summary:t("Building my interface craft in multidisciplinary agency teams."),detail:t("I designed responsive websites, landing pages, campaign experiences, and high-fidelity interfaces for global brands. Working alongside content, strategy, and development teams taught me to connect visual decisions with a broader brief."),contribution:t("I created wireframes, prototypes, interface concepts, and mockups for client presentations and commercial proposals."),tags:[t("Responsive websites"),t("Campaign experiences"),t("Visual design")]},
  {company:'GoDigg',role:t("Product Designer"),period:t("Aug 2021 — Jul 2022"),summary:t("Shaping digital experiences across very different industries."),detail:t("I designed websites and digital experiences for clients in real estate, cryptomining, and technology. This work combined interface design with brand and visual design across client projects."),contribution:t("I redesigned the GoDigg and Ethnovate websites and designed a lead-generation strategy and digital experience for a mining-sector application, alongside landing pages, wireframes, and high-fidelity prototypes."),tags:[t("Website redesigns"),t("Lead generation"),t("Brand & interface")]}
 ];
 return `<div class="wrap"><header class="page-heading animate"><p class="eyebrow">${t("About / Lucas Escobar")}</p><h1>${t("From visual craft<br>to product thinking.")}</h1><p>${t("A foundation in graphic design. A journey through agencies, digital products, and the systems that connect them.")}</p></header><section class="about-page about-intro"><div>${image('lucas.webp',t("Portrait of Lucas Escobar"),'about-photo',false)}<p class="about-photo-note">${t("Based in Medellín, Colombia.<br>Working across teams, markets, and time zones.")}</p></div><div><p class="about-lead">${t("I’m Lucas, a Product Designer whose work has grown from websites and visual interfaces to the decisions behind complex digital products.")}</p><p>${t("My background in graphic design shaped my attention to composition, hierarchy, and detail. Agency roles at GoDigg, Wunderman Thompson Studios, and Dynamic Devs gave me experience across industries and formats — from responsive websites and campaigns to dashboards, conversational interfaces, and design systems.")}</p><p>${t("At VML, I brought that experience into a partner dashboard for Mastercard. At Holafly, my scope expanded to B2B platforms, internal tools, and regional customer experiences. Today, I also work with GoodRec on mobile onboarding and the paths that help people find their way back into the product.")}</p><p>${t("Across these roles, I’ve become increasingly interested in what sits behind the interface: defining the problem with stakeholders, making trade-offs with engineering, and designing for the scenarios that are easy to overlook.")}</p><div class="about-resume">${link(t("View my résumé"),CV)}</div></div></section><section class="career-section" aria-labelledby="career-title"><div class="career-heading"><p class="eyebrow">${t("Experience / The journey so far")}</p><h2 id="career-title">${t("Different teams.<br>A growing perspective.")}</h2></div><ol class="career-list">${roles.map((job,i)=>`<li class="career-row"><div class="career-company"><span class="index">${String(i+1).padStart(2,'0')} / ${esc(job.period)}</span><h3>${esc(job.company)}</h3><p>${esc(job.role)}</p></div><div class="career-detail"><h4>${esc(job.summary)}</h4><p>${esc(job.detail)}</p><p>${esc(job.contribution)}</p><ul class="career-tags" aria-label="${t("Areas of work")}">${job.tags.map(tag=>`<li>${esc(tag)}</li>`).join('')}</ul></div></li>`).join('')}</ol></section><section class="career-foundation" aria-label="${t("Education and life outside work")}"><div><p class="eyebrow">${t("The foundation")}</p><h2>${t("Trained in design.<br>Always learning.")}</h2><p>${t("I studied Graphic Design at Universidad Católica Luis Amigó. I’ve continued building my practice through learning in user experience and design systems, and I use AI-assisted workflows and rapid prototyping to explore and communicate ideas.")}</p></div><div><p class="eyebrow">${t("Away from the screen")}</p><h2>${t("Still curious.")}</h2><p>${t("Outside work, I’m usually reading, learning Portuguese, or working on my chess. I enjoy activities that reward patience, attention, and seeing things from another perspective.")}</p></div></section></div>${footer()}`;
}
function contact(){return `<div class="wrap"><header class="page-heading animate"><p class="eyebrow">${t("Contact / Open a conversation")}</p><h1>${t("What are you<br>working on?")}</h1></header><div class="contact-grid"><div class="contact-copy"><p>${t("A product that needs untangling, a team looking for a designer, or an idea worth exploring — let’s talk.")}</p>${image('lucas.webp','Lucas Escobar','portrait')}<p class="contact-location">Lucas Escobar<br>${t("Medellín, Colombia · Remote")}</p>${link(t("Find me on LinkedIn"),LINKEDIN)}</div><form id="contact-form"><label class="field"><span>${t("Your name")}</span><input name="name" autocomplete="name" placeholder="${t("What should I call you?")}" required maxlength="150"></label><label class="field"><span>${t("Email address")}</span><input name="email" type="email" autocomplete="email" placeholder="${t("you@company.com")}" required maxlength="254"></label><label class="field"><span>${t("What’s on your mind?")}</span><textarea name="message" placeholder="${t("A little about your project or opportunity…")}" required maxlength="6000"></textarea></label><button type="submit" class="button">${t("Create email draft")} <span aria-hidden="true">↗</span></button><p class="form-note">${t("Opens your email app. You review and send the message there.")}</p><p id="contact-status" class="form-status" role="status"></p></form></div></div>${footer()}`;}
function zoomImage(name,alt,width,height){return `<button type="button" class="zoom" data-image="${esc(name)}" data-caption="${esc(alt)}" aria-label="${esc(t("Enlarge"))}: ${esc(alt)}">${image(name,alt,'',true,width,height)}</button>`;}
function phones(items){return `<div class="phone-gallery" role="region" aria-label="Project screens; swipe to explore on mobile" tabindex="0">${items.map(([key,caption])=>`<figure>${zoomImage(DATA.images[key],caption)}<figcaption>${esc(caption)}</figcaption></figure>`).join('')}</div>`;}
function caseGallery(items){return `<div class="case-gallery ${items.length===1?'single':''}">${items.map(item=>`<figure>${item.label?`<p class="index case-frame-label">${esc(item.label)}</p>`:""}${zoomImage(item.image,item.alt||item.caption,item.width,item.height)}<figcaption><span>${esc(item.caption)}</span>${item.source?`<a class="source-download" href="${asset(item.source)}" download>${t("Download source PDF")} ↗</a>`:''}</figcaption></figure>`).join('')}</div>`;}
function caseEvidence(items,title){return `<details class="case-evidence"><summary>${esc(title)}</summary>${caseGallery(items)}</details>`;}
function localizeCase(c, locale) {
 const copy = c.translations?.[locale];
 if (!copy) return { content: c, locale: 'en' };
 const sections = c.sections.map((section, index) => {
  const translation = copy.sections?.[index];
  if (!translation) return section;
  const localized = { ...section, ...translation };
  for (const field of ['gallery', 'evidence']) {
   if (section[field] && translation[field]) {
    localized[field] = section[field].map((media, i) => ({ ...media, ...translation[field][i] }));
   }
  }
  return localized;
 });
 return { content: { ...c, ...copy, sections }, locale };
}
function renderCase(source,slug){const {content:c,locale}=localizeCase(source,language);const label=text=>locale==='en'?text:t(text);const meta=[['Role',c.responsibilities],['Product',c.product],['Platform',c.platforms],...(c.period?[['Timeline',c.period]]:[]),...(c.status?[['Status',c.status]]:[])];return `${language===locale?'':`<div class="wrap"><p class="form-note">${t('Full case study in English.')}</p></div>`}<article class="wrap" lang="${languages[locale]}"><a class="back" href="#/projects">← ${label("All projects")}</a><header class="case-head animate"><p class="eyebrow">${esc(c.eyebrow||(slug==='goodrec'?'01 / Mobile onboarding':'Holafly / B2B product design'))}</p><h1>${esc(c.title)}</h1></header><div class="case-summary"><div class="lead">${c.intro.map(p=>`<p>${esc(p)}</p>`).join('')}</div><dl class="case-meta">${meta.map(([k,v])=>`<div><dt>${esc(label(k))}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>${slug==='goodrec'?`<nav class="case-overview" aria-label="${label("Case study sections")}"><a href="#section-0" data-section="section-0">${esc(label("The problem"))} ↓</a><a href="#section-3" data-section="section-3">${esc(label("Returning users"))} ↓</a><a href="#section-4" data-section="section-4">${esc(label("No games nearby"))} ↓</a><a href="#section-7" data-section="section-7">${esc(label("Outcomes & validation"))} ↓</a></nav>`:''}${c.overview?`<nav class="case-overview" aria-label="${label("Case study sections")}">${c.overview.map(([label,i])=>`<a href="#section-${i}" data-section="section-${i}">${esc(label)} ↓</a>`).join('')}</nav>`:''}${c.sections.map((s,i)=>`<section class="case-row" id="section-${i}"><p class="case-label">${String(i+1).padStart(2,'0')} / ${esc(s.label)}</p><div class="case-copy">${s.heading?`<h2>${esc(s.heading)}</h2>`:''}${s.html||''}${s.stats?`<div class="metrics">${s.stats.map(([n,t])=>`<div class="metric"><strong>${esc(n)}</strong><p>${esc(t)}</p></div>`).join('')}</div>`:''}${s.steps?`<div class="steps">${s.steps.map(([h,t])=>`<div class="step"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div>`:''}</div>${s.gallery?(slug==='post-game-feedback'&&i===1?caseEvidence(s.gallery,label('View current flow screenshots')):caseGallery(s.gallery)):''}${s.evidence?caseEvidence(s.evidence,s.evidenceTitle||label('Explore supporting material')):''}${s.phones?phones(s.phones):''}${s.image?`<figure class="case-media">${zoomImage(s.image,s.imageAlt||s.label+' — Holafly B2B interface')}<figcaption>${esc(s.caption||s.label+' · Holafly B2B Center')}</figcaption></figure>`:''}${s.video?`<div class="video video-placeholder"><p>${t("Video hosted by YouTube. Loading it connects your browser to YouTube.")}</p><button type="button" class="button" data-youtube="${esc(s.video)}">${t("Load YouTube video")}</button></div>`:''}${s.note?`<p class="case-note">${esc(s.note)}</p>`:''}${slug==='goodrec'&&i===2?`<section class="case-demo" aria-labelledby="goodrec-demo-title"><div class="case-demo-heading"><h3 id="goodrec-demo-title">${esc(label("The first-time journey, in motion."))}</h3><p>${esc(label("An animated walkthrough of sign-up and initial setup."))}</p></div><iframe class="goodrec-demo-frame" src="assets/goodrec-demo/index.html" title="${esc(label("GoodRec onboarding animated walkthrough"))}" loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe><p class="case-demo-note">${esc(label("40-second walkthrough · Press play to explore the first-time experience."))}</p></section>`:''}</section>`).join('')}<nav class="case-next" aria-label="${label("Project navigation")}"><a href="#/projects">← ${label('Selected work')}</a><a href="${slug==='goodrec'?'#/b2b-plans':'#/goodrec'}">${label(slug==='goodrec'?'Next: HBC Plans Redesign':'Explore GoodRec Onboarding')} ↗</a></nav></article>${footer()}`;}
function gate(slug){if(genericProjects||slug==='accessibility-and-privacy'||Object.hasOwn(extraProjects,slug))return genericProjectGate(slug);const cases={'goodrec':[t("GoodRec / Password required"),'GoodRec<br>Onboarding'],'qos':[t("Holafly / Password required"),t("Holafly QoS<br>Monitoring")],'b2b-plans':[t("Holafly / Password required"),t("HBC Plans<br>Redesign")],'bulk-assignment':[t("Holafly / Password required"),t("HBC Bulk<br>Assignment")]},[label,title]=cases[slug];return `<div class="wrap"><a class="back" href="#/projects">← ${t("All projects")}</a><section class="gate animate"><span class="tag">${label}</span><h1>${title}</h1><p>${t("This case study is available with a password. Have one? You can explore the full story below.")}</p><form id="access-form" data-slug="${slug}"><label class="field"><span>${t("Case study password")}</span><input type="password" name="password" autocomplete="current-password" required placeholder="${t("Enter your password")}"></label><button type="submit" class="button">${t("Unlock case study")} <span aria-hidden="true">↗</span></button><p class="form-status error" role="alert"></p></form><div class="page-action">${link(t("Request access"),'mailto:hello@lucasescobar.me?subject='+encodeURIComponent(t('Portfolio case study access')))}</div></section></div>${footer()}`;}
function getRoute(){const hash=location.hash;if(!hash||hash==='#/')return 'home';if(!hash.startsWith('#/'))return null;const candidate=hash.slice(2).split('?')[0]||'home';return Object.hasOwn(projectIDsBySlug,candidate)?projectIDsBySlug[candidate]:candidate;}
const cookiePanel = document.querySelector('#cookie-panel');
let cookieOpener = null;
let cookiePanelLanguage;
function updateCookiePanel() {
 const consent = window.PORTFOLIO_CONSENT;
 if (!consent) return;
 cookiePanel.hidden = !cookieOpener && consent.choice() !== null;
 if (cookiePanel.hidden) { cookiePanel.innerHTML = ''; cookiePanelLanguage = undefined; return; }
 if (cookiePanelLanguage === language) return;
 cookiePanelLanguage = language;
 cookiePanel.innerHTML = `<h2 id="cookie-heading" tabindex="-1">${t('Cookie choices')}</h2>
 <p>${t('I use optional Google Analytics cookies to understand which pages and projects people visit. You can browse the whole site either way.')} <a href="#/privacy">${t('Cookie notice')}</a></p>
 <div class="cookie-actions"><button type="button" class="button button-secondary" data-cookie="reject">${t('Reject analytics')}</button><button type="button" class="button" data-cookie="accept">${t('Allow analytics')}</button></div>`;
}
function closeCookiePanel() {
 const restoreFocus = cookiePanel.contains(document.activeElement);
 const target = cookieOpener?.isConnected ? cookieOpener : root;
 cookieOpener = null;
 updateCookiePanel();
 if (restoreFocus) target.focus({preventScroll:true});
}
document.addEventListener('click', event => {
 const button = event.target.closest('[data-cookie]');
 if (!button) return;
 const action = button.dataset.cookie;
 if (action === 'open') {
  cookieOpener = button;
  updateCookiePanel();
  cookiePanel.querySelector('h2').focus({preventScroll:true});
  return;
 }
 window.PORTFOLIO_CONSENT.set(action === 'accept');
 closeCookiePanel();
});
cookiePanel.addEventListener('keydown', event => {
 if (event.key !== 'Escape' || window.PORTFOLIO_CONSENT.choice() === null) return;
 event.preventDefault();
 closeCookiePanel();
});
window.addEventListener('portfolio-consent-change', () => {
 if (!cookiePanel.contains(document.activeElement)) updateCookiePanel();
});
function cookieNotice() {
 return `<div class="wrap"><header class="page-heading"><h1>${t('Cookie notice')}</h1><p>${t('How this portfolio uses cookies and similar storage.')}</p></header>
 <div class="cookie-notice">
 <section><h2>${t('Your choice')}</h2><p>${t('This site stores your preference in your browser for up to 180 days using local storage. You can change or withdraw it at any time using Cookie choices in the footer.')}</p><button type="button" class="button" data-cookie="open">${t('Cookie choices')}</button></section>
 <section><h2>${t('Optional analytics')}</h2><p>${esc(t('If you consent, Google Analytics can set _ga to distinguish browsers and _ga_<id> to keep track of sessions. This site sets those cookies to expire after 180 days.'))}</p><p>${t('Google receives analytics events, including the routes you visit and some actions on the site. Custom events do not include your password or contact form contents. Google Signals and ad personalization are disabled by the site’s tag.')}</p><a href="https://policies.google.com/technologies/partner-sites">${t('How Google uses data')}</a></section>
 <section><h2>${t('YouTube videos')}</h2><p>${t('Some projects include videos. The video only connects to YouTube when you choose to load it. YouTube handles that interaction under its own privacy policy.')}</p><a href="https://policies.google.com/privacy">${t('Google privacy policy')}</a></section>
 <section><h2>${t('Questions about your data')}</h2><p>${t('Lucas Escobar manages this portfolio. For questions or requests about your personal data, contact')} <a href="mailto:hello@lucasescobar.me">hello@lucasescobar.me</a>.</p></section>
 </div></div>${footer()}`;
}
document.addEventListener('click', event => {
 const video = event.target.closest('[data-youtube]');
 if (!video) return;
 const frame = document.createElement('iframe');
 frame.title = t('Project walkthrough');
 frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.dataset.youtube);
 frame.allow = 'encrypted-media; picture-in-picture';
 frame.referrerPolicy = 'strict-origin-when-cross-origin';
 frame.allowFullscreen = true;
 const container = video.closest('.video');
 container.replaceChildren(frame);
 container.classList.remove('video-placeholder');
 frame.focus();
});

const titles={privacy:'Cookie notice','accessibility-and-privacy':'Mobile checkout compliance',qos:'Holafly QoS Monitoring',projects:'Selected work',about:'About',contact:'Let’s talk',goodrec:'GoodRec Onboarding','b2b-plans':'HBC Plans Redesign','bulk-assignment':'HBC Bulk Assignment'};
function render(focus=false){updateLanguageLinks();const next=getRoute();if(next===null)return;route=next;if(genericProjects&&Object.hasOwn(publicProjects,route)&&location.hash!==publicProjectHref(route)){history.replaceState(null,'',location.pathname+location.search+publicProjectHref(route));}if(lightbox.open)lightbox.close();document.title=route==='home'?('Lucas Escobar — '+t('Product Designer')):((Object.hasOwn(extraProjects,route)?(extraProjects[route].translations?.[language]?.title??extraProjects[route].title):t(genericProjects&&Object.hasOwn(publicProjects,route)&&!unlocked[route]?publicProjects[route].title:route==='ai-lab'?'AI Lab':Object.hasOwn(titles,route)?titles[route]:'Page not found'))+' — Lucas Escobar');root.innerHTML=route==='home'?home():route==='projects'?listing():route==='ai-lab'?aiLab():route==='about'?about():route==='contact'?contact():route==='privacy'?cookieNotice():Object.hasOwn(openCases,route)?renderCase(openCases[route],route):unlocked[route]?renderCase(unlocked[route],route):Object.hasOwn(DATA.encrypted.cases,route)?gate(route):`<div class="wrap"><header class="page-heading"><p class="eyebrow">${t("404 / A different path")}</p><h1>${t("This page isn’t here.")}</h1><p>${t("Let’s get you back to the work.")}</p><div class="page-action">${link(t("Explore my projects"),'#/projects')}</div></header></div>${footer()}`;normalizeProjectLinks();updateLanguageLinks();updateCookiePanel();document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});window.scrollTo({top:0,behavior:'instant'});if(focus)root.focus({preventScroll:true});window.PORTFOLIO_ANALYTICS?.view(route,language,Boolean(unlocked[route]));}
async function unlock(form){const slug=form.dataset.slug,input=form.elements.password,btn=form.querySelector('button'),err=form.querySelector('[role=alert]');btn.disabled=true;btn.textContent=t("Opening…");err.textContent='';try{if(!window.crypto?.subtle)throw new Error('unavailable');const bytes=b64=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const cfg=DATA.encrypted,c=cfg.cases[slug],mat=await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value),'PBKDF2',false,['deriveKey']);const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(cfg.salt),iterations:cfg.iterations,hash:'SHA-256'},mat,{name:'AES-GCM',length:256},false,['decrypt']);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(c.iv)},key,bytes(c.cipher));unlocked[slug]=JSON.parse(new TextDecoder().decode(plain));input.value='';window.PORTFOLIO_ANALYTICS?.unlock(slug);if(route===slug)render(true);}catch(e){if(form.isConnected){err.textContent=e.message==='unavailable'?t("Please open this portfolio using HTTPS to unlock the case study."):t("That password didn’t match. Please try again.");input.value='';input.focus();}}finally{if(form.isConnected){btn.disabled=false;btn.innerHTML=`${t('Unlock case study')} <span aria-hidden="true">↗</span>`;}}}
document.addEventListener('submit',e=>{if(e.target.id==='access-form'){e.preventDefault();unlock(e.target);}if(e.target.id==='contact-form'){e.preventDefault();const f=new FormData(e.target),name=String(f.get('name')).trim(),msg=String(f.get('message')).trim();if(!name||!msg){document.querySelector('#contact-status').textContent=t("Please add your name and a short message.");return;}window.PORTFOLIO_ANALYTICS?.contactDraft();location.href='mailto:hello@lucasescobar.me?subject='+encodeURIComponent(t("Portfolio enquiry from ")+name)+'&body='+encodeURIComponent(t("Name: ")+name+'\n'+t('Email: ')+f.get('email')+'\n\n'+msg);document.querySelector('#contact-status').textContent=t("Your email app should open with a draft. If it doesn’t, email hello@lucasescobar.me directly.");}});
document.addEventListener('click',e=>{const section=e.target.closest('[data-section]');if(section){e.preventDefault();const target=document.getElementById(section.dataset.section);target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});target.tabIndex=-1;target.focus({preventScroll:true});return;}const skip=e.target.closest('.skip');if(skip){e.preventDefault();root.focus();root.scrollIntoView();return;}const zoom=e.target.closest('[data-image]');if(zoom){lightbox.querySelector('img').src=asset(zoom.dataset.image);lightbox.querySelector('img').alt=zoom.dataset.caption;lightbox.querySelector('p').textContent=zoom.dataset.caption;lightbox.showModal();document.body.classList.add('modal-open');}});
lightbox.querySelector('.close').addEventListener('click',()=>lightbox.close());lightbox.addEventListener('close',()=>document.body.classList.remove('modal-open'));lightbox.addEventListener('click',e=>{if(e.target===lightbox){const r=lightbox.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)lightbox.close();}});
languageLinks.addEventListener('click',event=>{
 const link=event.target.closest('[data-language]');
 if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 if(link.dataset.language===language)return;
 history.pushState(null,'',link.href);
 const contactForm=document.querySelector('#contact-form');
 language=getLanguage();
 updateLanguage();
 render();
 if(contactForm){
  const newForm=document.querySelector('#contact-form');
  for(const field of ['name','email','message'])newForm.elements[field].value=contactForm.elements[field].value;
 }
});
window.addEventListener('popstate',()=>{
 const nextLanguage=getLanguage();
 if(nextLanguage===language)return;
 language=nextLanguage;
 updateLanguage();
 render();
});
window.addEventListener('hashchange',()=>render(true));
const workCount=document.querySelector('[data-nav="projects"] sup');if(workCount)workCount.textContent=String(Object.keys(publicProjects).length).padStart(2,'0');
updateLanguage();
render();
