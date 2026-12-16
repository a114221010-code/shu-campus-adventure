export function initPages(onPageChange){
 const panels=[...document.querySelectorAll('[data-panel]')];
 const buttons=[...document.querySelectorAll('[data-page]')];
 let current;
 function show(page){
  if(!panels.some(p=>p.dataset.panel===page)||page===current)return;
  current=page;
  for(const panel of panels)panel.hidden=panel.dataset.panel!==page;
  for(const button of document.querySelectorAll('.adventure-nav [data-page]')){
   if(button.dataset.page===page)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
  }
  onPageChange(page);
  const panel=panels.find(p=>p.dataset.panel===page);
  const heading=panel.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
 }
 for(const button of buttons)button.addEventListener('click',()=>show(button.dataset.page));
 show('home');
 return show;
}
