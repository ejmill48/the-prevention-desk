// VIEW BUILD — fixed membership view for owner preview. Not production code.
(function(){
  var TIER='__TIER__';
  var NOTES={
    member:{visitor:'🔒 Members only — become a member (free, just your email) to unlock this. Members get the limited games, the flashcard decks, the code calculators, and a library for their free 15-question packs.',member:'',plus:''},
    plus:{visitor:'🔒 This is PLUS content — the paid practice membership, on top of a free member account: 3 months $39 · 6 months $65 · 1 year $89, rate locked for your term.',member:'🔒 This is PLUS content — the paid practice membership: 3 months $39 · 6 months $65 · 1 year $89, rate locked for your term.',plus:''}
  };
  document.querySelectorAll('[data-lock]').forEach(function(el){
    var lvl=el.getAttribute('data-lock');
    var locked=(lvl==='member'&&TIER==='visitor')||(lvl==='plus'&&TIER!=='plus');
    if(locked){
      el.querySelectorAll('.live').forEach(function(l){l.style.display='none';});
      if(el.querySelector('.locknote')){/* F-06: note + door already baked into the bytes (tier_scrub) — do not duplicate */}
      else{var p=document.createElement('p');p.className='locknote';p.textContent=NOTES[lvl][TIER];el.appendChild(p);
      if(TIER==='visitor'){
        // Tier Funnel C1 (Oct 18, 2026): the Join free ask belongs on PLUS
        // locks too, not only member locks — for a visitor the funnel's
        // step 1 is the free account at ANY lock (PLUS rides on top of
        // it, as the note text itself says). Members at a PLUS lock get
        // the note only: they already hold the account it asks for.
        var a=document.createElement('a');a.className='btn joinbtn';a.href='profile.html';a.textContent='Join free';el.appendChild(a);}}}
    else{var s=document.createElement('span');s.className='openbadge';s.textContent=(lvl==='plus'?'✓ Included with your PLUS membership':'✓ In your member library');el.appendChild(s);}
  });
})();
