(function(){
  var query=window.location.search||"";
  var mode=/(?:^|[?&])vueMode=kids(?:&|$)/.test(query)?"kids":(/sport\.html(?:[?#]|$)/i.test(window.location.href)?"sport":"general");
  window.VUE_MODE=mode;
  if(mode==="kids")document.documentElement.classList.add("vue-kids-mode");
  var labels={general:"النظام العام",sport:"Sport",kids:"Kids · أطفال",youth:"استراحة شباب"};
  var icon={
    general:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><rect x="27" y="8" width="13" height="13" rx="3"/><rect x="8" y="27" width="13" height="13" rx="3"/><rect x="27" y="27" width="13" height="13" rx="3"/></svg>',
    sport:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17"/><path d="m24 14 7 5-3 8h-8l-3-8 7-5Zm-7 5-8 1m19-1 8 1m-16 7-5 9m10-9 5 9M9 20l4 13m26-13-4 13"/></svg>',
    youth:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="10" width="20" height="28" rx="3" transform="rotate(-12 19 24)"/><rect x="19" y="10" width="20" height="28" rx="3" transform="rotate(10 29 24)"/></svg>',
    kids:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m24 5 5.3 11 12.2 1.8-8.8 8.6 2.1 12.1L24 32.8l-10.8 5.7 2.1-12.1-8.8-8.6L18.7 16 24 5Z"/><circle cx="36" cy="10" r="3"/></svg>'
  };
  function closestId(node,id){while(node&&node!==document){if(node.id===id)return node;node=node.parentNode}return null}
  function closestMode(node){while(node&&node!==document){if(node.getAttribute&&node.getAttribute("data-vue-mode-target"))return node;node=node.parentNode}return null}
  function createMenu(){
    var menu=document.getElementById("vue-mode-menu"),trigger=document.getElementById("system-switch");
    if(!menu||!trigger)return;
    menu.innerHTML="";
    var all=["general","kids","youth"];   // استراحة الشباب on LG and Android (Sport mode removed)
    var order=[mode].concat(all.filter(function(id){return id!==mode}));
    order.forEach(function(id,index){
      var selected=id===mode,button=document.createElement("button");
      button.type="button";button.className="vue-mode-option"+(selected?" is-current":"");button.setAttribute("role","menuitem");button.setAttribute("data-vue-mode-target",id);button.setAttribute("aria-current",selected?"page":"false");button.tabIndex=-1;
      button.innerHTML='<span class="vue-mode-icon">'+icon[id]+'</span><span class="vue-mode-label">'+labels[id]+'</span>'+(selected?'<span class="vue-mode-state">محدد <b aria-hidden="true">←</b></span>':'<span class="vue-mode-state" aria-hidden="true">›</span>');
      menu.appendChild(button);
    });
  }
  function getOptions(){var menu=document.getElementById("vue-mode-menu"),out=[];if(!menu)return out;var nodes=menu.querySelectorAll("[data-vue-mode-target]");for(var i=0;i<nodes.length;i++)out.push(nodes[i]);return out}
  function setOptionFocus(index){var items=getOptions();if(!items.length)return;index=(index+items.length)%items.length;for(var i=0;i<items.length;i++)items[i].classList.toggle("is-focused",i===index);window.vueModeFocus=index;}
  window.VUE_MODES_OPEN_MENU=function(){openMenu()};
  window.VUE_MODES_GO=function(target){goTo(target)};   // e.g. Back in Kids -> general (asks the PIN when locked)
  function openMenu(){var menu=document.getElementById("vue-mode-menu"),trigger=document.getElementById("system-switch");if(!menu||!trigger)return;createMenu();menu.hidden=false;menu.classList.add("open");trigger.setAttribute("aria-expanded","true");setOptionFocus(0)}
  function closeMenu(refocus){var menu=document.getElementById("vue-mode-menu"),trigger=document.getElementById("system-switch");if(!menu||!trigger)return;menu.classList.remove("open");menu.hidden=true;trigger.setAttribute("aria-expanded","false");if(refocus)try{trigger.focus()}catch(e){}}
  function goTo(target,unlocked){
    closeMenu(false);
    if(target===mode)return;
    // Leaving Kids asks for the parent PIN when the lock is on.
    if(mode==="kids"&&!unlocked&&window.VUE_KIDS&&window.VUE_KIDS.guardExit){window.VUE_KIDS.guardExit(function(){goTo(target,true)});return}
    if(window.IS_ANDROID_TV&&window.AndroidTV&&typeof window.AndroidTV.openMode==="function"){
      window.AndroidTV.openMode(target);
      return;
    }
    var extra=(window.location.search||"").replace(/^\?/ ,"").split("&").filter(function(part){return part&&part.split("=")[0]!=="vueMode"}).join("&"),hash=window.location.hash||"",path="index.html";
    if(target==="sport")path="sport.html";
    if(target==="youth"){window.location.href="youth.html";return}
    if(target==="kids")extra+=(extra?"&":"")+"vueMode=kids";
    window.location.replace(path+(extra?"?"+extra:"")+hash);
  }
  function keydown(e){
    var k=e.keyCode||e.which,menu=document.getElementById("vue-mode-menu"),trigger=document.getElementById("system-switch"),isOpen=menu&&menu.classList.contains("open");
    // Keys consumed here never reach the page's handleKey(), so report remote
    // activity to the idle timer ourselves. A key that wakes the screensaver
    // only closes it, exactly like the general and Sport pages.
    if((isOpen||mode==="kids")&&typeof window.resetIdle==="function"){var wasSaver=!!window.idleSaverActive;window.resetIdle();if(wasSaver){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return}}
    if(isOpen){
      if(k===38||k===40){var list=getOptions(),current=typeof window.vueModeFocus==="number"?window.vueModeFocus:0;setOptionFocus(current+(k===40?1:-1));e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return}
      if(k===13){var active=getOptions()[window.vueModeFocus||0];if(active)goTo(active.getAttribute("data-vue-mode-target"));e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return}
      if(k===27||k===461||k===8||k===4){closeMenu(true);e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return}
      if(k===37||k===39){closeMenu(true);e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return}
      e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return;
    }
    if(mode!=="kids")return;
    // Kids home, its games and focus are handled by vue-kids.js.
    if(window.VUE_KIDS&&window.VUE_KIDS.key(k)){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return}
    if(k===457){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation()}
  }
  window.VUE_MODES_REMOTE_KEY=function(e){
    var menu=document.getElementById("vue-mode-menu"),trigger=document.getElementById("system-switch"),isOpen=menu&&menu.classList.contains("open"),k=e.keyCode||e.which;
    if(isOpen){keydown(e);return true}
    // Android TV remote events are dispatched by the native bridge rather than
    // by Chromium's DOM focus. Open the same picker as LG when its button is the
    // highlighted directional-navigation target.
    // Android TV remotes are dispatched by MainActivity, while WebView can keep
    // document.activeElement on the mode button even after the visual focus has
    // moved to an app tile. Trust only the page's explicit directional focus;
    // otherwise every OK press on an app can accidentally open this menu.
    if(k===13&&mode!=="kids"&&trigger&&trigger.classList.contains("focused")){
      openMenu();e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return true;
    }
    if(mode==="kids"&&(k===37||k===38||k===39||k===40||k===13||k===457||k===27||k===461||k===8)){keydown(e);return true}
    return false;
  };
  function init(){
    createMenu();
    document.addEventListener("click",function(e){var trigger=closestId(e.target,"system-switch"),option=closestMode(e.target),menu=document.getElementById("vue-mode-menu");if(trigger){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();if(menu&&menu.classList.contains("open"))closeMenu(false);else openMenu();return}if(option){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();if(!option.disabled)goTo(option.getAttribute("data-vue-mode-target"));return}if(menu&&menu.classList.contains("open")&&!closestId(e.target,"vue-mode-menu"))closeMenu(false)},true);
  }
  document.addEventListener("keydown",keydown,true);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
