# Security Policy

## Supported versions

Security fixes are backported to the latest minor release of the most recent major version. Pre-release (`0.x` / `-rc`) versions receive fixes only on the current head.

## Reporting a vulnerability

This plugin renders agent-generated question content in the browser. Treat a question payload from an untrusted agent as untrusted input and report any path where it can escape the intended DOM surface (script injection, style exfiltration, network access) to the maintainer privately, with a minimal reproduction. Do not open a public issue for exploitable findings.