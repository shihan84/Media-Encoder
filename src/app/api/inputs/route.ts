import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { InputType } from '@prisma/client'

export async function GET() {
  try {
    const inputs = await db.input.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(inputs)
  } catch (error) {
    console.error('Error fetching inputs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch inputs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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

    // Validate required fields
    if (!name || !type) {
      return NextResponse.json(
        { error: 'Name and type are required' },
        { status: 400 }
      )
    }

    // Validate type
    if (!Object.values(InputType).includes(type)) {
      return NextResponse.json(
        { error: 'Invalid input type' },
        { status: 400 }
      )
    }

    const input = await db.input.create({
      data: {
        name,
        type,
        url,
        host,
        port,
        streamKey,
        username,
        password,
        backupUrl,
        bufferSize: bufferSize || 1024,
        timeout: timeout || 30,
        retryCount: retryCount || 3,
        retryDelay: retryDelay || 5
      }
    })

    return NextResponse.json(input, { status: 201 })
  } catch (error) {
    console.error('Error creating input:', error)
    return NextResponse.json(
      { error: 'Failed to create input' },
      { status: 500 }
    )
  }
}