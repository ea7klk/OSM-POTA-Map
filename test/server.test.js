const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const serverSource = fs.readFileSync(require.resolve('../server'), 'utf8');

test('serves only the static app and external API configuration', () => {
    assert.doesNotMatch(serverSource, /app\.get\(['"]\/api\/pota\//);
    assert.doesNotMatch(serverSource, /PotaCatalogueService|startNightlyCsvRefresh|normalizePotaReference/);
    assert.match(serverSource, /POTA_CATALOGUE_URL = process\.env\.POTA_CATALOGUE_URL/);
    assert.match(serverSource, /POTA_NAMES_URL = process\.env\.POTA_NAMES_URL/);
    assert.match(serverSource, /POTA_STATUS_URL = process\.env\.POTA_STATUS_URL/);
    assert.match(serverSource, /POTA_SPOTS_URL = process\.env\.POTA_SPOTS_URL/);
});

test('leaves the POTA endpoints to the page, not to a baked-in host', () => {
    // These used to assert api.spainip.es URLs here. That gateway was
    // decommissioned on 2026-12-08, and a default naming it would hand a
    // developer an endpoint that answers 404. Empty means app.js falls back to
    // /api/pota/* on whatever origin is serving the page.
    assert.doesNotMatch(serverSource, /api\.spainip\.es/);
    assert.match(serverSource, /POTA_CATALOGUE_URL = process\.env\.POTA_CATALOGUE_URL \|\| '';/);
    assert.match(serverSource, /POTA_SPOTS_URL = process\.env\.POTA_SPOTS_URL \|\| '';/);
});

test('configures the external POTA status endpoint', () => {
    assert.match(serverSource, /window\.POTA_STATUS_URL = '\$\{POTA_STATUS_URL\}'/);
    assert.match(serverSource, /POTA_STATUS_URL = process\.env\.POTA_STATUS_URL \|\| '';/);
});
