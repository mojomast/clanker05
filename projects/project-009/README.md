# AgentMesh - No-Code Agent Workflow Builder

A visual workflow builder for creating AI agent pipelines without writing code.

## Features

- **Visual Workflow Builder**: Drag-and-drop interface using React Flow
- **3 Node Types**: Triggers, AI Actions, and Outputs
- **Save/Load Workflows**: Persistent storage with SQLite
- **Workflow Execution**: Real-time execution with logging

## Node Types

### Triggers
- **Webhook Trigger**: Start workflows via HTTP webhooks
- **Schedule Trigger**: Run workflows on a schedule
- **Manual Trigger**: Execute workflows manually

### AI Actions
- **GPT-4**: OpenAI's most capable model
- **GPT-3.5**: Fast and cost-effective
- **Claude**: Anthropic's language model
- **Custom Model**: Use your own model endpoint

### Outputs
- **Webhook Output**: Send results to external APIs
- **Email Output**: Send results via email
- **Storage Output**: Save results to storage

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables (optional for AI actions)
echo "OPENAI_API_KEY=your-key-here" > .env

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start building workflows.

## Usage

1. **Create a Workflow**: Click "New" to start a new workflow
2. **Add Nodes**: Drag nodes from the palette onto the canvas
3. **Connect Nodes**: Drag from output handles to input handles
4. **Configure Nodes**: Click the settings icon to configure each node
5. **Save**: Click "Save" to persist your workflow
6. **Run**: Click "Run" to execute the workflow

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **Visual Builder**: React Flow (@xyflow/react)
- **Database**: SQLite via libsql
- **AI**: OpenAI API

## API Endpoints

### Workflows

- `GET /api/workflows` - List all workflows
- `GET /api/workflows?id=<id>` - Get a specific workflow
- `POST /api/workflows` - Create a new workflow
- `PUT /api/workflows` - Update a workflow
- `DELETE /api/workflows?id=<id>` - Delete a workflow

### Execution

- `POST /api/execute` - Execute a workflow

## Environment Variables

```env
OPENAI_API_KEY=your-openai-api-key
```

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── workflows/route.ts    # Workflow CRUD API
│   │   └── execute/route.ts      # Workflow execution API
│   ├── workflows/page.tsx        # Main workflow builder page
│   ├── layout.tsx
│   ├── page.tsx                  # Landing page
│   └── globals.css
├── components/
│   ├── WorkflowBuilder.tsx       # React Flow canvas
│   ├── CustomNode.tsx            # Custom node component
│   ├── NodePalette.tsx           # Drag-and-drop node palette
│   ├── WorkflowList.tsx          # Saved workflows list
│   └── ExecutionLog.tsx          # Execution log viewer
├── lib/
│   ├── db.ts                     # SQLite database operations
│   ├── nodes.ts                  # Node type definitions
│   └── workflow-executor.ts      # Workflow execution engine
└── package.json
```

## License

MIT
