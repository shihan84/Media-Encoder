import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ChannelStatus } from '@prisma/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const channel = await db.channel.findUnique({
      where: { id: params.id },
      include: {
        input: true,
        output: true,
        encodingProfile: true,
        scte35Config: true,
        logs: {
          orderBy: { createdAt: 'desc' },
          take: 50
        },
        statistics: {
          orderBy: { timestamp: 'desc' },
          take: 24
        }
      }
    })

    if (!channel) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(channel)
  } catch (error) {
    console.error('Error fetching channel:', error)
    return NextResponse.json(
      { error: 'Failed to fetch channel' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      priority,
      status
    } = body

    // Check if channel exists
    const existingChannel = await db.channel.findUnique({
      where: { id: params.id }
    })

    if (!existingChannel) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      )
    }

    // Validate referenced entities if they're being updated
    if (inputId || outputId || encodingProfileId) {
      const [input, output, encodingProfile] = await Promise.all([
        inputId ? db.input.findUnique({ where: { id: inputId } }) : Promise.resolve(existingChannel.input),
        outputId ? db.output.findUnique({ where: { id: outputId } }) : Promise.resolve(existingChannel.output),
        encodingProfileId ? db.encodingProfile.findUnique({ where: { id: encodingProfileId } }) : Promise.resolve(existingChannel.encodingProfile)
      ])

      if (!input || !output || !encodingProfile) {
        return NextResponse.json(
          { error: 'Invalid input, output, or encoding profile' },
          { status: 400 }
        )
      }
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description
    if (inputId !== undefined) updateData.inputId = inputId
    if (outputId !== undefined) updateData.outputId = outputId
    if (encodingProfileId !== undefined) updateData.encodingProfileId = encodingProfileId
    if (scte35Enabled !== undefined) updateData.scte35Enabled = scte35Enabled
    if (autoStart !== undefined) updateData.autoStart = autoStart
    if (maxViewers !== undefined) updateData.maxViewers = maxViewers
    if (priority !== undefined) updateData.priority = priority
    if (status !== undefined) updateData.status = status

    const channel = await db.channel.update({
      where: { id: params.id },
      data: updateData,
      include: {
        input: true,
        output: true,
        encodingProfile: true,
        scte35Config: true
      }
    })

    // Handle SCTE-35 config
    if (scte35Enabled !== undefined) {
      if (scte35Enabled && !channel.scte35Config) {
        await db.sCTE35Config.create({
          data: { channelId: channel.id }
        })
      } else if (!scte35Enabled && channel.scte35Config) {
        await db.sCTE35Config.delete({
          where: { channelId: channel.id }
        })
      }
    }

    return NextResponse.json(channel)
  } catch (error) {
    console.error('Error updating channel:', error)
    return NextResponse.json(
      { error: 'Failed to update channel' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if channel exists
    const channel = await db.channel.findUnique({
      where: { id: params.id }
    })

    if (!channel) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      )
    }

    // Don't allow deletion of running channels
    if (channel.status === ChannelStatus.RUNNING) {
      return NextResponse.json(
        { error: 'Cannot delete running channel' },
        { status: 400 }
      )
    }

    await db.channel.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Channel deleted successfully' })
  } catch (error) {
    console.error('Error deleting channel:', error)
    return NextResponse.json(
      { error: 'Failed to delete channel' },
      { status: 500 }
    )
  }
}