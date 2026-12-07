# Wix form integration

Validation, form normalization, value mapping and submission state are from the official Wix Headless Forms templates, shipped with Wix plugin 21.0.0:
https://github.com/wix/skills/tree/main/skills/wix-headless-templates/forms

The REST transport imports are adjusted for this folder. `client.ts` retains Wix's response/error behavior and uses the existing standalone form's public visitor authorization endpoint in place of a newly created OAuth app. Authorization is fetched in the visitor's browser; no owner token, API key or saved bearer token is included in the project.

The original form ID, fields, rules, required flags, success message and advanced spam-protection setting are retained. The client reads the current public schema before enabling submission. A secure link to the original form remains available when connectivity or additional verification prevents a native submission.
