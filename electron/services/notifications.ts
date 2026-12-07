import { isWindows, runPowerShell } from './winrt';

export interface AppNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  at: string;
  kind?: 'whatsapp' | 'gmail' | 'grok' | 'system' | 'other';
}

const mockNotifications: AppNotification[] = [
  {
    id: 'mock-1',
    app: 'WhatsApp',
    title: 'Marco Rossi',
    body: 'Ci vediamo stasera alle 20?',
    at: new Date(Date.now() - 2 * 60_000).toISOString(),
    kind: 'whatsapp',
  },
  {
    id: 'mock-2',
    app: 'Gmail',
    title: 'Conferma ordine',
    body: 'Il tuo pacco è in consegna oggi.',
    at: new Date(Date.now() - 18 * 60_000).toISOString(),
    kind: 'gmail',
  },
  {
    id: 'mock-3',
    app: 'Grok Bot',
    title: 'Risposta pronta',
    body: 'Ho generato il piano per NusaIsland.',
    at: new Date(Date.now() - 40 * 60_000).toISOString(),
    kind: 'grok',
  },
];

const NOTIF_SCRIPT = `
try {
  [Windows.UI.Notifications.Management.UserNotificationListener,Windows.UI.Notifications.Management,ContentType=WindowsRuntime] | Out-Null
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
  Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
  }
  $listener = [Windows.UI.Notifications.Management.UserNotificationListener]::Current
  $access = Await ($listener.RequestAccessAsync()) ([Windows.UI.Notifications.Management.UserNotificationListenerAccessStatus])
  if ($access.ToString() -ne 'Allowed') {
    Write-Output '[]'
    exit
  }
  $notifs = Await ($listener.GetNotificationsAsync([Windows.UI.Notifications.NotificationKinds]::Toast)) ([System.Collections.Generic.IReadOnlyList[Windows.UI.Notifications.Management.UserNotification]])
  $list = @()
  foreach ($n in $notifs) {
    $app = ''
    try { $app = $n.AppInfo.DisplayInfo.DisplayName } catch { $app = 'App' }
    $title = ''
    $body = ''
    try {
      $toast = $n.Notification.Visual.GetBinding([Windows.UI.Notifications.KnownNotificationBindings]::ToastGeneric)
      if ($toast) {
        $texts = $toast.GetTextElements()
        if ($texts.Count -gt 0) { $title = $texts[0].Text }
        if ($texts.Count -gt 1) { $body = $texts[1].Text }
      }
    } catch {}
    $list += @{
      id = [string]$n.Id
      app = [string]$app
      title = [string]$title
      body = [string]$body
      at = (Get-Date).ToUniversalTime().ToString('o')
    }
  }
  $list | ConvertTo-Json -Compress -Depth 4
} catch {
  Write-Output '[]'
}
`;

function classify(app: string): AppNotification['kind'] {
  const a = app.toLowerCase();
  if (a.includes('whatsapp')) return 'whatsapp';
  if (a.includes('gmail') || a.includes('mail')) return 'gmail';
  if (a.includes('grok') || a.includes('xai')) return 'grok';
  return 'other';
}

export async function listNotifications(): Promise<AppNotification[]> {
  if (!isWindows) {
    return mockNotifications.map((n) => ({ ...n }));
  }
  try {
    const raw = await runPowerShell(NOTIF_SCRIPT, 12000);
    const parsed = JSON.parse(raw || '[]') as AppNotification[] | AppNotification;
    const arr = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
    return arr.map((n) => ({
      ...n,
      kind: classify(n.app || ''),
      at: n.at || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}
