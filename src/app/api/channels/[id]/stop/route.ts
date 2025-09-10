import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ChannelStatus } from '@prisma/client'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const channel = await db.channel.findUnique({
      where: { id: params.id }
    })

    if (!channel) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      )
    }

    // Check if channel is already stopped
    if (channel.status === ChannelStatus.STOPPED) {
      return NextResponse.json(
        { error: 'Channel is already stopped' },
        { status: 400 }
      )
    }

    // Update channel status to stopping
    await db.channel.update({
      where: { id: params.id },
      data: {
        status: ChannelStatus.STOPPING
      }
    })

    // TODO: Implement actual encoder stop logic here
    // This would involve:
    // 1. Stopping the encoder process
    // 2. Cleaning up resources
    // 3. Finalizing any pending outputs

    // Simulate encoder stop (in real implementation, this would be async)
    setTimeout(async () => {
      try {
        await db.channel.update({
          where: { id: params.id },
          data: {
            status: ChannelStatus.STOPPED,
            stoppedAt: new Date()
          }
        })

        // Log the successful stop
        await db.channelLog.create({
          data: {
            channelId: params.id,
            level: 'INFO',
            message: 'Channel stopped successfully',
            source: 'encoder'
          }
        })
      } catch (error) {
        console.error('Error updating channel status:', error)
      }
    }, 1000)

    return NextResponse.json({ 
      message: 'Channel stopping...',
      channel: {
        ...channel,
        status: ChannelStatus.STOPPING
      }
    })
  } catch (error) {
    console.error('Error stopping channel:', error)
    
    // Log the error
    await db.channelLog.create({
      data: {
        channelId: params.id,
        level: 'ERROR',
        message: `Failed to stop channel: ${error}`,
        source: 'encoder'
      }
    }).catch(console.error)

    return NextResponse.json(
      { error: 'Failed to stop channel' },
      { status: 500 }
    )
  }
}