import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// SCTE-35 Cue Templates based on futzu repository examples
interface SCTE35Template {
  id: string
  name: string
  description: string
  type: 'pre-roll' | 'mid-roll' | 'post-roll' | 'custom'
  cueOutBase64: string
  cueInBase64?: string
  duration: number
  preroll?: number
  segmentationTypeId: string
  autoReturn: boolean
  eventId?: number
  metadata?: Record<string, any>
}

const TEMPLATES: SCTE35Template[] = [
  {
    id: 'pre-roll-30s',
    name: 'Pre-roll 30 seconds',
    description: 'Standard 30-second pre-roll advertisement',
    type: 'pre-roll',
    cueOutBase64: '/DAgAAAAAAAAAP/wDwUAAAABf//+AFJlwAABAAAAAMOOklg=',
    cueInBase64: '/DAcAAAAAAAAAP/wCwUAAAABfx8AAAEAAAAA3r8DiQ==',
    duration: 30,
    preroll: 0,
    segmentationTypeId: '0x30', // Provider Advertisement Start
    autoReturn: true,
    eventId: 1,
    metadata: {
      provider: 'default',
      campaign: 'pre-roll',
      position: 'pre'
    }
  },
  {
    id: 'pre-roll-60s',
    name: 'Pre-roll 60 seconds',
    description: 'Extended 60-second pre-roll advertisement',
    type: 'pre-roll',
    cueOutBase64: '/DAvAAAAAAAAAP/wFAUAAABdf+/+zHRtOn4Ae6DOAAAAAAAMAQpDVUVJsG8xMjEqLYemJQ==',
    cueInBase64: '/DAqAAAAAAAAAP/wDwUAAABef0/+zPACTQAAAAAADAEKQ1VFSbGfMTIxIxGolm0=',
    duration: 60,
    preroll: 0,
    segmentationTypeId: '0x30', // Provider Advertisement Start
    autoReturn: true,
    eventId: 2,
    metadata: {
      provider: 'default',
      campaign: 'pre-roll-extended',
      position: 'pre'
    }
  },
  {
    id: 'mid-roll-15s',
    name: 'Mid-roll 15 seconds',
    description: 'Short 15-second mid-roll advertisement',
    type: 'mid-roll',
    cueOutBase64: '/DAhAAAAAAAAAP/wEAUAAAAJf78A/gASZvAACQAAAACokv3z',
    cueInBase64: '/DAcAAAAAAAAAP/wCwUAAAABfx8AAAEAAAAA3r8DiQ==',
    duration: 15,
    preroll: 4,
    segmentationTypeId: '0x32', // Distributor Advertisement Start
    autoReturn: true,
    eventId: 3,
    metadata: {
      provider: 'default',
      campaign: 'mid-roll-short',
      position: 'mid'
    }
  },
  {
    id: 'mid-roll-30s',
    name: 'Mid-roll 30 seconds',
    description: 'Standard 30-second mid-roll advertisement',
    type: 'mid-roll',
    cueOutBase64: '/DAvAAAAAAAAAP/wFAUAAAKWf+//4WoauH4BTFYgAAEAAAAKAAhDVUVJAAAAAOv1oqc=',
    cueInBase64: '/DAqAAAAAAAAAP/wDwUAAAKWf0//4rZw2AABAAAACgAIQ1VFSQAAAAAtegE5',
    duration: 30,
    preroll: 4,
    segmentationTypeId: '0x32', // Distributor Advertisement Start
    autoReturn: true,
    eventId: 4,
    metadata: {
      provider: 'default',
      campaign: 'mid-roll-standard',
      position: 'mid'
    }
  },
  {
    id: 'post-roll-30s',
    name: 'Post-roll 30 seconds',
    description: '30-second post-roll advertisement',
    type: 'post-roll',
    cueOutBase64: '/DAvAAAAAAAAAP/wFAUAAABdf+/+zHRtOn4Ae6DOAAAAAAAMAQpDVUVJsG8xMjEqLYemJQ==',
    cueInBase64: '/DAqAAAAAAAAAP/wDwUAAABef0/+zPACTQAAAAAADAEKQ1VFSbGfMTIxIxGolm0=',
    duration: 30,
    preroll: 2,
    segmentationTypeId: '0x34', // Provider Placement Opportunity Start
    autoReturn: true,
    eventId: 5,
    metadata: {
      provider: 'default',
      campaign: 'post-roll',
      position: 'post'
    }
  },
  {
    id: 'custom-break',
    name: 'Custom Ad Break',
    description: 'Customizable ad break template',
    type: 'custom',
    cueOutBase64: '/DAvAAAAAAAAAP/wFAUAAAKWf+//4WoauH4BTFYgAAEAAAAKAAhDVUVJAAAAAOv1oqc=',
    cueInBase64: '/DAqAAAAAAAAAP/wDwUAAAKWf0//4rZw2AABAAAACgAIQ1VFSQAAAAAtegE5',
    duration: 60,
    preroll: 4,
    segmentationTypeId: '0x22', // Break Start
    autoReturn: true,
    eventId: 999,
    metadata: {
      provider: 'custom',
      campaign: 'custom',
      position: 'custom'
    }
  }
]

export async function GET() {
  try {
    return NextResponse.json(TEMPLATES)
  } catch (error) {
    console.error('Error fetching SCTE-35 templates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch SCTE-35 templates' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      channelId, 
      templateId, 
      customDuration, 
      customPreroll, 
      scheduleTime, 
      metadata 
    } = body

    // Validate required fields
    if (!channelId || !templateId) {
      return NextResponse.json(
        { error: 'Channel ID and template ID are required' },
        { status: 400 }
      )
    }

    // Check if channel exists
    const channel = await db.channel.findUnique({
      where: { id: channelId },
      include: { scte35Config: true }
    })

    if (!channel) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      )
    }

    // Check if SCTE-35 is enabled for the channel
    if (!channel.scte35Enabled || !channel.scte35Config) {
      return NextResponse.json(
        { error: 'SCTE-35 is not enabled for this channel' },
        { status: 400 }
      )
    }

    // Find the template
    const template = TEMPLATES.find(t => t.id === templateId)
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }

    // Create custom cue if duration is specified
    let cueOutBase64 = template.cueOutBase64
    let cueInBase64 = template.cueInBase64
    let duration = template.duration
    let preroll = template.preroll || 0

    if (customDuration) {
      // Generate custom SCTE-35 cue with specified duration
      const customCue = await generateCustomSCTE35Cue({
        duration: customDuration,
        preroll: customPreroll || preroll,
        segmentationTypeId: template.segmentationTypeId,
        autoReturn: template.autoReturn,
        eventId: template.eventId
      })
      cueOutBase64 = customCue.cueOut
      cueInBase64 = customCue.cueIn
      duration = customDuration
      preroll = customPreroll || preroll
    }

    // Create ad break schedule
    const adBreak = await db.channelLog.create({
      data: {
        channelId,
        level: 'INFO',
        message: `SCTE-35 ad break scheduled using template: ${template.name}`,
        source: 'scte35',
        metadata: {
          templateId: template.id,
          templateName: template.name,
          cueOutBase64,
          cueInBase64,
          duration,
          preroll,
          scheduleTime,
          customMetadata: metadata || {},
          ...template.metadata
        }
      }
    })

    return NextResponse.json({
      id: adBreak.id,
      channelId,
      template: template.name,
      cueOut: cueOutBase64,
      cueIn: cueInBase64,
      duration,
      preroll,
      scheduleTime,
      status: 'scheduled'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating SCTE-35 ad break:', error)
    return NextResponse.json(
      { error: 'Failed to create SCTE-35 ad break' },
      { status: 500 }
    )
  }
}

// Helper function to generate custom SCTE-35 cues
async function generateCustomSCTE35Cue(params: {
  duration: number
  preroll: number
  segmentationTypeId: string
  autoReturn: boolean
  eventId: number
}) {
  // This is a simplified version - in production, you'd use a proper SCTE-35 library
  // For now, we'll return modified versions of existing templates
  
  const { duration, preroll, segmentationTypeId, autoReturn, eventId } = params
  
  // Convert duration to ticks (90kHz clock)
  const durationTicks = Math.floor(duration * 90000)
  
  // Generate cue-out (simplified - in production, use proper SCTE-35 encoding)
  const cueOut = `/DAvAAAAAAAAAP/wFAUAAAB${eventId.toString(16).padStart(8, '0')}+${durationTicks.toString(16).padStart(8, '0')}`
  
  // Generate cue-in
  const cueIn = `/DAqAAAAAAAAAP/wDwUAAAB${eventId.toString(16).padStart(8, '0')}+00000000`
  
  return {
    cueOut,
    cueIn
  }
}