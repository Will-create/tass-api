'use strict';

exports.install = function() {
    ROUTE('GET /u/{code}/', action_resolve_short_link);
};

function action_resolve_short_link(code) {
    var ctrl = this;
    var shortener = MODULE('shortener');

    shortener.resolve(code, function(err, target) {
        if (err || !target) {
            ctrl.res.writeHead(404, { 'Content-Type': 'application/json' });
            return ctrl.res.end(JSON.stringify({ error: 'Short link not found' }));
        }
        ctrl.redirect(target);
    });
}
