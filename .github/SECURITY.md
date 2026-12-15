# Security Policy

El Culto is a public community website. Do not open a regular issue for a
suspected vulnerability.

## Reporting a vulnerability

Use **Security → Advisories → Report a vulnerability** in this repository when
that option is available. Otherwise, email `hi@santi020k.com` with:

- a concise description and the affected revision or page;
- safe reproduction steps and the expected impact;
- any mitigation you have already identified.

Do not include real credentials, invite links, member data, or destructive
proof-of-concept payloads. Reports and disclosure timing are coordinated privately.

## Supported versions

Only the current production deployment from `main` is supported. The internal
login, dashboard, and Auth Worker were retired in v2. The website does not
provide access controls for private community data.

Historical hosted resources are separate from the website. Do not mutate or
delete their databases, accounts, secrets, or saved drafts as part of a website fix.
