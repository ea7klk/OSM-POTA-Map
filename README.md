# OSM POTA Map

An interactive Leaflet map for Parks on the Air (POTA). The map shows POTA
features from OpenStreetMap (OSM) through the configured Overpass server and
adds a separate catalogue layer for active POTA parks that do not yet have an
OSM POTA reference. POTA data is requested directly from the external POTA
services; this application only serves the static web application and its
runtime configuration.

## Map layers and data precedence

- **OpenStreetMap:** OSM geometries and markers tagged with
  `communication:amateur_radio:pota` are displayed in the regular marker layer.
- **Unmapped POTA catalogue:** The external POTA service returns active parks
  whose references are not mapped in OSM, using the coordinates in the POTA
  catalogue. The map links to OSM so contributors can add the missing reference.
- **Current POTA spots:** A blue antenna layer shows spots in the current map
  view. The collapsible **POTA Spots** panel lists all current spots, newest
  first; clicking a reference centers the map on that spot at zoom level 9.
- Overpass clusters use a green style, while unmapped catalogue markers and
  their clusters use a red style in a separate Leaflet layer. The catalogue
  remains visible at every zoom level while the current bounding box is within
  the query limit. The external unmapped endpoint already excludes references
  that are mapped in OSM, so the client renders its response without another
  deduplication pass. Mapped parks whose POTA catalogue status is inactive are
  retained on the map and rendered in gray; their status is requested only for
  mapped references returned by Overpass in the current map view.

The browser requests official POTA names and active-status data for references
in the current OSM view, active unmapped parks for the current map bounds, and
current spots directly from the configured external endpoints. An OSM reference
that is not returned by the names or status services is left visible with its
OSM name and normal styling.

## Query limits

The map enforces a maximum visible bounding-box area of 50,000,000 km² before
requesting the external bounds-based services. Zoom in when the map reports
that the area is too large. There is no feature-count cap; very dense views can
take longer to download and render.

## Run locally

Requirements: Node.js 22 or later for tests and guide generation.

```sh
npm ci
npm test
```

The production container is a static Nginx image. To build and run it locally:

```sh
docker build -t osm-pota-map .
docker run --rm -p 3000:80 osm-pota-map
```

The image uses a Node.js build stage to safely optimize HTML and CSS and create
precompressed assets. The serving image contains only Nginx. Runtime API and
Matomo settings are written to `config.js` by the Nginx entrypoint, so the same
image can be configured separately for test and production.

## Configuration

The nginx image accepts these environment variables; `server.js` is a local
development server that reads the same ones.

The four `POTA_*` endpoints are served by the `pota-api` Service through an
IngressRoute on the map's own host (`fleet/potamap/pota-route.yaml`), so leaving
them unset is the normal case: the page falls back to `/api/pota/*` on its own
origin. Setting them is only needed to point a build at a different deployment.

| Variable | Default | Purpose |
| --- | --- | --- |
| `OVERPASS_URL` | `https://overpass-next.ea7klk.es/api/geojson` | GeoJSON endpoint the map reads. Must serve `/api/geojson`; an `/api/interpreter` value is rewritten to `/geojson` with a console warning. |
| `POTA_CATALOGUE_URL` | same origin, `/api/pota/unmapped` | Active, unmapped-park endpoint. |
| `POTA_NAMES_URL` | same origin, `/api/pota/names` | Official-name endpoint. |
| `POTA_STATUS_URL` | same origin, `/api/pota/status` | POTA active-status endpoint, queried with current mapped references. |
| `POTA_SPOTS_URL` | same origin, `/api/pota/spots` | Current-spots endpoint. |
| `MATOMO_ENABLED` | `false` | Enables Matomo tracking when set to `true`. |
| `MATOMO_URL` | empty | Matomo base URL. |
| `MATOMO_SITE_ID` | empty | Matomo site ID. |

## Production build and deployment

The production image is built and pushed by the GitHub Actions workflow in
`.github/workflows/docker-build.yml`. Pushing a branch named
`release/vX.Y.Z` builds and publishes a multi-architecture image to GHCR and
creates the matching GitHub release.

The deployment is registered by `spainip/infra` in the `ea7klk` Fleet
workspace and managed from `fleet/potamap/resources.yaml`. Production follows
`main`; the separate test registration follows `develop`. See
[`fleet-bootstrap/README.md`](fleet-bootstrap/README.md) for registration and
shared-storage ownership. After a
successful build, update the image there to the immutable GHCR digest and merge
or push that manifest change to `main`. Fleet then rolls out the new image. The
Deployment uses two replicas with `maxUnavailable: 0`, `maxSurge: 1`, readiness
checks, and a ten-second minimum ready time so existing pods remain available
while replacements become ready. Both replicas currently target the
`spainip-k3s` node.

## Development checks

Run the test suite with:

```sh
npm test
```

The multilingual OSM/POTA guides are maintained as Markdown in `docs/` and
rendered as static pages in `help/`. After editing a guide, regenerate the web
pages with:

```sh
npm run build:guides
```

The guide renderer uses the Node.js runtime already present in the app.

## Contributing

Contributions to improve the map data are welcome. See the [multilingual guide
to adding a POTA reference to OpenStreetMap](docs/adding-pota-reference-to-osm.md)
and its Spanish, English, German, Italian, and French examples.

## Credits

Created by Volker Kerkhoff, EA7KLK. Map data is provided by OpenStreetMap and
the POTA park catalogue; mapping uses Leaflet.
