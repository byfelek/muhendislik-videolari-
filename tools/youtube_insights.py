# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "youtube-insights-mcp @ git+https://github.com/RaheesAhmed/youtube-insights-mcp@5fc835b75eb909bc31cc4ff97289d7211ce8c602",
# ]
# ///
"""Run youtube-insights-mcp for one of our two channels, each with its own Google sign-in.

usage: uv run tools/youtube_insights.py <muhendislik|medsection> <login|doctor|mcp> [login options]

Private files (all git-ignored):
  secrets/youtube.env                 YTMCP_YOUTUBE_API_KEY=...
  secrets/google_client_secret.json   OAuth client downloaded from Google Cloud
  secrets/youtube/<channel>/          that channel's token and cache
"""
import os
import pathlib
import sys

CHANNELS = ("muhendislik", "medsection")
SECRETS = pathlib.Path(__file__).resolve().parent.parent / "secrets"


def main() -> int:
    args = sys.argv[1:]
    if len(args) < 2 or args[0] not in CHANNELS or args[1] not in ("login", "doctor", "mcp"):
        print(__doc__, file=sys.stderr)
        return 2
    channel, command, rest = args[0], args[1], args[2:]

    # "none" = no HTTP auth; stdio opens no port. Write tools stay off (read-only scopes).
    os.environ["YTMCP_AUTH_MODE"] = "none"
    os.environ["YTMCP_HOST"] = "127.0.0.1"
    os.environ["YTMCP_ENABLE_WRITE_TOOLS"] = "false"
    os.environ["YTMCP_DATA_DIR"] = str(SECRETS / "youtube" / channel)
    client = SECRETS / "google_client_secret.json"
    if client.exists():
        os.environ["YTMCP_GOOGLE_CLIENT_SECRETS_FILE"] = str(client)
    env_file = str(SECRETS / "youtube.env")

    from youtube_insights_mcp import cli, config, server

    if command == "mcp":
        server.create_server(config.load_settings(env_file)).run(show_banner=False)
        return 0
    return cli.main(["--env-file", env_file, command, *rest])


if __name__ == "__main__":
    sys.exit(main())
