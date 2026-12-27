const pages=[...document.querySelectorAll('.page')];
const mode=document.getElementById('modeButton');
const nav=document.getElementById('floatNav');
const navItems=[...document.querySelectorAll('.icon-list li')];
const popup=document.getElementById('contactPopup');
const contactBtn=document.getElementById('contactButton');

let current='home',busy=false;
let trail=[],goingBack=false;


const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function closePopup(){popup.classList.remove('open');
    contactBtn.setAttribute('aria-expanded','false')
}

function closeNav(){
    nav.classList.remove('show');
    mode.setAttribute('aria-expanded','false');
    closePopup()
}
    
function selectItem(index){
    navItems.forEach((li,i)=>li.classList.toggle('active',i===index));
    nav.style.setProperty('--x',((index+.5)/navItems.length*100)+'%')
}
function toast(text){
    const t=document.getElementById('toast');
    t.textContent=text;
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer=setTimeout(()=>t.classList.remove('show'),2600)
}
                
function showPage(id){
    if(!['home','profile','projects'].includes(id)||busy)return;
    if(id===current){closeNav();return}busy=true;closeNav();
    const old=document.getElementById(current),next=document.getElementById(id);
    if(!goingBack)trail.push(current);
    old.classList.add('leaving');
    const delay=reduced.matches?0:300;
    setTimeout(()=>{
        old.hidden=true;old.classList.remove('active','leaving');
        document.body.classList.toggle('internal',id!=='home');
        next.hidden=false;
        next.classList.add('active');
        next.style.opacity='0';
        next.style.transform='translateY(12px)';
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
            next.style.opacity='1';next.style.transform='translateY(0)'
        }));
        
        current=id;
        selectItem(id==='profile'?1:0);
        document.querySelectorAll('.home-header nav a').forEach(a=>a.classList.toggle('current',a.dataset.page===id));
        mode.setAttribute('aria-label',id==='home'?'Settings':'Toggle navigation');
        window.scrollTo({
            top:0,behavior:'instant'
        });

        setTimeout(()=>{
            next.style.removeProperty('opacity');
            next.style.removeProperty('transform');
            busy=false
        },reduced.matches?0:330
    )},delay)
}

document.getElementById('backButton').addEventListener('click',()=>{
    if(busy)return;
    goingBack=true;
    showPage(trail.pop()||'home');
    goingBack=false
});



document.querySelectorAll('[data-page]').forEach(el=>el.addEventListener('click',e=>{
    e.preventDefault();
    showPage(el.dataset.page)
}));

mode.addEventListener('click',()=>{
    if(current==='home'){
        toggleSide();
        return
    }
    
    const open=nav.classList.toggle('show');
    mode.setAttribute('aria-expanded',String(open));
    if(!open)
        closePopup()
});

document.addEventListener('click',e=>{
    if(!nav.contains(e.target)&&!mode.contains(e.target))
        closeNav()
    
});

document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
        closeNav();
        mode.focus()
    }
});

navItems.forEach((item,i)=>{
    item.addEventListener('mouseenter',()=>selectItem(i));
    item.addEventListener('click',()=>selectItem(i))
});

contactBtn.addEventListener('click',e=>{
    e.stopPropagation();
    const open=popup.classList.toggle('open');
    contactBtn.setAttribute('aria-expanded',String(open))
});



const contactSheet=document.getElementById('contactSheet');

document.querySelectorAll('[data-contact]').forEach(a=>a.addEventListener('click',e=>{
    e.preventDefault();
    let x=innerWidth/2,y=100;
    if(current==='home'){
        const r=document.querySelector('.home-header [data-contact]').getBoundingClientRect();
        x=r.left+r.width/2;
        y=r.bottom+14
    }
    contactSheet.style.left=Math.min(x,innerWidth-90)+'px';
    contactSheet.style.top=y+'px';
    contactSheet.hidden=false
}));



document.addEventListener('click',e=>{
    if(!contactSheet.contains(e.target)&&!e.target.closest('[data-contact]'))contactSheet.hidden=true
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')contactSheet.hidden=true});

document.getElementById('settingsButton').addEventListener('click',toggleSide);
const side=document.getElementById('sidebar');
const settingsBtn=document.getElementById('settingsButton');

function toggleSide(){
    side.classList.toggle('open')
}
function closeSide(){
    side.classList.remove('open')
}

document.getElementById('sideClose').addEventListener('click',closeSide);
document.addEventListener('click',e=>{
    if(!side.contains(e.target)&&!mode.contains(e.target)&&!settingsBtn.contains(e.target))closeSide()
});
document.addEventListener('keydown',e=>{
    if(e.key==='Escape')closeSide()
});


const aboutBtn=document.getElementById('aboutBtn');
const aboutText=document.getElementById('aboutText');

aboutBtn.addEventListener('click',()=>{
    aboutText.hidden=!aboutText.hidden;
    aboutBtn.setAttribute('aria-expanded',String(!aboutText.hidden))
});

const appearanceBtn=document.getElementById('appearanceBtn');
const themeOptions=document.getElementById('themeOptions');
const themeBtns=[...document.querySelectorAll('[data-theme-choice]')];

function setTheme(name){
    document.body.dataset.theme=name;
    themeBtns.forEach(b=>b.classList.toggle('chosen',b.dataset.themeChoice===name));
    try{localStorage.setItem('theme',name)}catch(e){}
}
appearanceBtn.addEventListener('click',()=>{
    themeOptions.hidden=!themeOptions.hidden;
    appearanceBtn.setAttribute('aria-expanded',String(!themeOptions.hidden))
});
themeBtns.forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.themeChoice)));

let saved='nebula';
try{saved=localStorage.getItem('theme')||'nebula'}
catch(e){}
setTheme(saved);

const search=document.getElementById('projectSearch'),filterBtns=[...document.querySelectorAll('[data-filter]')];

let filter='all';
function filterProjects(){
    let count=0;
    document.querySelectorAll('.project-card').forEach(card=>{
        const match=(filter==='all'||card.dataset.category===filter)&&card.dataset.search.includes(search.value.trim().toLowerCase());
        card.hidden=!match;
        if(match)
            count++
    });
    
    document.getElementById('emptyProjects').hidden=count!==0
}

search.addEventListener('input',filterProjects);
filterBtns.forEach(b=>b.addEventListener('click',()=>{
    filter=b.dataset.filter;
    filterBtns.forEach(x=>x.classList.toggle('selected',x===b));
    filterProjects()
}));

if(location.hash&&['#profile','#projects'].includes(location.hash)){
    showPage(location.hash.slice(1))
}

document.querySelectorAll('.side-link').forEach(b=>b.addEventListener('click',e=>{
    e.stopPropagation();
    closeSide()
}));


const bgBtns=[...document.querySelectorAll('[data-bg-choice]')];

function setBackground(name){
    document.body.dataset.bg=name;
    bgBtns.forEach(b=>b.classList.toggle('chosen',b.dataset.bgChoice===name));
    try{localStorage.setItem('bg',name)}catch(e){}
}
bgBtns.forEach(b=>b.addEventListener('click',()=>setBackground(b.dataset.bgChoice)));

let savedBg='globe';
try{savedBg=localStorage.getItem('bg')||'globe'}catch(e){}
setBackground(savedBg);


const orbitBtn=document.getElementById('orbitBtn');

function setOrbit(value){
    document.body.dataset.orbit=value;
    document.getElementById('orbitLabel').textContent=value==='on'?'On':'Off';
    try{localStorage.setItem('orbit',value)}catch(e){}
}
orbitBtn.addEventListener('click',()=>setOrbit(document.body.dataset.orbit==='on'?'off':'on'));

let savedOrbit='on';
try{savedOrbit=localStorage.getItem('orbit')||'on'}catch(e){}
setOrbit(savedOrbit);


const glassBtn=document.getElementById('glassBtn');

function setGlass(value){
    document.body.dataset.glass=value;
    document.getElementById('glassLabel').textContent=value==='solid'?'Solid':'Frosted';
    try{localStorage.setItem('glass',value)}catch(e){}
}
glassBtn.addEventListener('click',()=>setGlass(document.body.dataset.glass==='solid'?'frosted':'solid'));

let savedGlass='frosted';
try{savedGlass=localStorage.getItem('glass')||'frosted'}catch(e){}
setGlass(savedGlass);



const textBtn=document.getElementById('textBtn');

function setText(value){
    document.body.dataset.text=value;
    document.getElementById('textLabel').textContent=value==='large'?'Large':'Normal';
    try{localStorage.setItem('text',value)}catch(e){}
}
textBtn.addEventListener('click',()=>setText(document.body.dataset.text==='large'?'normal':'large'));

let savedText='normal';
try{savedText=localStorage.getItem('text')||'normal'}catch(e){}
setText(savedText);