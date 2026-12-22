import { BASE_PATH } from './site';

/**
 * Decides before the first paint whether the opening plays: on the home page, once per visit, and never for
 * people who asked for less motion. On a slow connection it gives up, so the page can't stay covered.
 */
export const OPENING_SCRIPT = `(function(){try{
var d=document.documentElement;
if(location.pathname.replace(/\\/$/,'')!=='${BASE_PATH}'||location.hash||sessionStorage.getItem('kumoo-opened')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
sessionStorage.setItem('kumoo-opened','1');
d.dataset.opening='roll';
setTimeout(function(){if(d.dataset.opening==='roll')delete d.dataset.opening},3500);
}catch(e){}})()`;
