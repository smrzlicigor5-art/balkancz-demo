const { getUser, sendJson } = require('./_auth');

// Download links for the official forms. They are handed out only to signed-in users.
// Every link points to the institution's own server; BalkanCZ does not host copies.
// Last checked against the official source: 2026-12-04 (each URL downloaded; title verified).
// VZP links redirect to media.vzpstatic.cz (VZP's own file server).
const FORM_LINKS = {
  'ipc-oznameni-zmen': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2024/11/Oznameni-zmen.pdf' },
  'ipc-dlouhodoby-pobyt': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2024/05/Tiskopis_zadosti_o_vydani_a_prodlouzeni_doby_platnosti_povoleni_k_dlouhodobemu_pobytu.pdf' },
  'ipc-zamestnanecka-karta': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2025/01/Zadost_o_vydani_nebo_prodlouzeni_platnosti_zamestnanecke_karty_CZE-ENG_12122024.pdf' },
  'ipc-zmena-zamestnavatele': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2025/09/Oznameni_ENG_vyplnovaci-_5S-1.10.2025.pdf' },
  'ipc-registrace-eu': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2025/01/Tiskopis-zadosti-o-osvedceni-o-registraci-%C2%A787a_vyplnovaci-12122024_ZAM.pdf' },
  'ipc-trvaly-eu': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2025/01/Tiskopis-zadosti-o-TP-vyplnovaci_12122024_ZAM.pdf' },
  'ipc-trvaly-3': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2022/12/Tiskopis_zadosti_o_vydani_povoleni_k_trvalemu_pobytu_-_obcane_3_zemi-4.pdf' },
  'ipc-ubytovani': { kind: 'doc', url: 'https://ipc.gov.cz/wp-content/uploads/2022/12/Potvrzeni_o_zajisteni_ubytovani-FO.doc' },
  'ipc-rodne-cislo': { kind: 'pdf', url: 'https://ipc.gov.cz/wp-content/uploads/2024/11/Zadost-o-poskytnuti-rodneho-cisla.pdf' },
  'vzp-prihlaska': { kind: 'pdf', url: 'https://www.vzp.cz/formulare/prihlaska-pojistence.pdf' },
  'vzp-dite': { kind: 'pdf', url: 'https://www.vzp.cz/formulare/prihlaska-ditete-s-pobytem-v-cr.pdf' },
  'cssz-prehled-osvc': { kind: 'pdf', url: 'https://www.cssz.gov.cz/documents/20143/3201321/OSVC25+formul%C3%A1%C5%99.pdf/7c207fcb-496a-9794-d6fd-5b8b0f70c2ba' },
  'fs-prohlaseni': { kind: 'pdf', url: 'https://financnisprava.gov.cz/assets/tiskopisy/5457_27.pdf' },
  'fs-dap-online': { kind: 'online', url: 'https://adisspr.mfcr.cz/pmd/epo/formulare' },
  'rzp-jrf-online': { kind: 'online', url: 'https://rzp.gov.cz/jrf/cs/' }
};

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, code: 'method' });
  const user = await getUser(req);
  if (!user) return sendJson(res, 401, { ok: false, code: 'auth_required' });
  return sendJson(res, 200, { ok: true, links: FORM_LINKS });
};
