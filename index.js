// ============================================================
// Dev Notes MCP Server
// A simple MCP (Model Context Protocol) server that lets
// Claude Code save, list, and read markdown notes in ~/dev-notes/
// ============================================================

const fs = require("fs/promises");
const path = require("path");
const os = require("os");

// Import the two things we need from the MCP SDK:
// - McpServer: sets up the server and lets us register tools
// - StdioServerTransport: communicates over stdin/stdout (how Claude Code talks to MCP servers)
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const {
  StdioServerTransport,
} = require("@modelcontextprotocol/sdk/server/stdio.js");

// We use zod to define the shape of tool parameters.
// It's included with the MCP SDK, so no extra install needed.
const { z } = require("zod");

// ---------------------
// Configuration
// ---------------------

// All notes are stored as .md files in ~/dev-notes/
const NOTES_DIR = path.join(os.homedir(), "dev-notes");

// ---------------------
// Helper functions
// ---------------------

/**
 * Turns a human-readable title into a filename-safe slug.
 * Example: "Project Ideas" → "project-ideas"
 */
function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-") // replace non-alphanumeric chars with hyphens
    .replace(/^-+|-+$/g, ""); // remove leading/trailing hyphens
}

/**
 * Ensure the ~/dev-notes/ directory exists, creating it if necessary.
 */
async function ensureNotesDir() {
  await fs.mkdir(NOTES_DIR, { recursive: true });
}

// ---------------------
// Create the MCP server
// ---------------------

const server = new McpServer({
  name: "dev-notes", // Unique name for this server
  version: "1.0.0",
});

// =====================
// Tool 1: save_note
// =====================
// Saves a markdown file to ~/dev-notes/ using a slugified title as the filename.
server.tool(
  "save_note",
  "Save a markdown note to ~/dev-notes/. Creates the directory if it doesn't exist.",
  {
    // Define the parameters this tool accepts using zod schemas
    title: z.string().describe("The title of the note (used as filename)"),
    content: z
      .string()
      .describe("The markdown content to save in the note file"),
  },
  async ({ title, content }) => {
    await ensureNotesDir();

    const slug = slugify(title);
    const filePath = path.join(NOTES_DIR, `${slug}.md`);

    // Write the file (creates or overwrites)
    await fs.writeFile(filePath, content, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `Note saved to ${filePath}`,
        },
      ],
    };
  }
);

// =====================
// Tool 2: list_notes
// =====================
// Lists all .md files in ~/dev-notes/ with their last-modified dates.
server.tool(
  "list_notes",
  "List all saved notes in ~/dev-notes/ with titles and last-modified dates.",
  // No parameters needed — pass an empty schema
  {},
  async () => {
    await ensureNotesDir();

    // Read all entries in the notes directory
    const files = await fs.readdir(NOTES_DIR);

    // Filter to only .md files
    const mdFiles = files.filter((f) => f.endsWith(".md"));

    if (mdFiles.length === 0) {
      return {
        content: [{ type: "text", text: "No notes found in ~/dev-notes/" }],
      };
    }

    // Build a summary of each note with its last-modified date
    const notes = await Promise.all(
      mdFiles.map(async (file) => {
        const stats = await fs.stat(path.join(NOTES_DIR, file));
        const title = file.replace(/\.md$/, ""); // strip .md extension
        const modified = stats.mtime.toISOString();
        return `- ${title} (modified: ${modified})`;
      })
    );

    return {
      content: [
        {
          type: "text",
          text: `Found ${mdFiles.length} note(s):\n\n${notes.join("\n")}`,
        },
      ],
    };
  }
);

// =====================
// Tool 3: read_note
// =====================
// Reads and returns the contents of a note by title.
server.tool(
  "read_note",
  "Read a note from ~/dev-notes/ by its title.",
  {
    title: z
      .string()
      .describe("The title of the note to read (will be slugified to find the file)"),
  },
  async ({ title }) => {
    const slug = slugify(title);
    const filePath = path.join(NOTES_DIR, `${slug}.md`);

    try {
      const content = await fs.readFile(filePath, "utf-8");
      return {
        content: [{ type: "text", text: content }],
      };
    } catch (err) {
      // If the file doesn't exist, return a friendly error
      if (err.code === "ENOENT") {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Note "${title}" not found. Looked for: ${filePath}`,
            },
          ],
        };
      }
      throw err; // Re-throw unexpected errors
    }
  }
);

// ---------------------
// Start the server
// ---------------------

async function main() {
  // StdioServerTransport connects the server to stdin/stdout,
  // which is how Claude Code communicates with MCP servers.
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Dev Notes MCP server is running...");
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
