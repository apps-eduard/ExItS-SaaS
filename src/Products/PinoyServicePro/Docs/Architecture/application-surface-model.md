# Application Surface Model

**Status:** Planning baseline (PSP-00)  
**Implementation present:** No  
**Related decision:** PSP-D-00-03, PSP-D-00-05

| Surface | Role | Notes |
|---|---|---|
| Organization Web | Full administrative and operational service-management | Preferred primary surface to evaluate |
| Mobile / Field Web (PWA) | Potential operational / front-desk / service-provider React/TypeScript PWA | `.NET MAUI` permanently retired per 2026-12-23 Owner Architecture Decision ([ADR-024](../../../../docs/decisions/ADR-024-react-only-client-standard-and-legacy-ui-retirement.md)); not a full duplicate of Org Web |
| Customer / ExItS Personal | Future booking/history presentation | Only if explicitly authorized |
| Platform Admin | SaaS administration only | Must **not** become normal ServicePro operations UI |
| API | Product-owned ServicePro API | No project in PSP-00 |

No projects are created in PSP-00. Preferred direction is planning input for PSP-01 (PSP-D-00-03).
