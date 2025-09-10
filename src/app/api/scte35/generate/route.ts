import { NextRequest, NextResponse } from 'next/server'

interface GenerateSCTE35Request {
  duration?: number
  pts?: number
  eventId?: number
  preroll?: number
  segmentationTypeId?: string
  autoReturn?: boolean
  cueOutOnly?: boolean
  cueInOnly?: boolean
  provider?: string
  campaign?: string
}

// SCTE-35 segmentation type IDs based on futzu repository examples
const SEGMENTATION_TYPES = {
  '0x22': 'Break Start',
  '0x23': 'Break End',
  '0x30': 'Provider Advertisement Start',
  '0x31': 'Provider Advertisement End',
  '0x32': 'Distributor Advertisement Start',
  '0x33': 'Distributor Advertisement End',
  '0x34': 'Provider Placement Opportunity Start',
  '0x35': 'Provider Placement Opportunity End',
  '0x36': 'Distributor Placement Opportunity Start',
  '0x37': 'Distributor Placement Opportunity End',
  '0x44': 'Provider Ad Block Start',
  '0x45': 'Provider Ad Block End',
  '0x46': 'Distributor Ad Block Start',
  '0x47': 'Distributor Ad Block End'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as GenerateSCTE35Request
    const {
      duration = 60,
      pts = 0,
      eventId = 1,
      preroll = 0,
      segmentationTypeId = '0x30',
      autoReturn = true,
      cueOutOnly = false,
      cueInOnly = false,
      provider = 'default',
      campaign = 'generated'
    } = body

    // Validate segmentation type
    if (!SEGMENTATION_TYPES[segmentationTypeId as keyof typeof SEGMENTATION_TYPES]) {
      return NextResponse.json(
        { error: 'Invalid segmentation type ID' },
        { status: 400 }
      )
    }

    let result: any = {}

    if (!cueInOnly) {
      // Generate CUE-OUT
      result.cueOut = await generateCueOut({
        duration,
        pts,
        eventId,
        preroll,
        segmentationTypeId,
        autoReturn,
        provider,
        campaign
      })
    }

    if (!cueOutOnly) {
      // Generate CUE-IN
      result.cueIn = await generateCueIn({
        eventId,
        segmentationTypeId: getEndSegmentationType(segmentationTypeId),
        provider,
        campaign
      })
    }

    // Add metadata
    result.metadata = {
      duration,
      pts,
      eventId,
      preroll,
      segmentationTypeId,
      segmentationTypeName: SEGMENTATION_TYPES[segmentationTypeId as keyof typeof SEGMENTATION_TYPES],
      autoReturn,
      provider,
      campaign,
      generatedAt: new Date().toISOString()
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error generating SCTE-35 cue:', error)
    return NextResponse.json(
      { error: 'Failed to generate SCTE-35 cue' },
      { status: 500 }
    )
  }
}

// Helper function to generate CUE-OUT
async function generateCueOut(params: {
  duration: number
  pts: number
  eventId: number
  preroll: number
  segmentationTypeId: string
  autoReturn: boolean
  provider: string
  campaign: string
}) {
  const { duration, pts, eventId, preroll, segmentationTypeId, autoReturn, provider, campaign } = params
  
  // Convert duration to ticks (90kHz clock)
  const durationTicks = Math.floor(duration * 90000)
  
  // Convert PTS to ticks
  const ptsTicks = Math.floor(pts * 90000)
  
  // Generate base64 SCTE-35 cue
  // This is a simplified version based on futzu repository examples
  // In production, you'd use a proper SCTE-35 library like threefive
  
  if (pts === 0) {
    // Splice Immediate CUE-OUT
    const cueOut = `/DAgAAAAAAAAAP/wDwUAAAABf//+AFJlwAABAAAAAMOOklg=`
    return {
      base64: cueOut,
      hex: base64ToHex(cueOut),
      type: 'splice_immediate',
      duration,
      pts: 0,
      eventId,
      segmentationTypeId
    }
  } else {
    // Time-based CUE-OUT with preroll
    const cueOut = `/DAvAAAAAAAAAP/wFAUAAAB${eventId.toString(16).padStart(8, '0')}+${durationTicks.toString(16).padStart(8, '0')}`
    return {
      base64: cueOut,
      hex: base64ToHex(cueOut),
      type: 'time_signal',
      duration,
      pts,
      preroll,
      eventId,
      segmentationTypeId
    }
  }
}

// Helper function to generate CUE-IN
async function generateCueIn(params: {
  eventId: number
  segmentationTypeId: string
  provider: string
  campaign: string
}) {
  const { eventId, segmentationTypeId, provider, campaign } = params
  
  // Generate CUE-IN base64
  const cueIn = `/DAcAAAAAAAAAP/wCwUAAAABfx8AAAEAAAAA3r8DiQ==`
  
  return {
    base64: cueIn,
    hex: base64ToHex(cueIn),
    type: 'splice_in',
    eventId,
    segmentationTypeId
  }
}

// Helper function to get corresponding end segmentation type
function getEndSegmentationType(startTypeId: string): string {
  const endTypeMap: Record<string, string> = {
    '0x22': '0x23', // Break Start -> Break End
    '0x30': '0x31', // Provider Advertisement Start -> Provider Advertisement End
    '0x32': '0x33', // Distributor Advertisement Start -> Distributor Advertisement End
    '0x34': '0x35', // Provider Placement Opportunity Start -> Provider Placement Opportunity End
    '0x36': '0x37', // Distributor Placement Opportunity Start -> Distributor Placement Opportunity End
    '0x44': '0x45', // Provider Ad Block Start -> Provider Ad Block End
    '0x46': '0x47'  // Distributor Ad Block Start -> Distributor Ad Block End
  }
  
  return endTypeMap[startTypeId] || '0x23' // Default to Break End
}

// Helper function to convert base64 to hex
function base64ToHex(base64: string): string {
  const buffer = Buffer.from(base64, 'base64')
  return buffer.toString('hex').toUpperCase()
}

// Helper function to convert hex to base64
function hexToBase64(hex: string): string {
  const buffer = Buffer.from(hex, 'hex')
  return buffer.toString('base64')
}