/* Ads layer. Replace the bodies with a real SDK later (AdSense for Games / AdMob in the app / Unity Ads).
   The game only calls these 3 functions, so nothing else changes. */
window.Ads = (function(){
  var cfg = { enabled:true, interstitialEveryNDeaths:3, fakeSeconds:3 };
  var full = document.getElementById('adFull'), box = document.getElementById('adBox'), closeB = document.getElementById('adClose');
  function show(label, secs, done){
    full.style.display='flex'; closeB.style.display='none';
    var n = secs; box.textContent = label+' ('+n+')';
    var t = setInterval(function(){ n--; if(n>0){box.textContent=label+' ('+n+')';} else { clearInterval(t); box.textContent='انتهى الإعلان'; closeB.style.display='block'; } },1000);
    closeB.onclick=function(){ full.style.display='none'; done(true); };
  }
  return {
    cfg: cfg,
    showBanner: function(on){ document.getElementById('adBanner').style.display = (cfg.enabled && on) ? 'flex':'none'; },
    showInterstitial: function(done){ if(!cfg.enabled) return done(false); show('إعلان تجريبي', cfg.fakeSeconds, done); },
    showRewarded: function(done){ if(!cfg.enabled) return done(true); show('إعلان بمكافأة (تجريبي)', cfg.fakeSeconds, done); }
  };
})();
