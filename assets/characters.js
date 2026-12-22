(() => {
 const toolbar=document.querySelector('.character-filters');
 if (!toolbar) return;
 const search=document.querySelector('#character-search'), group=document.querySelector('#character-group'), count=document.querySelector('#character-count'), empty=document.querySelector('#character-empty');
 const cards=[...document.querySelectorAll('.character-card')];
 function filter(){
   const query=search.value.trim().toLowerCase();
   let visible=0;
   for(const card of cards){
     const match=(!group.value||card.dataset.group===group.value)&&(!query||query.split(/\s+/).every(word=>card.dataset.search.includes(word)));
     card.hidden=!match; if(match) visible++;
   }
   count.textContent=visible+' of '+cards.length+' characters'; empty.hidden=visible!==0;
 }
 toolbar.hidden=false;
 search.addEventListener('input',filter); group.addEventListener('change',filter); filter();
})();
