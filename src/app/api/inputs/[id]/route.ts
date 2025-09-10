import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { InputType } from '@prisma/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const input = await db.input.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            channels: true
          }
        }
      }
    })

    if (!input) {
      return NextResponse.json(
        { error: 'Input not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(input)
  } catch (error) {
    console.error('Error fetching input:', error)
    return NextResponse.json(
      { error: 'Failed to fetch input' },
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
      streamKey,
      username,
      password,
      backupUrl,
      bufferSize,
      timeout,
      retryCount,
      retryDelay
    } = body

    // Check if input exists
    const existingInput = await db.input.findUnique({
      where: { id: params.id }
    })

    if (!existingInput) {
      return NextResponse.json(
        { error: 'Input not found' },
        { status: 404 }
      )
    }

    // Validate type if provided
    if (type && !Object.values(InputType).includes(type)) {
      return NextResponse.json(
        { error: 'Invalid input type' },
        { status: 400 }
      )
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (type !== undefined) updateData.type = type
    if (url !== undefined) updateData.url = url
    if (host !== undefined) updateData.host = host
    if (port !== undefined) updateData.port = port
    if (streamKey !== undefined) updateData.streamKey = streamKey
    if (username !== undefined) updateData.username = username
    if (password !== undefined) updateData.password = password
    if (backupUrl !== undefined) updateData.backupUrl = backupUrl
    if (bufferSize !== undefined) updateData.bufferSize = bufferSize
    if (timeout !== undefined) updateData.timeout = timeout
    if (retryCount !== undefined) updateData.retryCount = retryCount
    if (retryDelay !== undefined) updateData.retryDelay = retryDelay

    const input = await db.input.update({
      where: { id: params.id },
      data: updateData
    })

    return NextResponse.json(input)
  } catch (error) {
    console.error('Error updating input:', error)
    return NextResponse.json(
      { error: 'Failed to update input' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if input exists
    const input = await db.input.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            channels: true
          }
        }
      }
    })

    if (!input) {
      return NextResponse.json(
        { error: 'Input not found' },
        { status: 404 }
      )
    }

    // Don't allow deletion if input is being used by channels
    if (input._count.channels > 0) {
      return NextResponse.json(
        { error: 'Cannot delete input that is being used by channels' },
        { status: 400 }
      )
    }

    await db.input.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Input deleted successfully' })
  } catch (error) {
    console.error('Error deleting input:', error)
    return NextResponse.json(
      { error: 'Failed to delete input' },
      { status: 500 }
    )
  }
}