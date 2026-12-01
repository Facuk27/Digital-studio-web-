/* Contact composer: builds a structured email in the visitor's own mail app.
   No third-party service, nothing is sent from this page. */
(function(){
"use strict";
document.querySelectorAll("form[data-composer]").forEach(function(form){
 var to=form.getAttribute("data-to"),subject=form.getAttribute("data-subject")||"Consulta";
 var status=form.querySelector(".status"),copyBtn=form.querySelector("[data-copy]");
 function body(){
  var lines=[];
  form.querySelectorAll("input,select,textarea").forEach(function(el){
   if(!el.name||!el.value.trim())return;
   var label=(el.closest("label")&&el.closest("label").firstChild.textContent.trim())||el.name;
   lines.push(label+": "+el.value.trim());
  });
  return lines.join("\n");
 }
 function subj(){var c=form.querySelector("[name=company]");return subject+(c&&c.value.trim()?" - "+c.value.trim():"")}
 form.addEventListener("submit",function(e){
  e.preventDefault();
  if(!form.reportValidity())return;
  window.location.href="mailto:"+to+"?subject="+encodeURIComponent(subj())+"&body="+encodeURIComponent(body());
  if(status)status.textContent=form.getAttribute("data-msg-open");
 });
 if(copyBtn)copyBtn.addEventListener("click",function(){
  var text="Para: "+to+"\nAsunto: "+subj()+"\n\n"+body();
  if(form.getAttribute("lang")==="en"||document.documentElement.lang==="en")text="To: "+to+"\nSubject: "+subj()+"\n\n"+body();
  var done=function(){if(status)status.textContent=form.getAttribute("data-msg-copied")};
  if(navigator.clipboard)navigator.clipboard.writeText(text).then(done,function(){prompt("",text)});else prompt("",text);
 });
});
})();
