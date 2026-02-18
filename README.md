This is an MCP server that allows Claude to save, list, and read markdown notes in `~/dev-notes/`. It captures ideas, to-dos, or reference material without leaving the terminal.

## How to Install

1. Clone the repository
2. Run `npm install`
3. Add the server to your Claude Code MCP settings with `node index.js` as the command

## Tool Usage Examples

- **Save a note:** Ask Claude to "save a note called speaker-notes with today's notes"
- **List notes:** Ask Claude to "list all my dev notes"
- **Read a note:** Ask Claude to "read my speaker-notes note"

## Limitations

- Notes are stored locally in `~/dev-notes/`. There is no cloud sync or backup.
- Different titles may map to the same file name.
- There is no support for tags or subdirectories.
