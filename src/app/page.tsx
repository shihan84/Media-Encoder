'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Play, 
  Square, 
  Settings, 
  Plus, 
  Activity, 
  Users, 
  Server,
  Video,
  Radio,
  Wifi,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import ChannelManager from '@/components/ChannelManager'
import SCTE35Manager from '@/components/SCTE35Manager'

interface Channel {
  id: string
  name: string
  status: 'running' | 'stopped' | 'error' | 'starting'
  inputType: 'rtmp' | 'udp' | 'http' | 'srt'
  outputType: 'hls' | 'dash' | 'rtmp'
  bitrate: number
  viewers: number
  uptime: string
  lastUpdated: string
}

interface SystemStats {
  cpuUsage: number
  memoryUsage: number
  networkIn: number
  networkOut: number
  activeChannels: number
  totalChannels: number
}

export default function Dashboard() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [scte35Channels, setScte35Channels] = useState<any[]>([])
  const [stats, setStats] = useState<SystemStats>({
    cpuUsage: 0,
    memoryUsage: 0,
    networkIn: 0,
    networkOut: 0,
    activeChannels: 0,
    totalChannels: 0
  })

  useEffect(() => {
    // Mock data for demonstration
    const mockChannels: Channel[] = [
      {
        id: '1',
        name: 'Live Stream 1',
        status: 'running',
        inputType: 'rtmp',
        outputType: 'hls',
        bitrate: 2500,
        viewers: 1245,
        uptime: '2h 15m',
        lastUpdated: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        name: 'News Channel',
        status: 'running',
        inputType: 'udp',
        outputType: 'dash',
        bitrate: 4000,
        viewers: 3421,
        uptime: '5h 42m',
        lastUpdated: '2024-01-15T10:28:00Z'
      },
      {
        id: '3',
        name: 'Sports Event',
        status: 'stopped',
        inputType: 'srt',
        outputType: 'rtmp',
        bitrate: 6000,
        viewers: 0,
        uptime: '0h 0m',
        lastUpdated: '2024-01-15T09:15:00Z'
      },
      {
        id: '4',
        name: 'Backup Stream',
        status: 'error',
        inputType: 'http',
        outputType: 'hls',
        bitrate: 1500,
        viewers: 0,
        uptime: '0h 0m',
        lastUpdated: '2024-01-15T10:25:00Z'
      }
    ]

    const mockScte35Channels = [
      {
        id: '1',
        name: 'Live Stream 1',
        scte35Enabled: true,
        status: 'RUNNING'
      },
      {
        id: '2',
        name: 'News Channel',
        scte35Enabled: true,
        status: 'RUNNING'
      }
    ]

    const mockStats: SystemStats = {
      cpuUsage: 65,
      memoryUsage: 78,
      networkIn: 125.5,
      networkOut: 340.2,
      activeChannels: 2,
      totalChannels: 4
    }

    setChannels(mockChannels)
    setScte35Channels(mockScte35Channels)
    setStats(mockStats)

    // Simulate real-time updates
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        cpuUsage: Math.random() * 100,
        memoryUsage: Math.random() * 100,
        networkIn: Math.random() * 200,
        networkOut: Math.random() * 500
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: Channel['status']) => {
    switch (status) {
      case 'running': return 'bg-green-500'
      case 'stopped': return 'bg-gray-500'
      case 'error': return 'bg-red-500'
      case 'starting': return 'bg-yellow-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: Channel['status']) => {
    switch (status) {
      case 'running': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'stopped': return <Square className="h-4 w-4 text-gray-500" />
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'starting': return <Activity className="h-4 w-4 text-yellow-500" />
      default: return <Square className="h-4 w-4 text-gray-500" />
    }
  }

  const getInputIcon = (type: Channel['inputType']) => {
    switch (type) {
      case 'rtmp': return <Radio className="h-4 w-4" />
      case 'udp': return <Wifi className="h-4 w-4" />
      case 'http': return <Server className="h-4 w-4" />
      case 'srt': return <Wifi className="h-4 w-4" />
      default: return <Radio className="h-4 w-4" />
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center space-x-4">
            <Video className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-xl font-semibold">MediaLive Encoder</h1>
              <p className="text-sm text-muted-foreground">Professional Live Streaming Platform</p>
            </div>
          </div>
          <div className="ml-auto flex items-center space-x-4">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Channel
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="channels">Channels</TabsTrigger>
            <TabsTrigger value="scte35">SCTE-35</TabsTrigger>
            <TabsTrigger value="inputs">Inputs</TabsTrigger>
            <TabsTrigger value="outputs">Outputs</TabsTrigger>
            <TabsTrigger value="profiles">Profiles</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Channels</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeChannels}</div>
                  <p className="text-xs text-muted-foreground">
                    of {stats.totalChannels} total channels
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
                  <Server className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.cpuUsage.toFixed(1)}%</div>
                  <Progress value={stats.cpuUsage} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                  <Server className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.memoryUsage.toFixed(1)}%</div>
                  <Progress value={stats.memoryUsage} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Viewers</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {channels.reduce((sum, channel) => sum + channel.viewers, 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    across all channels
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Channels List */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Live Channels</CardTitle>
                    <CardDescription>
                      Manage and monitor your streaming channels
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[600px]">
                      <div className="space-y-4">
                        {channels.map((channel) => (
                          <Card key={channel.id} className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className={`w-3 h-3 rounded-full ${getStatusColor(channel.status)}`} />
                                <div>
                                  <h3 className="font-medium">{channel.name}</h3>
                                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                    <div className="flex items-center space-x-1">
                                      {getInputIcon(channel.inputType)}
                                      <span className="uppercase">{channel.inputType}</span>
                                    </div>
                                    <span>→</span>
                                    <span className="uppercase">{channel.outputType}</span>
                                    <span>•</span>
                                    <span>{channel.bitrate} kbps</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-4">
                                <div className="text-right">
                                  <div className="flex items-center space-x-2">
                                    {getStatusIcon(channel.status)}
                                    <span className="text-sm capitalize">{channel.status}</span>
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {channel.viewers.toLocaleString()} viewers
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => console.log('Toggle channel', channel.id)}
                                  >
                                    {channel.status === 'running' ? (
                                      <Square className="h-4 w-4" />
                                    ) : (
                                      <Play className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <Button variant="outline" size="sm">
                                    <Settings className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <div className="mt-2 text-sm text-muted-foreground">
                              Uptime: {channel.uptime} • Last updated: {new Date(channel.lastUpdated).toLocaleString()}
                            </div>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>

              {/* System Info */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Network Traffic</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Inbound</span>
                        <span>{stats.networkIn.toFixed(1)} Mbps</span>
                      </div>
                      <Progress value={(stats.networkIn / 200) * 100} className="mt-1" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Outbound</span>
                        <span>{stats.networkOut.toFixed(1)} Mbps</span>
                      </div>
                      <Progress value={(stats.networkOut / 500) * 100} className="mt-1" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button className="w-full" variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Channel
                    </Button>
                    <Button className="w-full" variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Global Settings
                    </Button>
                    <Button className="w-full" variant="outline">
                      <Activity className="h-4 w-4 mr-2" />
                      View Logs
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>System Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Encoder Service</span>
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          Running
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Web Interface</span>
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          Running
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Database</span>
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          Connected
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="channels">
            <ChannelManager />
          </TabsContent>

          <TabsContent value="scte35">
            <SCTE35Manager channels={scte35Channels} />
          </TabsContent>

          <TabsContent value="inputs">
            <Card>
              <CardHeader>
                <CardTitle>Input Sources</CardTitle>
                <CardDescription>
                  Configure input sources for your streams
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Input management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="outputs">
            <Card>
              <CardHeader>
                <CardTitle>Output Destinations</CardTitle>
                <CardDescription>
                  Configure output destinations for your streams
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Output management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profiles">
            <Card>
              <CardHeader>
                <CardTitle>Encoding Profiles</CardTitle>
                <CardDescription>
                  Configure encoding profiles and transcoding settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Encoding profile management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}