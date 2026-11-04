# Fleet bootstrap

`gitrepos.yaml` bootstraps only the infrastructure GitRepo in `fleet-local`.
The authoritative application registrations live in `spainip/infra/fleet`:

- `potamap-gitrepo.yaml`: `ea7klk/osm-pota-map`, branch `main`, paths
  `fleet/potamap` and `fleet/storage`.
- `potamap-test-gitrepo.yaml`: `ea7klk/osm-pota-map-test`, branch `develop`,
  path `fleet/potamap-test`.
- `potamap-sealed-secrets-gitrepo.yaml`: `ea7klk/osm-pota-map-sealed-secrets`,
  branch `main`, path `fleet/sealed-secrets`.

All three registrations use the `ea7klk` Fleet workspace. Workloads continue
in the Kubernetes namespace `potamap`; the controller runs in `kube-system`.
Do not register these GitRepos from the application bundle itself.

The existing `fleet/storage` bundle owns the shared `retained-local` class
and Traefik ACME PV/PVC. Keep that path and its Helm release name during this
registration handoff; moving shared storage requires a separate ownership
handoff. It is not Potamap application data.

The k3s server loads the active bootstrap copy from
`/var/lib/rancher/k3s/server/manifests/fleet-gitrepos.yaml`. Existing server
copies may still contain the old application registration; replace them with
this infra-only file before future bootstrap changes. Do not delete the live
GitRepo during migration. Keep `github-auth` out of Git and manage it through
the protected cluster secret process.
