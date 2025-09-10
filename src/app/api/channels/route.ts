import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ChannelStatus } from '@prisma/client'

export async function GET() {
  try {
    const channels = await db.channel.findMany({
      include: {
        input: true,
        output: true,
        encodingProfile: true,
        scte35Config: true,
        _count: {
          select: {
            logs: true,
            statistics: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(channels)
  } catch (error) {
    console.error('Error fetching channels:', error)
    return NextResponse.json(
      { error: 'Failed to fetch channels' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      inputId,
      outputId,
      encodingProfileId,
      scte35Enabled,
      autoStart,
      maxViewers,
      priority
    } = body

    // Validate required fields
    if (!name || !inputId || !outputId || !encodingProfileId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if referenced entities exist
    const [input, output, encodingProfile] = await Promise.all([
      db.input.findUnique({ where: { id: inputId } }),
      db.output.findUnique({ where: { id: outputId } }),
      db.encodingProfile.findUnique({ where: { id: encodingProfileId } })
    ])

    if (!input || !output || !encodingProfile) {
      return NextResponse.json(
        { error: 'Invalid input, output, or encoding profile' },
        { status: 400 }
      )
    }

    const channel = await db.channel.create({
      data: {
        name,
        description,
        inputId,
        outputId,
        encodingProfileId,
        scte35Enabled: scte35Enabled || false,
        autoStart: autoStart || false,
        maxViewers: maxViewers || 10000,
        priority: priority || 0,
        status: ChannelStatus.STOPPED
      },
      include: {
        input: true,
        output: true,
        encodingProfile: true,
        scte35Config: true
      }
    })

    // Create SCTE-35 config if enabled
    if (scte35Enabled) {
      await db.sCTE35Config.create({
        data: {
          channelId: channel.id
        }
      })
    }

    return NextResponse.json(channel, { status: 201 })
  } catch (error) {
    console.error('Error creating channel:', error)
    return NextResponse.json(
      { error: 'Failed to create channel' },
      { status: 500 }
    )
  }
}