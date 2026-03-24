import Link from 'next/link'
import { Workflow, Bot, Zap, ArrowRight, Cpu, GitBranch, Play } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen">
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">AgentMesh</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/workflows" className="text-gray-400 hover:text-white transition-colors">
              Workflows
            </Link>
            <Link
              href="/workflows"
              className="bg-primary-600 hover:bg-primary-700 px-4 py-2 rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 bg-clip-text text-transparent">
            Build AI Agents Visually
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Create powerful AI workflows without writing code. Connect triggers to actions,
            design complex agent pipelines, and deploy in minutes.
          </p>
          <Link
            href="/workflows"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 px-6 py-3 rounded-lg text-lg font-semibold transition-colors"
          >
            Start Building <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <FeatureCard
            icon={<Zap className="w-6 h-6" />}
            title="Triggers"
            description="Start workflows with webhooks, schedules, or manual triggers"
            color="bg-trigger/20 text-trigger"
          />
          <FeatureCard
            icon={<Cpu className="w-6 h-6" />}
            title="AI Actions"
            description="Process data with GPT-4, Claude, or custom models"
            color="bg-action/20 text-action"
          />
          <FeatureCard
            icon={<GitBranch className="w-6 h-6" />}
            title="Outputs"
            description="Send results to webhooks, emails, or storage"
            color="bg-output/20 text-output"
          />
        </div>

        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-4 text-gray-400 text-sm">Example Workflow</span>
          </div>
          <div className="p-8 flex items-center justify-center gap-4">
            <NodePreview type="trigger" label="Webhook Trigger" />
            <ArrowRight className="w-6 h-6 text-gray-600" />
            <NodePreview type="action" label="GPT-4 Analysis" />
            <ArrowRight className="w-6 h-6 text-gray-600" />
            <NodePreview type="output" label="Send Email" />
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold mb-8">Pre-built Templates</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <TemplateCard
              name="Customer Support Bot"
              description="Auto-respond to customer inquiries"
              nodes={4}
            />
            <TemplateCard
              name="Content Generator"
              description="Generate blog posts from topics"
              nodes={3}
            />
            <TemplateCard
              name="Data Enrichment"
              description="Enrich leads with AI insights"
              nodes={5}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

function FeatureCard({ icon, title, description, color }: { icon: React.ReactNode; title: string; description: string; color: string }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
      <div className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
  )
}

function NodePreview({ type, label }: { type: 'trigger' | 'action' | 'output'; label: string }) {
  const colors = {
    trigger: 'bg-trigger/20 border-trigger text-trigger',
    action: 'bg-action/20 border-action text-action',
    output: 'bg-output/20 border-output text-output',
  }
  return (
    <div className={`px-6 py-4 rounded-xl border-2 ${colors[type]}`}>
      {label}
    </div>
  )
}

function TemplateCard({ name, description, nodes }: { name: string; description: string; nodes: number }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-primary-600 transition-colors cursor-pointer group">
      <div className="flex items-start justify-between mb-2">
        <Workflow className="w-5 h-5 text-gray-500 group-hover:text-primary-500 transition-colors" />
        <span className="text-xs text-gray-500">{nodes} nodes</span>
      </div>
      <h4 className="font-semibold mb-1">{name}</h4>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  )
}
