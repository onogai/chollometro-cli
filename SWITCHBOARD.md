# Switchboard add-on

This fork retains the original MIT-licensed CLI and MCP implementation.
The managed add-on is a separate packaging path; the upstream Dockerfile
and CLI usage are unchanged. Supergateway 4.2.2 exposes the existing stdio
MCP over private streamable HTTP. All five tools are explicitly read-only.

For an existing anonymous source named chollometro, stage the replacement:

```bash
./switchboard addon install https://github.com/onogai/chollometro-cli.git --name chollometro --target production --stage-for-replacement
./switchboard addon logs chollometro
./switchboard addon cutover chollometro --dry-run
```

Only after verifying the candidate, run `./switchboard addon cutover chollometro`.
Review the five contracts in Manager, preserve the existing profile grants,
and test live tool calls and the scheduled deal digest. Keep the old service
available until acceptance; rollback is `./switchboard addon rollback chollometro`.
Do not remove the legacy Compose service or source checkout during staging.

The MCP has no persistent application data or credentials. The read-only
config mount satisfies the current Switchboard schema-v2 installation policy.
There are no published host ports.
