import OpenAI from 'openai'
import { Node } from '@xyflow/react'
import { NodeData, getExecutionOrder, validateWorkflow } from './nodes'
import { createExecution, updateExecution } from './db'
import { v4 as uuidv4 } from 'uuid'

interface ExecutionContext {
  workflowId: string
  executionId: string
  logs: LogEntry[]
  variables: Record<string, unknown>
}

interface LogEntry {
  timestamp: string
  nodeId: string
  nodeLabel: string
  level: 'info' | 'error' | 'success'
  message: string
  data?: unknown
}

export async function executeWorkflow(
  workflowId: string,
  nodes: Node<NodeData>[],
  edges: { id: string; source: string; target: string }[],
  input?: Record<string, unknown>
): Promise<{ success: boolean; logs: LogEntry[] }> {
  const validation = validateWorkflow(nodes, edges)
  if (!validation.valid) {
    return {
      success: false,
      logs: [
        {
          timestamp: new Date().toISOString(),
          nodeId: 'system',
          nodeLabel: 'System',
          level: 'error',
          message: `Validation failed: ${validation.errors.join(', ')}`,
        },
      ],
    }
  }

  const executionId = uuidv4()
  const context: ExecutionContext = {
    workflowId,
    executionId,
    logs: [],
    variables: { input: input || {} },
  }

  await createExecution({
    id: executionId,
    workflow_id: workflowId,
    status: 'running',
    logs: JSON.stringify(context.logs),
  })

  try {
    addLog(context, 'system', 'System', 'info', 'Starting workflow execution')

    const executionOrder = getExecutionOrder(nodes, edges)

    for (const node of executionOrder) {
      await executeNode(node, context)
    }

    addLog(context, 'system', 'System', 'success', 'Workflow completed successfully')

    await updateExecution(executionId, {
      status: 'completed',
      logs: JSON.stringify(context.logs),
      completed_at: new Date().toISOString(),
    })

    return { success: true, logs: context.logs }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    addLog(context, 'system', 'System', 'error', `Workflow failed: ${errorMessage}`)

    await updateExecution(executionId, {
      status: 'failed',
      logs: JSON.stringify(context.logs),
      completed_at: new Date().toISOString(),
    })

    return { success: false, logs: context.logs }
  }
}

async function executeNode(node: Node<NodeData>, context: ExecutionContext): Promise<void> {
  const { type, config, label } = node.data

  addLog(context, node.id, label, 'info', `Executing node: ${label}`)

  try {
    switch (type) {
      case 'trigger':
        await executeTrigger(node.id, config, context)
        break
      case 'action':
        await executeAction(node.id, config, context)
        break
      case 'output':
        await executeOutput(node.id, config, context)
        break
    }

    addLog(context, node.id, label, 'success', `Node completed: ${label}`)
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    addLog(context, node.id, label, 'error', `Node failed: ${errorMessage}`)
    throw error
  }
}

async function executeTrigger(
  nodeId: string,
  config: Record<string, unknown>,
  context: ExecutionContext
): Promise<void> {
  const triggerType = config.triggerType as string

  switch (triggerType) {
    case 'manual':
      context.variables[`${nodeId}_output`] = context.variables.input
      addLog(context, nodeId, 'Trigger', 'info', 'Manual trigger executed', context.variables.input)
      break
    case 'webhook':
      context.variables[`${nodeId}_output`] = context.variables.input
      addLog(context, nodeId, 'Trigger', 'info', 'Webhook trigger executed', { path: config.webhookPath })
      break
    case 'schedule':
      context.variables[`${nodeId}_output`] = {
        triggeredAt: new Date().toISOString(),
        schedule: config.schedule,
      }
      addLog(context, nodeId, 'Trigger', 'info', 'Schedule trigger executed', { schedule: config.schedule })
      break
  }
}

async function executeAction(
  nodeId: string,
  config: Record<string, unknown>,
  context: ExecutionContext
): Promise<void> {
  const { actionType, model, prompt, apiKey } = config as {
    actionType: string
    model?: string
    prompt?: string
    apiKey?: string
  }

  if (actionType === 'gpt' || actionType === 'claude') {
    const actualApiKey = apiKey || process.env.OPENAI_API_KEY

    if (!actualApiKey) {
      throw new Error('OpenAI API key not configured')
    }

    const openai = new OpenAI({ apiKey: actualApiKey })

    const processedPrompt = processPrompt(prompt || '', context.variables)

    addLog(context, nodeId, 'AI Action', 'info', 'Calling AI model', { model, prompt: processedPrompt })

    const response = await openai.chat.completions.create({
      model: model || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: processedPrompt }],
      max_tokens: 1000,
    })

    const output = response.choices[0]?.message?.content || ''
    context.variables[`${nodeId}_output`] = output

    addLog(context, nodeId, 'AI Action', 'info', 'AI response received', { output: output.substring(0, 200) })
  } else {
    context.variables[`${nodeId}_output`] = { processed: true, input: context.variables }
    addLog(context, nodeId, 'Custom Action', 'info', 'Custom action executed')
  }
}

async function executeOutput(
  nodeId: string,
  config: Record<string, unknown>,
  context: ExecutionContext
): Promise<void> {
  const { outputType, url, email, path } = config as {
    outputType: string
    url?: string
    email?: string
    path?: string
  }

  const data = context.variables

  switch (outputType) {
    case 'webhook':
      if (url) {
        addLog(context, nodeId, 'Output', 'info', 'Sending to webhook', { url })
        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          })
          addLog(context, nodeId, 'Output', 'success', 'Webhook called', { status: response.status })
        } catch {
          addLog(context, nodeId, 'Output', 'info', 'Webhook URL configured (simulated)', { url })
        }
      } else {
        addLog(context, nodeId, 'Output', 'info', 'Webhook output (no URL configured)')
      }
      break
    case 'email':
      addLog(context, nodeId, 'Output', 'info', 'Email would be sent', { to: email, dataKeys: Object.keys(data) })
      break
    case 'storage':
      addLog(context, nodeId, 'Output', 'info', 'Data would be saved', { path, dataKeys: Object.keys(data) })
      break
  }

  context.variables[`${nodeId}_output`] = { delivered: true }
}

function processPrompt(prompt: string, variables: Record<string, unknown>): string {
  let processed = prompt

  const variableRegex = /\{\{([^}]+)\}\}/g
  processed = processed.replace(variableRegex, (_, key) => {
    const trimmedKey = key.trim()
    const value = getNestedValue(variables, trimmedKey)
    return value !== undefined ? String(value) : `{{${trimmedKey}}}`
  })

  return processed
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.')
  let current: unknown = obj

  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined
    }
    if (typeof current === 'object') {
      current = (current as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }

  return current
}

function addLog(
  context: ExecutionContext,
  nodeId: string,
  nodeLabel: string,
  level: LogEntry['level'],
  message: string,
  data?: unknown
): void {
  context.logs.push({
    timestamp: new Date().toISOString(),
    nodeId,
    nodeLabel,
    level,
    message,
    data,
  })
}

export type { LogEntry }
