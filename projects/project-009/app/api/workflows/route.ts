import { NextRequest, NextResponse } from 'next/server'
import {
  getWorkflows,
  getWorkflow,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
} from '@/lib/db'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (id) {
    const workflow = await getWorkflow(id)
    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 })
    }
    return NextResponse.json(workflow)
  }

  const workflows = await getWorkflows()
  return NextResponse.json(workflows)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, description, nodes, edges } = body

    if (!id || !name || !nodes || !edges) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    await createWorkflow({ id, name, description, nodes, edges })
    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error('Failed to create workflow:', error)
    return NextResponse.json(
      { error: 'Failed to create workflow' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, description, nodes, edges } = body

    if (!id) {
      return NextResponse.json({ error: 'Missing workflow ID' }, { status: 400 })
    }

    const updates: { name?: string; description?: string; nodes?: string; edges?: string } = {}
    if (name !== undefined) updates.name = name
    if (description !== undefined) updates.description = description
    if (nodes !== undefined) updates.nodes = nodes
    if (edges !== undefined) updates.edges = edges

    await updateWorkflow(id, updates)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update workflow:', error)
    return NextResponse.json(
      { error: 'Failed to update workflow' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Missing workflow ID' }, { status: 400 })
  }

  try {
    await deleteWorkflow(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete workflow:', error)
    return NextResponse.json(
      { error: 'Failed to delete workflow' },
      { status: 500 }
    )
  }
}
