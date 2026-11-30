# ADR-0010: Personal GitHub account integration

- **Status:** Accepted
- **Date:** 2026-11-30
- **Supersedes:** The GitHub Organization identity and team-management portions of ADR-0004

## Context

This deployment is owned by the personal GitHub account `Goutam-0810`, not a GitHub Organization. GitHub Organization APIs for team creation and member synchronization therefore cannot be used as the platform's identity source.

Backstage's built-in GitHub discovery provider is intended for an Organization or GitHub App. It is not a general personal-account repository crawler. The platform must not configure a personal username as an Organization and assume that discovery or team endpoints will work.

## Decisions

1. **Repository owner:** `Goutam-0810` owns the platform repository `internal-developer-platform`. The legacy `GITHUB_ORG` personalization variable is retained temporarily for setup-script compatibility, but its value is an owner/login and is not used with `/orgs/*` API endpoints.
2. **Authentication:** GitHub OAuth resolves the authenticated account by its stable GitHub numeric user ID using `userIdMatchingUserEntityAnnotation`. The reviewed catalog User entity is `backstage/catalog/users/goutam.yaml`.
3. **Users and Groups:** Users and Groups are maintained as reviewed catalog YAML. Group membership and platform-admin authorization are based on Backstage catalog relations, not GitHub Organization teams.
4. **Team provisioning:** The team-namespace scaffolder creates a Backstage Group YAML file, updates the reviewed all-entities index idempotently, generates Kubernetes manifests, then opens a pull request in the personal platform repository. It does not call GitHub Organization team APIs.
5. **Repository ingestion:** Platform catalog entities are registered through checked-in catalog locations and scaffolder registration. The organization-scoped GitHub discovery provider is not configured for this personal account. DORA repository discovery uses GitHub's user repository/search APIs with the owner login.
6. **Copilot metrics:** Organization-level Copilot usage and seat billing endpoints are disabled because they require an eligible GitHub Organization subscription and permissions.
7. **Secrets:** GitHub PATs and OAuth credentials are provided through local environment files or AWS Secrets Manager. They are never committed. Local PostgreSQL and Grafana credentials are generated once and persisted in `local/backstage/.env`; the bootstrap scripts apply them without deleting existing data volumes.

## Consequences

- A GitHub Organization is not required for the local platform or personal repository scaffolding.
- New Backstage Groups are created through reviewed pull requests, rather than GitHub team synchronization.
- Repository discovery is explicit/scaffolder-driven; adding an existing repository requires registering its catalog location or adding it to the reviewed catalog index.
- Features that fundamentally require Organization APIs (team membership management and organization Copilot billing metrics) are not presented as available.
- The PAT used for repository operations must have only the permissions required by the enabled workflows. No `read:org` or `delete_repo` scope is required for this architecture.
