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
      case 'running': return 'aws-status-running'
      case 'stopped': return 'aws-status-stopped'
      case 'error': return 'aws-status-error'
      case 'starting': return 'aws-status-starting'
      default: return 'aws-status-stopped'
    }
  }

  const getStatusIcon = (status: Channel['status']) => {
    switch (status) {
      case 'running': return <CheckCircle className="h-4 w-4 text-emerald-400" />
      case 'stopped': return <Square className="h-4 w-4 text-gray-400" />
      case 'error': return <AlertCircle className="h-4 w-4 text-red-400" />
      case 'starting': return <Activity className="h-4 w-4 text-amber-400" />
      default: return <Square className="h-4 w-4 text-gray-400" />
    }
  }

  const getInputIcon = (type: Channel['inputType']) => {
    switch (type) {
      case 'rtmp': return <Radio className="h-4 w-4 text-orange-400" />
      case 'udp': return <Wifi className="h-4 w-4 text-orange-400" />
      case 'http': return <Server className="h-4 w-4 text-orange-400" />
      case 'srt': return <Wifi className="h-4 w-4 text-orange-400" />
      default: return <Radio className="h-4 w-4 text-orange-400" />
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
    <div className="min-h-screen bg-background dark">
      {/* Header */}
      <header className="aws-header">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center space-x-4">
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg aws-glow"></div>
              <Video className="h-5 w-5 text-white absolute top-1.5 left-1.5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">AWS Elemental MediaLive</h1>
              <p className="text-sm text-gray-300">Professional Live Video Encoding</p>
            </div>
          </div>
          <div className="ml-auto flex items-center space-x-4">
            <Button variant="outline" size="sm" className="aws-button-secondary">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button size="sm" className="aws-button-primary">
              <Plus className="h-4 w-4 mr-2" />
              New Channel
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="aws-card inline-flex p-1 rounded-lg">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:aws-tab-active text-gray-300 hover:text-white rounded-md px-4 py-2 text-sm font-medium transition-all"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="channels" 
              className="data-[state=active]:aws-tab-active text-gray-300 hover:text-white rounded-md px-4 py-2 text-sm font-medium transition-all"
            >
              Channels
            </TabsTrigger>
            <TabsTrigger 
              value="scte35" 
              className="data-[state=active]:aws-tab-active text-gray-300 hover:text-white rounded-md px-4 py-2 text-sm font-medium transition-all"
            >
              SCTE-35
            </TabsTrigger>
            <TabsTrigger 
              value="inputs" 
              className="data-[state=active]:aws-tab-active text-gray-300 hover:text-white rounded-md px-4 py-2 text-sm font-medium transition-all"
            >
              Inputs
            </TabsTrigger>
            <TabsTrigger 
              value="outputs" 
              className="data-[state=active]:aws-tab-active text-gray-300 hover:text-white rounded-md px-4 py-2 text-sm font-medium transition-all"
            >
              Outputs
            </TabsTrigger>
            <TabsTrigger 
              value="profiles" 
              className="data-[state=active]:aws-tab-active text-gray-300 hover:text-white rounded-md px-4 py-2 text-sm font-medium transition-all"
            >
              Profiles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="aws-stats-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Active Channels</CardTitle>
                  <Activity className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.activeChannels}</div>
                  <p className="text-xs text-gray-400">
                    of {stats.totalChannels} total channels
                  </p>
                </CardContent>
              </Card>

              <Card className="aws-stats-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">CPU Usage</CardTitle>
                  <Server className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.cpuUsage.toFixed(1)}%</div>
                  <Progress value={stats.cpuUsage} className="mt-2 h-2 aws-progress-bar" />
                </CardContent>
              </Card>

              <Card className="aws-stats-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Memory Usage</CardTitle>
                  <Server className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.memoryUsage.toFixed(1)}%</div>
                  <Progress value={stats.memoryUsage} className="mt-2 h-2 aws-progress-bar" />
                </CardContent>
              </Card>

              <Card className="aws-stats-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Total Viewers</CardTitle>
                  <Users className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {channels.reduce((sum, channel) => sum + channel.viewers, 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-gray-400">
                    across all channels
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Channels List */}
              <div className="lg:col-span-2">
                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle className="text-white">Live Channels</CardTitle>
                    <CardDescription className="text-gray-300">
                      Manage and monitor your streaming channels
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[600px]">
                      <div className="space-y-4">
                        {channels.map((channel) => (
                          <Card key={channel.id} className="aws-card p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className={`w-3 h-3 rounded-full ${getStatusColor(channel.status)}`}></div>
                                <div>
                                  <h3 className="font-medium text-white">{channel.name}</h3>
                                  <div className="flex items-center space-x-2 text-sm text-gray-300">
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
                                    <span className="text-sm capitalize text-gray-300">{channel.status}</span>
                                  </div>
                                  <div className="text-sm text-gray-400">
                                    {channel.viewers.toLocaleString()} viewers
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => console.log('Toggle channel', channel.id)}
                                    className="aws-button-secondary"
                                  >
                                    {channel.status === 'running' ? (
                                      <Square className="h-4 w-4" />
                                    ) : (
                                      <Play className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <Button variant="outline" size="sm" className="aws-button-secondary">
                                    <Settings className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <div className="mt-2 text-sm text-gray-400">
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
                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle className="text-white">Network Traffic</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm text-gray-300">
                        <span>Inbound</span>
                        <span>{stats.networkIn.toFixed(1)} Mbps</span>
                      </div>
                      <Progress value={(stats.networkIn / 200) * 100} className="mt-1 h-2 aws-progress-bar" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm text-gray-300">
                        <span>Outbound</span>
                        <span>{stats.networkOut.toFixed(1)} Mbps</span>
                      </div>
                      <Progress value={(stats.networkOut / 500) * 100} className="mt-1 h-2 aws-progress-bar" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle className="text-white">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button className="w-full aws-button-secondary">
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Channel
                    </Button>
                    <Button className="w-full aws-button-secondary">
                      <Settings className="h-4 w-4 mr-2" />
                      Global Settings
                    </Button>
                    <Button className="w-full aws-button-secondary">
                      <Activity className="h-4 w-4 mr-2" />
                      View Logs
                    </Button>
                  </CardContent>
                </Card>

                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle className="text-white">System Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-300">Encoder Service</span>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Running
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-300">Web Interface</span>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Running
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-300">Database</span>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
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
            <div className="aws-card rounded-lg p-6">
              <ChannelManager />
            </div>
          </TabsContent>

          <TabsContent value="scte35">
            <div className="aws-card rounded-lg p-6">
              <SCTE35Manager channels={scte35Channels} />
            </div>
          </TabsContent>

          <TabsContent value="inputs">
            <Card className="aws-card">
              <CardHeader>
                <CardTitle className="text-white">Input Sources</CardTitle>
                <CardDescription className="text-gray-300">
                  Configure input sources for your streams
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">Input management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="outputs">
            <Card className="aws-card">
              <CardHeader>
                <CardTitle className="text-white">Output Destinations</CardTitle>
                <CardDescription className="text-gray-300">
                  Configure output destinations for your streams
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">Output management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profiles">
            <Card className="aws-card">
              <CardHeader>
                <CardTitle className="text-white">Encoding Profiles</CardTitle>
                <CardDescription className="text-gray-300">
                  Configure encoding profiles and transcoding settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">Encoding profile management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}