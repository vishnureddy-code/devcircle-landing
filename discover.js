'use strict';
(() => {
  const finder=$('#site-finder'), input=$('#finder-query'), results=$('#finder-results'), status=$('#finder-status');
  const index = [
    ...events.map(event=>({kind:'Event', title:event.title, sub:event.category+' · '+event.level, text:[event.summary,event.detail,event.category,event.level].join(' '), event})),
    {kind:'Project',title:'Campus event finder',sub:'Build Lab · Frontend',text:'html css javascript search accessibility filter cards',target:'#project-campus'},
    {kind:'Project',title:'Study session timer',sub:'Build Lab · JavaScript',text:'pomodoro productivity break clock pause',target:'#project-timer'},
    {kind:'Project',title:'Open-source starter',sub:'Build Lab · GitHub',text:'git contribution first issue docs readme',target:'#project-starter'},
    {kind:'Tool',title:'RepoPulse',sub:'Portfolio · GIT',text:'git history commit report rising cooling activity local',target:'#tool-repopulse'},
    {kind:'Tool',title:'Campus Planner',sub:'Portfolio · STUDY',text:'python sqlite workload deadline schedule timetables student planner capacity',target:'#tool-campus-planner'},
    {kind:'Tool',title:'API Shape Desk',sub:'Portfolio · JSON',text:'json api compare schema diff fields type frontend privacy offline',target:'#tool-api-shape-desk'},
    {kind:'Track',title:'Web development',sub:'Starter track · HTML, CSS, and JavaScript',text:'frontend responsive accessibility show next step',target:'#contact',track:'web'},
    {kind:'Track',title:'Problem solving',sub:'Starter track · DSA',text:'algorithms array strings coding show next step',target:'#contact',track:'problem'},
    {kind:'Track',title:'Open source',sub:'Starter track · Git and GitHub',text:'contributor documentation pull request show next step',target:'#contact',track:'opensource'}
  ];
  const shortcuts=[
    {kind:'Page',title:'Browse events',sub:'Open the sample event board',target:'#events'},
    {kind:'Page',title:'Open the Build Lab',sub:'See all three project briefs',target:'#projects'},
    {kind:'Page',title:'Find your track',sub:'Get a practical first step',target:'#contact'},
    {kind:'Page',title:'About and FAQ',sub:'Learn what DevCircle is and how data is stored',text:'privacy faq local storage fictional no registration',target:'#about'}
  ];
  const normalize = s => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  let items=[], active=-1, from=null, destination=null;
  function setActive(i, scroll=false){
    active=i;
    [...results.children].forEach((row,j)=>row.setAttribute('aria-selected',String(j===i)));
    const row=results.children[i];
    if(row){input.setAttribute('aria-activedescendant',row.id);if(scroll)row.scrollIntoView({block:'nearest'});}
    else input.removeAttribute('aria-activedescendant');
  }
  function renderFinder() {
    const query=normalize(input.value);
    if(!query) items=shortcuts;
    else {
      const terms=query.split(' ');
      items=[...index,...shortcuts].map(item=>{
        const title=normalize(item.title), sub=normalize(item.sub), rest=normalize(item.text||'');
        const score=terms.reduce((sum,term)=>{
          if(sum<0)return sum;
          const value=title.startsWith(term)?9:title.includes(term)?6:sub.includes(term)?3:rest.includes(term)?1:0;
          return value?sum+value:-1;
        }, title===query?20:0);
        return [item,score];
      }).filter(([,score])=>score>0).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([item])=>item);
    }
    status.textContent = query ? (items.length ? items.length+' '+(items.length===1?'match':'matches') : 'No matches. Try a topic like Git, timer, or frontend.') : 'Jump to a section or start typing.';
    input.setAttribute('aria-expanded',String(items.length>0));
    results.replaceChildren(...items.map((item,i)=>{
      const option=element('div','finder-option');
      option.id='finder-option-'+i; option.setAttribute('role','option');
      const copy=element('span');
      copy.append(element('strong','',item.title),element('small','',item.sub));
      const arrow=element('span','','↗'); arrow.setAttribute('aria-hidden','true');
      option.append(element('span','',item.kind),copy,arrow);
      option.addEventListener('mousedown',ev=>ev.preventDefault());
      option.addEventListener('click',()=>choose(i));
      return option;
    }));
    setActive(items.length?0:-1);
  }
  function choose(i){if(!items[i])return;destination=items[i];finder.close();}
  function open(trigger) {
    if(finder.open||dialog.open)return;
    from=trigger;
    input.value=''; destination=null;
    finder.showModal();
    renderFinder(); input.focus();
  }
  finder.addEventListener('close',()=>{
    const item=destination; destination=null;
    if(!item){if(from?.isConnected)from.focus();return;}
    if(item.event){openDetails(item.event,from);return;}
    const target=$(item.target);
    if(!target)return;
    if(item.track)renderTrack(item.track,true);
    const brief=target.querySelector('details');
    if(target.classList.contains('project')&&brief)brief.open=true;
    if(location.hash!==item.target)location.hash=item.target;
    else target.scrollIntoView();
    target.tabIndex=-1;target.focus({preventScroll:true});
  });
  input.addEventListener('input',renderFinder);
  input.addEventListener('keydown',ev=>{
    if(ev.isComposing)return;
    if(ev.key==='Enter'){ev.preventDefault();choose(active);return;}
    if(!items.length||!['ArrowUp','ArrowDown'].includes(ev.key))return;
    ev.preventDefault();
    setActive((active+(ev.key==='ArrowDown'?1:-1)+items.length)%items.length,true);
  });
  const mobileOpen=$('.top-search');
  document.querySelectorAll('[data-find]').forEach(control=>{
    control.hidden=false;
    control.addEventListener('click',()=>open(control));
  });
  document.addEventListener('keydown',ev=>{
    if(ev.defaultPrevented||ev.repeat||ev.isComposing||finder.open||dialog.open)return;
    const key=ev.key.toLowerCase();
    const globalShortcut=(ev.metaKey||ev.ctrlKey)&&!ev.altKey&&key==='k';
    const slash=!ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&key==='/'&&!ev.target.closest?.('input,textarea,select,[contenteditable]');
    if(globalShortcut||slash){ev.preventDefault();open(document.activeElement===document.body?mobileOpen:document.activeElement);}
  });
})();
