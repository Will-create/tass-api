'use strict';

exports.install = function() {
    ROUTE('GET /community/join/{token}/', action_join_form);
    ROUTE('POST /community/join/{token}/', action_join_submit, [], 1024 * 100);
};

function esc(s) {
    return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderPage(title, bodyHtml) {
    return '<!doctype html><html><head><meta charset=\"utf-8\" />' +
        '<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />' +
        '<title>' + esc(title) + '</title>' +
        '<style>' +
        ':root{--bg:#f4f8ff;--card:#fff;--ink:#0f172a;--muted:#475569;--brand:#005bbb;--ok:#0a7d37;--line:#dbe5f2}' +
        '*{box-sizing:border-box}body{margin:0;font-family:Segoe UI,Roboto,Arial,sans-serif;background:linear-gradient(165deg,#eef5ff,#ffffff);color:var(--ink)}' +
        '.wrap{max-width:760px;margin:24px auto;padding:0 16px}.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;box-shadow:0 10px 28px rgba(0,49,122,.08)}' +
        'h1{margin:0 0 8px;font-size:1.4rem}.sub{margin:0 0 18px;color:var(--muted)}label{display:block;margin:12px 0 6px;font-weight:600}' +
        'input,select,textarea{width:100%;padding:11px;border:1px solid #c9d7eb;border-radius:10px;font:inherit;background:#fff}' +
        'textarea{min-height:90px;resize:vertical}.row{display:grid;gap:12px;grid-template-columns:1fr 1fr}.chips{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}' +
        '.chip{display:flex;align-items:center;gap:6px;padding:8px 10px;border:1px solid #c9d7eb;border-radius:999px;background:#f9fbff}' +
        '.check{display:flex;gap:10px;align-items:flex-start;margin-top:12px;color:var(--muted)}button{margin-top:14px;padding:12px 16px;border:0;border-radius:10px;background:var(--brand);color:#fff;font-weight:700;cursor:pointer}' +
        '.ok{color:var(--ok);font-weight:700}.small{font-size:.92rem;color:var(--muted)}@media(max-width:700px){.row{grid-template-columns:1fr}}' +
        '</style></head><body><div class=\"wrap\"><div class=\"card\">' + bodyHtml + '</div></div></body></html>';
}

function action_join_form(token) {
    var ctrl = this;
    var community = MODULE('community');
    var v = community.verifyJoinToken(token);
    if (!v.ok) {
        ctrl.content(renderPage('Lien invalide', '<h1>Lien invalide ou expiré</h1><p class=\"sub\">Merci de demander un nouveau lien via WhatsApp.</p>'), 'text/html');
        return;
    }

    community.markInviteClicked(v.phone, v.campaignType, function() {});

    var form = '' +
        '<h1>Rejoins la communauté TASS</h1>' +
        '<p class=\"sub\">10k membres. Visibilité gratuite. Recommandations en continu.</p>' +
        '<form method=\"post\" action=\"/community/join/' + esc(token) + '/\">' +
        '<div class=\"row\">' +
        '<div><label>Nom complet</label><input name=\"full_name\" required maxlength=\"160\" /></div>' +
        '<div><label>Ville</label><input name=\"city\" maxlength=\"120\" placeholder=\"Ouagadougou\" /></div>' +
        '</div>' +
        '<div class=\"row\">' +
        '<div><label>Langue</label><select name=\"language\"><option value=\"fr\">Français</option><option value=\"en\">English</option></select></div>' +
        '<div><label>Type de profil</label><select name=\"member_type\"><option value=\"individual\">Particulier</option><option value=\"service\">Prestataire</option><option value=\"shop\">Boutique</option></select></div>' +
        '</div>' +
        '<label>Domaine / tags (séparés par des virgules)</label>' +
        '<input name=\"domain_tags\" maxlength=\"500\" placeholder=\"coiffure, livraison, électricité\" />' +
        '<label>Présentation courte</label>' +
        '<textarea name=\"description\" maxlength=\"2000\" placeholder=\"Décris ton activité en quelques lignes...\"></textarea>' +
        '<div class=\"chips\"><label class=\"chip\"><input type=\"checkbox\" name=\"catalog_enabled\" value=\"1\" /> J\'ai une offre/catalogue</label>' +
        '<label class=\"chip\"><input type=\"checkbox\" name=\"marketing_opt_in\" value=\"1\" checked /> Je veux recevoir les opportunités TASS</label></div>' +
        '<label class=\"check\"><input type=\"checkbox\" name=\"consent\" value=\"1\" required />' +
        '<span>J\'accepte de rejoindre la communauté TASS et d\'être recommandé selon mes informations.</span></label>' +
        '<button type=\"submit\">Confirmer mon inscription</button>' +
        '<p class=\"small\">Téléphone lié: ' + esc(v.phone) + '</p>' +
        '</form>';

    ctrl.content(renderPage('Communauté TASS', form), 'text/html');
}

function action_join_submit(token) {
    var ctrl = this;
    var community = MODULE('community');
    var v = community.verifyJoinToken(token);
    if (!v.ok) {
        ctrl.content(renderPage('Lien invalide', '<h1>Lien invalide ou expiré</h1><p class=\"sub\">Merci de demander un nouveau lien via WhatsApp.</p>'), 'text/html');
        return;
    }

    var body = ctrl.body || {};
    if (!(body.consent === '1' || body.consent === 1 || body.consent === true || body.consent === 'true' || body.consent === 'on')) {
        ctrl.content(renderPage('Consentement requis', '<h1>Consentement requis</h1><p class=\"sub\">Merci de cocher le consentement pour finaliser ton inscription.</p>'), 'text/html');
        return;
    }

    community.upsertMember({
        phone: v.phone,
        full_name: body.full_name || '',
        language: (body.language === 'en' ? 'en' : 'fr'),
        city: body.city || '',
        country: 'BF',
        member_type: (body.member_type || 'individual'),
        domain_tags: body.domain_tags || '',
        description: body.description || '',
        catalog_enabled: body.catalog_enabled === '1' || body.catalog_enabled === 1 || body.catalog_enabled === true || body.catalog_enabled === 'on',
        consent_joined_at: new Date(),
        marketing_opt_in: body.marketing_opt_in === '1' || body.marketing_opt_in === 1 || body.marketing_opt_in === true || body.marketing_opt_in === 'on',
        active: true
    }, function(err) {
        if (err) {
            ctrl.content(renderPage('Erreur', '<h1>Une erreur est survenue</h1><p class=\"sub\">Réessaie dans quelques minutes.</p>'), 'text/html');
            return;
        }
        community.markInviteJoined(v.phone, v.campaignType, function() {});
        ctrl.content(renderPage('Inscription confirmée',
            '<h1 class=\"ok\">Inscription validée ✅</h1>' +
            '<p class=\"sub\">Bienvenue dans la communauté TASS. Tu pourras être recommandé selon ton profil.</p>' +
            '<p class=\"small\">Tu peux retourner sur WhatsApp et continuer à discuter avec TASS.</p>'), 'text/html');
    });
}
