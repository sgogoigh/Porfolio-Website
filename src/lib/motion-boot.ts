// Server-safe constants for the motion preference (no React imports, so layouts can use them).
export const MOTION_KEY = 'motion';
export const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Inline <head> script: resolves the preference and flags a portal arrival before first
 * paint, so there is no flash of animated content or of the page behind the arrival iris.
 */
export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement,s=localStorage.getItem('${MOTION_KEY}'),m=matchMedia('${REDUCED_QUERY}').matches;var r=s==='off'?true:s==='on'?false:m;d.dataset.reduced=String(r);if(!r&&/[?&]via=/.test(location.search))d.dataset.arriving='1';}catch(e){}})();`;
