import { useEffect, useState } from 'react'
import { FaDiscord } from 'react-icons/fa'
import { Store } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { pluginGroups } from '@/lib/plugins'
import { getConfig, setConfig } from '@/lib/config'
import { messager } from '@/lib/message'
import type { BasePlugin } from '@/lib/plugins/type'

const isSafari = import.meta.env.BROWSER === 'safari'
const APP_NAME = isSafari ? 'CleanSub' : 'Clean Reddit'

const safariPluginLabels: Record<string, string> = {
  inc: 'Company links',
  games: 'Games (left sidebar)',
  'advertise-on-reddit': 'Advertise (avatar menu)',
  'try-reddit-pro': 'Pro tools (avatar menu)',
}

function getPluginLabel(plugin: BasePlugin): string {
  if (isSafari && safariPluginLabels[plugin.name]) {
    return safariPluginLabels[plugin.name]!
  }
  return plugin.description
}

const groupLabels: Record<keyof typeof pluginGroups, string> = {
  ads: 'Ads & Promotions',
  ai: 'AI Features',
  recommendations: 'Recommendations & Trending',
  gamification: 'Gamification',
  top: 'Top Navigation',
  left: 'Left Sidebar',
  right: 'Right Sidebar',
}

function PluginSwitch({
  plugin,
  visible,
  onToggle,
}: {
  plugin: BasePlugin
  visible: boolean
  onToggle: (visible: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between py-1.5 gap-4">
      <Label htmlFor={plugin.name} className="cursor-pointer text-sm">
        {plugin.description}
      </Label>
      <Switch id={plugin.name} checked={visible} onCheckedChange={onToggle} />
    </div>
  )
}

export function App() {
  const [config, setConfigState] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = APP_NAME
    getConfig().then((cfg) => {
      setConfigState(cfg)
      setLoading(false)
    })
  }, [])

  const handleToggle = async (pluginName: string, visible: boolean) => {
    const newConfig = { ...config, [pluginName]: visible }
    setConfigState(newConfig)
    await setConfig(newConfig)
    const tabs = await browser.tabs.query({ currentWindow: true, active: true })
    if (tabs[0]) {
      await messager.sendMessage('configChanged', newConfig, tabs[0].id)
    }
  }

  if (loading) {
    return (
      <div className="w-80 p-4 flex items-center justify-center">
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    )
  }

  return (
    <div className="w-full min-w-80 p-4">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-lg font-semibold">{APP_NAME}</h1>
        <div className="flex items-center gap-2">
          <a
            href="https://store.rxliuli.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
            title="More Extensions"
          >
            <Store size={20} />
          </a>
          <a
            href="https://discord.gg/gFhKUthc88"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
            title="Join our Discord"
          >
            <FaDiscord size={20} />
          </a>
        </div>
      </div>
      <Accordion type="single" collapsible defaultValue="ads">
        {(Object.keys(pluginGroups) as (keyof typeof pluginGroups)[]).map(
          (groupKey) => (
            <AccordionItem key={groupKey} value={groupKey}>
              <AccordionTrigger>{groupLabels[groupKey]}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-1">
                  {pluginGroups[groupKey].map((plugin) => (
                    <PluginSwitch
                      key={plugin.name}
                      plugin={{ ...plugin, description: getPluginLabel(plugin) }}
                      visible={config[plugin.name] ?? false}
                      onToggle={(visible) => handleToggle(plugin.name, visible)}
                    />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ),
        )}
      </Accordion>
    </div>
  )
}
