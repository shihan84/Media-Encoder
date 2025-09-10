'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Play, 
  Square, 
  Settings, 
  Plus, 
  Trash2, 
  Edit,
  Activity,
  Clock,
  Ad,
  Zap,
  Copy,
  Download,
  Upload
} from 'lucide-react'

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

interface Channel {
  id: string
  name: string
  scte35Enabled: boolean
}

interface SCTE35ManagerProps {
  channels: Channel[]
}

export default function SCTE35Manager({ channels: initialChannels }: SCTE35ManagerProps) {
  const [templates, setTemplates] = useState<SCTE35Template[]>([])
  const [channels, setChannels] = useState<Channel[]>(initialChannels)
  const [loading, setLoading] = useState(true)
  const [selectedTemplate, setSelectedTemplate] = useState<SCTE35Template | null>(null)
  const [selectedChannel, setSelectedChannel] = useState<string>('')
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false)
  const [generatedCue, setGeneratedCue] = useState<any>(null)
  const [scheduledAdBreaks, setScheduledAdBreaks] = useState<any[]>([])

  // Generate form state
  const [generateForm, setGenerateForm] = useState({
    duration: 60,
    pts: 0,
    eventId: 1,
    preroll: 4,
    segmentationTypeId: '0x30',
    autoReturn: true,
    cueOutOnly: false,
    cueInOnly: false,
    provider: 'default',
    campaign: 'generated'
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [templatesRes, channelsRes] = await Promise.all([
        fetch('/api/scte35/templates'),
        fetch('/api/channels/scte35')
      ])

      const [templatesData, channelsData] = await Promise.all([
        templatesRes.json(),
        channelsRes.json()
      ])

      setTemplates(templatesData)
      setChannels(channelsData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateCue = async () => {
    try {
      const response = await fetch('/api/scte35/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(generateForm)
      })

      if (response.ok) {
        const data = await response.json()
        setGeneratedCue(data)
      }
    } catch (error) {
      console.error('Error generating SCTE-35 cue:', error)
    }
  }

  const handleScheduleAdBreak = async (templateId: string) => {
    if (!selectedChannel) {
      alert('Please select a channel first')
      return
    }

    try {
      const response = await fetch('/api/scte35/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelId: selectedChannel,
          templateId,
          scheduleTime: new Date().toISOString()
        })
      })

      if (response.ok) {
        const data = await response.json()
        setScheduledAdBreaks(prev => [data, ...prev])
        alert('Ad break scheduled successfully')
      }
    } catch (error) {
      console.error('Error scheduling ad break:', error)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert('Copied to clipboard')
  }

  const downloadCue = (cue: any, filename: string) => {
    const data = JSON.stringify(cue, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const getTemplateTypeColor = (type: string) => {
    switch (type) {
      case 'pre-roll': return 'bg-blue-100 text-blue-800'
      case 'mid-roll': return 'bg-green-100 text-green-800'
      case 'post-roll': return 'bg-purple-100 text-purple-800'
      case 'custom': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Activity className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">SCTE-35 Ad Insertion</h2>
          <p className="text-muted-foreground">
            Manage ad insertion with SCTE-35 cues
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={selectedChannel} onValueChange={setSelectedChannel}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select channel" />
            </SelectTrigger>
            <SelectContent>
              {channels.filter(c => c.scte35Enabled).map((channel) => (
                <SelectItem key={channel.id} value={channel.id}>
                  {channel.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Zap className="h-4 w-4 mr-2" />
                Generate Cue
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Generate SCTE-35 Cue</DialogTitle>
                <DialogDescription>
                  Create custom SCTE-35 cues for ad insertion
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration">Duration (seconds)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={generateForm.duration}
                      onChange={(e) => setGenerateForm({ ...generateForm, duration: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pts">PTS (seconds)</Label>
                    <Input
                      id="pts"
                      type="number"
                      value={generateForm.pts}
                      onChange={(e) => setGenerateForm({ ...generateForm, pts: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="eventId">Event ID</Label>
                    <Input
                      id="eventId"
                      type="number"
                      value={generateForm.eventId}
                      onChange={(e) => setGenerateForm({ ...generateForm, eventId: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="preroll">Preroll (seconds)</Label>
                    <Input
                      id="preroll"
                      type="number"
                      value={generateForm.preroll}
                      onChange={(e) => setGenerateForm({ ...generateForm, preroll: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="segmentationTypeId">Segmentation Type</Label>
                  <Select value={generateForm.segmentationTypeId} onValueChange={(value) => setGenerateForm({ ...generateForm, segmentationTypeId: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0x22">Break Start</SelectItem>
                      <SelectItem value="0x30">Provider Advertisement Start</SelectItem>
                      <SelectItem value="0x32">Distributor Advertisement Start</SelectItem>
                      <SelectItem value="0x34">Provider Placement Opportunity Start</SelectItem>
                      <SelectItem value="0x36">Distributor Placement Opportunity Start</SelectItem>
                      <SelectItem value="0x44">Provider Ad Block Start</SelectItem>
                      <SelectItem value="0x46">Distributor Ad Block Start</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="autoReturn"
                    checked={generateForm.autoReturn}
                    onCheckedChange={(checked) => setGenerateForm({ ...generateForm, autoReturn: checked })}
                  />
                  <Label htmlFor="autoReturn">Auto Return</Label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="cueOutOnly"
                      checked={generateForm.cueOutOnly}
                      onCheckedChange={(checked) => setGenerateForm({ ...generateForm, cueOutOnly: checked })}
                    />
                    <Label htmlFor="cueOutOnly">CUE-OUT Only</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="cueInOnly"
                      checked={generateForm.cueInOnly}
                      onCheckedChange={(checked) => setGenerateForm({ ...generateForm, cueInOnly: checked })}
                    />
                    <Label htmlFor="cueInOnly">CUE-IN Only</Label>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsGenerateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleGenerateCue}>Generate</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="generated">Generated Cues</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <div className="grid gap-4">
            {templates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-2">
                        <span>{template.name}</span>
                        <Badge className={getTemplateTypeColor(template.type)}>
                          {template.type}
                        </Badge>
                      </CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleScheduleAdBreak(template.id)}
                        disabled={!selectedChannel}
                      >
                        <Clock className="h-4 w-4 mr-2" />
                        Schedule
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Duration:</span>
                      <div className="font-medium">{template.duration}s</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Preroll:</span>
                      <div className="font-medium">{template.preroll || 0}s</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Event ID:</span>
                      <div className="font-medium">{template.eventId}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Auto Return:</span>
                      <div className="font-medium">{template.autoReturn ? 'Yes' : 'No'}</div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div>
                      <span className="text-muted-foreground">CUE-OUT:</span>
                      <div className="font-mono text-xs bg-muted p-2 rounded mt-1 flex items-center justify-between">
                        <span className="truncate">{template.cueOutBase64}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(template.cueOutBase64)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    {template.cueInBase64 && (
                      <div>
                        <span className="text-muted-foreground">CUE-IN:</span>
                        <div className="font-mono text-xs bg-muted p-2 rounded mt-1 flex items-center justify-between">
                          <span className="truncate">{template.cueInBase64}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(template.cueInBase64)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="generated">
          <Card>
            <CardHeader>
              <CardTitle>Generated SCTE-35 Cues</CardTitle>
              <CardDescription>
                Custom generated SCTE-35 cues
              </CardDescription>
            </CardHeader>
            <CardContent>
              {generatedCue ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Duration:</span>
                      <div className="font-medium">{generatedCue.metadata?.duration}s</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">PTS:</span>
                      <div className="font-medium">{generatedCue.metadata?.pts}s</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Event ID:</span>
                      <div className="font-medium">{generatedCue.metadata?.eventId}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Type:</span>
                      <div className="font-medium">{generatedCue.metadata?.segmentationTypeName}</div>
                    </div>
                  </div>
                  
                  {generatedCue.cueOut && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-muted-foreground">CUE-OUT:</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadCue(generatedCue.cueOut, 'cue-out.json')}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                      </div>
                      <div className="font-mono text-xs bg-muted p-2 rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span>Base64:</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(generatedCue.cueOut.base64)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="truncate">{generatedCue.cueOut.base64}</div>
                        <div className="mt-2">Hex: {generatedCue.cueOut.hex}</div>
                      </div>
                    </div>
                  )}
                  
                  {generatedCue.cueIn && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-muted-foreground">CUE-IN:</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadCue(generatedCue.cueIn, 'cue-in.json')}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                      </div>
                      <div className="font-mono text-xs bg-muted p-2 rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span>Base64:</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(generatedCue.cueIn.base64)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="truncate">{generatedCue.cueIn.base64}</div>
                        <div className="mt-2">Hex: {generatedCue.cueIn.hex}</div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No cues generated yet. Click "Generate Cue" to create one.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Ad Breaks</CardTitle>
              <CardDescription>
                Upcoming and recent ad break schedules
              </CardDescription>
            </CardHeader>
            <CardContent>
              {scheduledAdBreaks.length > 0 ? (
                <div className="space-y-4">
                  {scheduledAdBreaks.map((adBreak) => (
                    <Card key={adBreak.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{adBreak.template}</h4>
                          <div className="text-sm text-muted-foreground">
                            Duration: {adBreak.duration}s • Preroll: {adBreak.preroll}s
                          </div>
                        </div>
                        <Badge variant="outline">{adBreak.status}</Badge>
                      </div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        Scheduled: {new Date(adBreak.scheduleTime).toLocaleString()}
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No ad breaks scheduled yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}