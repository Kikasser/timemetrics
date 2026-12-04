"use strict";
window.dataLayer=window.dataLayer||[];
window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
const denied={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
window.gtag('consent','default',denied);
window.gtag('set','ads_data_redaction',true);
window.googlefc=window.googlefc||{};
window.googlefc.callbackQueue=window.googlefc.callbackQueue||[];
let loaded=false, blocked=false;
function readConsent(){try { const s=window.googlefc.getGoogleConsentModeValues(); return s&&s.analyticsStoragePurposeConsentStatus===1 && navigator.globalPrivacyControl!==true; }catch(e){return false;}}
function syncConsent(){const allowed=!blocked&&readConsent();window.gtag('consent','update',{...denied,analytics_storage:allowed?'granted':'denied'});if(allowed&&!loaded){loaded=true;window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB';document.head.appendChild(tag)}if(loaded)window.dataLayer.push({event:allowed?'portfolio_analytics_granted':'portfolio_analytics_denied'});}
window.googlefc.callbackQueue.push({CONSENT_MODE_DATA_READY:syncConsent});
window.googlefc.callbackQueue.push({CONSENT_API_READY:()=>{if(typeof window.__tcfapi==='function'){window.__tcfapi('addEventListener',0,(data,ok)=>{if(ok&&data&&data.eventStatus==='useractioncomplete'){blocked=false;setTimeout(syncConsent,0)}})}}});
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('[data-privacy]').forEach(btn=>btn.addEventListener('click',()=>{blocked=true;window.gtag('consent','update',denied);window.dataLayer.push({event:'portfolio_analytics_denied'});if(typeof window.googlefc.showRevocationMessage==='function'){window.googlefc.showRevocationMessage()}else{alert(btn.dataset.unavailable)}}));});
// Google CMP is delivered through AdSense. No explicit ad slots. Keep Auto ads OFF until review and audit.
const ad=document.createElement('script');ad.async=true;ad.crossOrigin='anonymous';ad.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2189538164956745';document.head.appendChild(ad);

/* Author/contact navigation: direct links to a first-party page; no automatic mail client. */
;(()=>{const labels={"es": "Sobre mí y contacto", "en": "About me and contact", "fr": "À propos de moi et contact", "de": "Über mich und Kontakt", "pt": "Sobre mim e contacto", "it": "Chi sono e contatti"};const fix=()=>{const lang=document.documentElement.lang.split('-')[0],label=labels[lang]||labels.en,target=(lang==="en"?"/":"/"+lang+"/")+"contact/";if(location.pathname.replace(/\/$/,"")===target.replace(/\/$/,""))return;
const navs=[...document.querySelectorAll('header a,footer a,nav a,.nova-contact a')];for(const a of navs){const href=a.getAttribute('href')||"",txt=a.textContent.trim(),low=txt.toLowerCase();if((href.startsWith("mailto:franvidalmartinezz@gmail.com")&&!low.includes("@"))||(/\/(legal|aviso-legal)(?:\/|\.html)?$/.test(href)&&/contact|kontakt|contatt|corr[eé]o/i.test(low))||/\/contact\/$/.test(href)){a.setAttribute("href",target);a.textContent=label}}
const footer=document.querySelector("footer");if(footer&&!footer.querySelector('a[href="'+target+'"]')){const a=document.createElement("a");a.href=target;a.textContent=label;(footer.querySelector("nav:not(.locale-links):not(.language-links),.footlinks")||footer).append(a)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();window.addEventListener("load",fix);})();
