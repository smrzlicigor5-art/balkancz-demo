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
    const {data,error}=await mfa.enroll({factorType:'totp'});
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
