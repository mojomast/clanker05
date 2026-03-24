import { NextRequest, NextResponse } from 'next/server'
import { getTools, createTool, updateTool, deleteTool, getStats, recordUsage } from '@/lib/db'
import { assessRisk, identifyTool, classifyByCategory, type RiskLevel } from '@/lib/classify'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  
  try {
    if (action === 'stats') {
      const stats = await getStats()
      return NextResponse.json(stats)
    }
    
    const tools = await getTools()
    return NextResponse.json(tools)
  } catch (error) {
    console.error('Error fetching tools:', error)
    return NextResponse.json({ error: 'Failed to fetch tools' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    if (body.action === 'record_usage') {
      await recordUsage(body.toolId, body.usersCount, body.usageEvents)
      return NextResponse.json({ success: true })
    }
    
    const { name, category, description, url, dataAccess, usersCount, department, notes } = body
    
    if (!name || !category) {
      return NextResponse.json({ error: 'Name and category are required' }, { status: 400 })
    }
    
    const identified = identifyTool(name)
    const categoryDefaultRisk = classifyByCategory(category)
    
    let riskLevel: RiskLevel = body.riskLevel || identified?.defaultRisk || categoryDefaultRisk
    
    if (body.riskFactors) {
      const assessment = assessRisk(name, body.riskFactors)
      riskLevel = assessment.level
    }
    
    const tool = await createTool({
      name,
      category,
      description: description || null,
      url: url || null,
      risk_level: riskLevel,
      data_access: dataAccess || null,
      users_count: usersCount || 0,
      department: department || null,
      last_used: body.lastUsed || null,
      status: body.status || 'active',
      notes: notes || null
    })
    
    return NextResponse.json(tool, { status: 201 })
  } catch (error) {
    console.error('Error creating tool:', error)
    return NextResponse.json({ error: 'Failed to create tool' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updates } = body
    
    if (!id) {
      return NextResponse.json({ error: 'Tool ID is required' }, { status: 400 })
    }
    
    if (updates.riskFactors) {
      const assessment = assessRisk(updates.name || '', updates.riskFactors)
      updates.risk_level = assessment.level
      delete updates.riskFactors
    }
    
    const tool = await updateTool(id, updates)
    
    if (!tool) {
      return NextResponse.json({ error: 'Tool not found' }, { status: 404 })
    }
    
    return NextResponse.json(tool)
  } catch (error) {
    console.error('Error updating tool:', error)
    return NextResponse.json({ error: 'Failed to update tool' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = parseInt(searchParams.get('id') || '0')
    
    if (!id) {
      return NextResponse.json({ error: 'Tool ID is required' }, { status: 400 })
    }
    
    const deleted = await deleteTool(id)
    
    if (!deleted) {
      return NextResponse.json({ error: 'Tool not found' }, { status: 404 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting tool:', error)
    return NextResponse.json({ error: 'Failed to delete tool' }, { status: 500 })
  }
}
