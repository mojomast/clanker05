import { NextRequest, NextResponse } from 'next/server'
import { executeWorkflow } from '@/lib/workflow-executor'
import { Node } from '@xyflow/react'
import { NodeData } from '@/lib/nodes'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { workflowId, nodes, edges, input } = body as {
      workflowId: string
      nodes: Node<NodeData>[]
      edges: { id: string; source: string; target: string }[]
      input?: Record<string, unknown>
    }

    if (!workflowId || !nodes || !edges) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const result = await executeWorkflow(workflowId, nodes, edges, input)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to execute workflow:', error)
    return NextResponse.json(
      { error: 'Failed to execute workflow', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
