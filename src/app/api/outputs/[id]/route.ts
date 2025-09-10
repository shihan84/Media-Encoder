import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { OutputType } from '@prisma/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const output = await db.output.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            channels: true
          }
        }
      }
    })

    if (!output) {
      return NextResponse.json(
        { error: 'Output not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(output)
  } catch (error) {
    console.error('Error fetching output:', error)
    return NextResponse.json(
      { error: 'Failed to fetch output' },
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
      type,
      url,
      host,
      port,
      streamName,
      username,
      password,
      directory,
      baseUrl,
      segmentTime,
      playlistSize
    } = body

    // Check if output exists
    const existingOutput = await db.output.findUnique({
      where: { id: params.id }
    })

    if (!existingOutput) {
      return NextResponse.json(
        { error: 'Output not found' },
        { status: 404 }
      )
    }

    // Validate type if provided
    if (type && !Object.values(OutputType).includes(type)) {
      return NextResponse.json(
        { error: 'Invalid output type' },
        { status: 400 }
      )
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (type !== undefined) updateData.type = type
    if (url !== undefined) updateData.url = url
    if (host !== undefined) updateData.host = host
    if (port !== undefined) updateData.port = port
    if (streamName !== undefined) updateData.streamName = streamName
    if (username !== undefined) updateData.username = username
    if (password !== undefined) updateData.password = password
    if (directory !== undefined) updateData.directory = directory
    if (baseUrl !== undefined) updateData.baseUrl = baseUrl
    if (segmentTime !== undefined) updateData.segmentTime = segmentTime
    if (playlistSize !== undefined) updateData.playlistSize = playlistSize

    const output = await db.output.update({
      where: { id: params.id },
      data: updateData
    })

    return NextResponse.json(output)
  } catch (error) {
    console.error('Error updating output:', error)
    return NextResponse.json(
      { error: 'Failed to update output' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if output exists
    const output = await db.output.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            channels: true
          }
        }
      }
    })

    if (!output) {
      return NextResponse.json(
        { error: 'Output not found' },
        { status: 404 }
      )
    }

    // Don't allow deletion if output is being used by channels
    if (output._count.channels > 0) {
      return NextResponse.json(
        { error: 'Cannot delete output that is being used by channels' },
        { status: 400 }
      )
    }

    await db.output.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Output deleted successfully' })
  } catch (error) {
    console.error('Error deleting output:', error)
    return NextResponse.json(
      { error: 'Failed to delete output' },
      { status: 500 }
    )
  }
}