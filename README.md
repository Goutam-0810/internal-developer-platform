<div align="center">

# 🚀 Internal Developer Platform

### A production-ready Internal Developer Platform — in a single `git clone`

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/Goutam-0810/internal-developer-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/Goutam-0810/internal-developer-platform/actions/workflows/ci.yml)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=Goutam-0810_internal-developer-platform&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Goutam-0810_internal-developer-platform)
[![Docs](https://img.shields.io/badge/docs-repository-blue)](docs/)

A Backstage developer portal, golden-path Helm chart, 59 scaffold templates, an AI/ML platform and full observability — wired to both a local Kind cluster and AWS EKS. Runs locally in ~15 minutes.

![Platform Planes](docs/assets/platform-planes.png)

<video src="https://github.com/user-attachments/assets/1f62cfc3-f645-4960-b0f7-9725324c9a13"
       poster="docs/assets/idp-platform-teaser-thumbnail.jpg"
       controls muted loop playsinline width="100%">
  <a href="https://github.com/user-attachments/assets/1f62cfc3-f645-4960-b0f7-9725324c9a13"><img src="docs/assets/idp-platform-teaser-thumbnail.jpg" alt="Watch the platform teaser" width="100%"></a>
</video>

**▶ [Watch the 75-second teaser](https://github.com/user-attachments/assets/1f62cfc3-f645-4960-b0f7-9725324c9a13)** · **[Screenshots](docs/screenshots.md)**

</div>

## What you get

- **Developer portal**: Backstage with catalog, TechDocs, Tech Radar and 59 software templates (services, QA suites, mobile, AI/ML, infra). See [Golden Path](docs/golden-path.md).
- **Golden-path chart**: one Helm chart for every service, with health checks, metrics, RBAC, PDBs and optional Argo Rollouts canaries.
- **Shift-left quality**: a Bronze/Silver/Gold scorecard, PR quality gates and contract testing. See [Shift-Left Quality](docs/shift-left.md).
- **AI/ML platform**: KAgent agents, 8 MCP servers, MLflow and Langfuse, all behind one AI Gateway and LiteLLM. See [AI Assistant](docs/ai-assistant.md).
- **Observability**: Prometheus, Grafana, Loki, Tempo, Sloth SLOs, DORA and FinOps. See [DORA + FinOps](docs/dora-finops.md).
- **Engineering Intelligence**: evidence-backed health scores and a maturity model built from the platform's own telemetry. See [docs](docs/engineering-intelligence/product-vision.md).
- **Infrastructure**: Terraform for the foundation plus Crossplane for per-service resources, in one AWS region across three AZs. See [Crossplane vs Terraform](docs/crossplane-vs-terraform.md) and [ADR-0009](docs/design/adr-0009-single-region-multi-az.md).
- **Opt-in extra**: the [Agentic Development Platform](docs/agentic-platform.md), which adds agents behind a human-approval gate.

## Developer workflow

The platform follows a **scaffold → validate → build → deploy → observe** workflow.

1. **Create a service:** open Backstage, choose a golden-path template and provide the service details. The Scaffolder generates the service repository, CI workflow, Dockerfile, Helm values and Backstage catalog metadata.
2. **Validate changes:** push code to GitHub. The service CI runs the applicable linting, dependency/security checks, tests, coverage gate and container smoke test. The platform repository also has a [CI workflow](.github/workflows/ci.yml) for platform-level checks.
3. **Deploy locally:** build and push the image to the local registry at `localhost:5003`, then use Backstage's **Deploy Service to local Kind cluster** action (or the documented Helm command). ArgoCD keeps GitOps-managed resources in sync.
4. **Deploy on AWS when configured:** the [Build and Deploy workflow](.github/workflows/build-and-deploy.yml) validates changed services, authenticates to AWS with GitHub OIDC when `AWS_ROLE_ARN` is configured, pushes and signs the image in ECR, then commits the immutable image tag to the platform repository's Helm values. ArgoCD detects that Git change and deploys with the shared Helm chart; CI does not run `helm upgrade` directly against EKS. The ECR/tag-update jobs skip when the AWS role secret is absent.
5. **Operate and observe:** use the Backstage catalog, Kubernetes status, DORA/scorecards and Grafana dashboards to inspect the service. The AI/ML layer is optional and is installed separately.

The flow and its local/AWS differences are documented in the [Golden Path guide](docs/golden-path.md) and [Platform Architecture](docs/architecture.md). The [Docs workflow](.github/workflows/docs.yml) separately builds the documentation site and publishes it from `main`.

## Screenshots

These are repository screenshots from the running developer portal. The [full screenshot gallery](docs/screenshots.md) includes the catalog, scaffolder, GitOps, scorecards, observability and AI/ML views.

![Backstage platform dashboard](docs/assets/screenshots/platform-dashboard.jpg)

![Software catalog](docs/assets/screenshots/catalog-components.jpg)

![Software scaffolder templates](docs/assets/screenshots/scaffolder-templates.jpg)

![Grafana IDP services dashboard](docs/assets/screenshots/grafana-idp-services.jpg)

## Quick start

### Prerequisites

| Path | Install first |
|---|---|
| **Local (Kind)** | `git`, `docker`, `kind` ≥ 0.27, `kubectl`, `helm` ≥ 3.14 — `brew install kind kubectl helm docker` on macOS |
| **AWS** | Everything above, plus `aws` CLI (run `aws configure`), `terraform` ≥ 1.5, `jq` |

The full core install is resource-intensive: budget about **13 GB of Docker VM memory**; the complete AI/ML layer needs more. For a smaller local environment, use the documented lean mode (`--skip-obs --skip-policies --skip-dora`) to keep Backstage, ArgoCD and the reference service while omitting optional observability and policy components. See [machine requirements and lean-mode commands](docs/local-setup.md#machine-requirements-and-what-to-do-if-you-dont-have-them).

### Install

Clone this repository, then:

```bash
git clone https://github.com/Goutam-0810/internal-developer-platform.git && cd internal-developer-platform
./scripts/setup.sh
```

`setup.sh` is the only command you run by hand. It personalises the repo's placeholders, then asks **local or AWS** and runs the right installer for you. Don't run `bootstrap-local.sh` again afterwards: it has already run. To add the optional AI/ML stack, run `./scripts/bootstrap-ai.sh` (add `--aws` on EKS).

Day-2 operations (recreate, `--destroy`, `--start-backstage`, …) use the bootstrap scripts directly. See [Scripts Reference](docs/scripts-reference.md). For AWS, follow the [AWS Deployment Guide](docs/DEPLOYMENT_GUIDE.md) first.

### Open it

| Service | URL |
|---|---|
| Backstage | http://backstage.idp.local |
| Grafana | http://grafana.idp.local (`admin` / password in `local/backstage/.env`) |
| ArgoCD | http://argocd.idp.local |
| Prometheus | http://prometheus.idp.local |

All URLs and credentials: [Local Setup → Access services](docs/local-setup.md#access-services). Third-party accounts are optional; see [integrations](docs/local-setup.md#optional-third-party-integrations).

## Compatibility

| Component | Tested version |
|---|---|
| Backstage | v1.50.4 |
| Kubernetes | 1.35 (EKS) · 1.33.1 (Kind) |
| Helm | 3.x / 4.x |
| Kind | ≥ 0.27 |
| ArgoCD | v3.4 (chart 9.5.13) |
| Terraform | ≥ 1.5 (CI pins 1.10.5) |
| Go (hello-service) | 1.26 |
| Node.js (Backstage) | 22 or 24 (CI builds on 24; the MCP servers run on Node 20) |

## Documentation

Start with the [Quickstart](docs/getting-started.md) for a guided local installation. The [documentation index](docs/index.md) links architecture, workflows, operating guides and reference material.

| Doc | Description |
|---|---|
| [Local Setup](docs/local-setup.md) | Full local walkthrough, URLs, integrations |
| [AWS Deployment Guide](docs/DEPLOYMENT_GUIDE.md) | Step-by-step deployment and AWS costs |
| [Architecture](docs/architecture.md) | Platform planes, layers, known limitations |
| [Golden Path](docs/golden-path.md) | Scaffold → deploy → observe |
| [CLI Reference](docs/cli-reference.md) | The `idp` CLI |
| [Scripts Reference](docs/scripts-reference.md) | Every `scripts/*.sh` script |
| [AI Assistant](docs/ai-assistant.md) | KAgent, MCP servers, AI Gateway, Langfuse |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common local and AWS issues |
| [Design decisions](docs/design/) | ADRs |

Documentation is maintained in the [`docs/`](docs/) directory.

## Contributing

Issues and PRs are welcome. Before opening a PR, run:

```bash
helm lint helm/service-template
cd backstage/app && yarn lint && yarn test
cd services/hello-service && go test ./...
cd cli && go build ./... && go vet ./...
```

If you touched `backstage/catalog/`, a `catalog-info.yaml`, an `mkdocs.yml` or any `docs/` content, also run:

```bash
pip install pyyaml mkdocs==1.6.1 mkdocs-techdocs-core==1.7.1 mkdocs-material==9.7.7
python3 scripts/validate-catalog-templates.py
python3 scripts/check-techdocs.py
```

Working with [Claude Code](https://claude.com/claude-code)? The repo ships skills and sub-agents under `.claude/` (`/platform-architect`, `/platform-engineer`, `/platform-reviewer`, …).

## License

[MIT](LICENSE) — free to use, fork, and build on.

<div align="center">

[View repository](https://github.com/Goutam-0810/internal-developer-platform)

</div>
