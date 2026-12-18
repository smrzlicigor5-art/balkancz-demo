// Best-effort per-instance quotas. Serverless cold starts and parallel instances reset/split counters.
const buckets = new Map();
const LIMITS = { submit: [[5,3600],[20,86400]], order:[[5,86400]], admin:[[120,60]], export:[[3,86400]], delete_request:[[3,86400]], consent_withdraw:[[10,3600]], roles:[[30,3600]], audit:[[30,3600]], payment_create:[[10,3600]] };
function rateLimit(res, userId, scope, now=Date.now()) {
  const limits=LIMITS[scope];
  if (!limits) throw new Error('unknown rate limit scope');
  // Expire idle entries and bound memory; fail closed when full.
  for (const [key,entry] of buckets) if (entry.expires <= now) buckets.delete(key);
  const key=scope+':'+userId;
  let entry=buckets.get(key);
  if (!entry && buckets.size>=10000) { res.setHeader('Retry-After','60'); return false; }
  entry=entry || {times:[],expires:0};
  const longest=Math.max(...limits.map(x=>x[1]))*1000;
  entry.times=entry.times.filter(t=>t>now-longest);
  let retry=0;
  for (const [max,seconds] of limits) {
    const active=entry.times.filter(t=>t>now-seconds*1000);
    if(active.length>=max) retry=Math.max(retry,Math.ceil((active[active.length-max]+seconds*1000-now)/1000));
  }
  if(retry>0) {res.setHeader('Retry-After',String(retry)); return false;}
  entry.times.push(now); entry.expires=now+longest; buckets.set(key,entry); return true;
}
module.exports={rateLimit};
