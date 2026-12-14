// Minimal administrator TOTP flow; secrets live only in component state.
(function(root) {
  async function prepare(mfa) {
    const {data,error}=await mfa.listFactors();
    if(error) throw new Error('mfa_list');
    const factor=(data?.totp || []).find(f=>f.status==='verified');
    if(factor) return {id:factor.id};
    return null;
  }
  async function enroll(mfa) {
    // Leftover unverified factors (e.g. an earlier attempt with a wrong phone clock) block a new enrolment with a name
    // conflict, so they are removed first. Verified factors are never touched here.
    const listed=await mfa.listFactors();
    const stale=(listed?.data?.all || []).filter(f=>f.factor_type==='totp' && f.status==='unverified');
    for(const f of stale) { if(typeof mfa.unenroll==='function') await mfa.unenroll({factorId:f.id}); }
    // Unique friendly name: the same name twice is refused by Supabase.
    const friendlyName='bcz-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    const {data,error}=await mfa.enroll({factorType:'totp',friendlyName});
    if(error || !data?.id || !data.totp) throw new Error('mfa_enroll');
    return {id:data.id, secret:data.totp.secret, qr:data.totp.qr_code};
  }
  async function verify(mfa,id,code) {
    if(!/^\d{6}$/.test(code)) throw new Error('mfa_code');
    const challenge=await mfa.challenge({factorId:id});
    if(challenge.error || !challenge.data?.id) throw new Error('mfa_challenge');
    const result=await mfa.verify({factorId:id,challengeId:challenge.data.id,code});
    if(result.error) throw new Error('mfa_verify');
    return result.data;
  }
  const api={prepare,enroll,verify};
  if(typeof module==='object' && module.exports) module.exports=api; else root.BCZ_MFA=api;
})(typeof window==='undefined'?globalThis:window);
