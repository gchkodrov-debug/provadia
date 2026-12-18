// Additive truth fix: no undefined tags, no false Movie #2 YouTube claim.
const fix=()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){let t=n.nodeValue;if(!t)continue;let o=t.replace(/\s*\u00b7?\s*undefined\b/gi,'');if(/youtube/i.test(o)&&/(movie\s*#?2|clay window|ep002|ep003|water runs uphill)/i.test(o))o='Movie #2 \u2014 coming soon.';if(o!==t)n.nodeValue=o;}};
let q=null;const run=()=>{if(q)return;q=setTimeout(()=>{q=null;fix();},200);};
if(document.body){fix();new MutationObserver(run).observe(document.body,{childList:true,subtree:true});}
