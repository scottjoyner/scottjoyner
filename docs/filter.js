"use strict";
const filters=document.getElementById("filters");
const query=document.getElementById("query");
const category=document.getElementById("category");
const count=document.getElementById("count");
const projects=Array.from(document.querySelectorAll(".project"));
function filterProjects(){
  const words=query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let visible=0;
  for(const p of projects){
    const matches=(!category.value||p.dataset.category===category.value)&&words.every(w=>p.textContent.toLowerCase().includes(w));
    p.hidden=!matches;
    if(matches)visible++;
  }
  count.textContent=visible+" of "+projects.length+" projects"+(visible===0?" — try a different search.":"");
}
query.addEventListener("input",filterProjects);
category.addEventListener("change",filterProjects);
filters.hidden=false;
filterProjects();
