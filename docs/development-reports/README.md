# Development reports

Historical engineering notes written while the project was being built, tested and hardened
(audits, payment lifecycle design, local end-to-end setup, QA reports). They are kept as a record
of how the system evolved and why certain safeguards exist.

> **Note:** these reports were written before the repository was reorganised. They refer to the
> original folder names and to Windows paths on the original development machine:
>
> | Name used in the reports | Folder in this repository |
> |---|---|
> | `gsrtc-backend/` | `backend/` |
> | `gsrtc-tracker/` | `passenger-web/` |
> | `safarix admin site/` | `admin-portal/` |
>
> They also describe the local MongoDB setup used at the time; the project now uses MongoDB Atlas
> only. Command output and counts quoted in them describe the state of the code at the time they were
> written. For current setup instructions use the root [README](../../README.md).

| Report | Topic |
|---|---|
| [full-project-discovery-audit.md](./full-project-discovery-audit.md) | Whole-project audit, findings and remediation log |
| [local-demo-readiness-report.md](./local-demo-readiness-report.md) | Readiness of the local demo environment |
| [phase12-local-e2e-setup.md](./phase12-local-e2e-setup.md) | Safe local end-to-end test setup procedure |
| [phase14-local-e2e-report.md](./phase14-local-e2e-report.md) | Local end-to-end test report |
| [phase16-final-qa-report.md](./phase16-final-qa-report.md) | Final QA report |
| [admin-first-account-bootstrap.md](./admin-first-account-bootstrap.md) | How the first admin account is created |
| [phase8-payment-integration.md](./phase8-payment-integration.md) | Payment integration scaffold |
| [phase9-payment-lifecycle.md](./phase9-payment-lifecycle.md) | Payment lifecycle design |
| [phase15-payment-readiness.md](./phase15-payment-readiness.md) | Payment readiness review |
| [payment-diagnosis-report.md](./payment-diagnosis-report.md) | Payment issue diagnosis |
