# Process Reflection

## What I Built

I built an MCP server that lets Claude Code save, list, and read markdown notes stored in `~/dev-notes/`. Titles are slugified into filenames, keeping the system predictable and human-readable. The server exposes three tools: `save_note`, `list_notes`, and `read_note`.

## How Claude Code Helped

Claude Code was very responsive throughout development. I asked it to save a note called "project-ideas" with midterm project ideas, and it tested the full save workflow end-to-end. It listed all my dev notes when asked, which helped verify that the listing tool worked correctly.

## What Broke

At some point, I tried to run the "claude mcp add" command to configure Claude Code to use my server. Even with using my own file or folder names in the command, nothing that I wanted came out of it. So, to fix this, I asked Claude to create an .mcp.json file with context to all of my pervious requests, and the problem was resolved.

## What I Learned

Model Context Protocol, or MCP,  is an open-source architecture that helps with connecting AI applications to external systems.
Using MCP, different AI applications are able to connect to data sources, tools, and workflows. This allows them to access key information and perform tasks.

Because this was a very new topic for me to get into, I tried to stay as strict to the available tutorials as I could to avoid any errors. Now that I have experience with MCP servers, I'd like to create one that's more personalized that helps save resources that are more specific to me and things that I am already archiving.