import { isWindows, runPowerShell } from './winrt';

export interface MediaInfo {
  title: string;
  artist: string;
  album?: string;
  playing: boolean;
  artworkUrl?: string;
  source?: string;
}

const mockMedia: MediaInfo = {
  title: 'Midnight City',
  artist: 'M83',
  album: 'Hurry Up, We\'re Dreaming',
  playing: true,
  artworkUrl: '',
  source: 'mock',
};

const MEDIA_SCRIPT = `
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
Function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
try {
  [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime] | Out-Null
  $mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
  $session = $mgr.GetCurrentSession()
  if ($null -eq $session) { Write-Output '{"playing":false,"title":"","artist":""}'; exit }
  $info = Await ($session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
  $playback = $session.GetPlaybackInfo()
  $playing = $playback.PlaybackStatus.ToString() -eq 'Playing'
  $obj = @{
    title = [string]$info.Title
    artist = [string]$info.Artist
    album = [string]$info.AlbumTitle
    playing = [bool]$playing
    source = 'winrt'
  }
  $obj | ConvertTo-Json -Compress
} catch {
  Write-Output '{"playing":false,"title":"","artist":"","error":"' + ($_.Exception.Message -replace '"','') + '"}'
}
`;

export async function getNowPlaying(): Promise<MediaInfo> {
  if (!isWindows) {
    return { ...mockMedia };
  }
  try {
    const raw = await runPowerShell(MEDIA_SCRIPT, 10000);
    const parsed = JSON.parse(raw) as MediaInfo;
    if (!parsed.title) return { title: '', artist: '', playing: false };
    if (!parsed.artworkUrl && parsed.title && parsed.artist) {
      parsed.artworkUrl = await fetchArtwork(parsed.artist, parsed.title);
    }
    return parsed;
  } catch {
    return { title: '', artist: '', playing: false, source: 'error' };
  }
}

export async function mediaCommand(cmd: 'play' | 'pause' | 'playpause' | 'next' | 'previous'): Promise<boolean> {
  if (!isWindows) return true;
  const map: Record<string, string> = {
    play: 'TryPlayAsync',
    pause: 'TryPauseAsync',
    playpause: 'TryTogglePlayPauseAsync',
    next: 'TrySkipNextAsync',
    previous: 'TrySkipPreviousAsync',
  };
  const method = map[cmd];
  const script = `
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
Function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime] | Out-Null
$mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
$session = $mgr.GetCurrentSession()
if ($null -eq $session) { Write-Output 'false'; exit }
Await ($session.${method}()) ([Boolean]) | Out-Null
Write-Output 'true'
`;
  try {
    const out = await runPowerShell(script, 8000);
    return out.includes('true');
  } catch {
    return false;
  }
}

async function fetchArtwork(artist: string, title: string): Promise<string | undefined> {
  try {
    const q = encodeURIComponent(`${artist} ${title}`);
    const res = await fetch(`https://itunes.apple.com/search?term=${q}&media=music&limit=1`);
    const data = (await res.json()) as { results?: Array<{ artworkUrl100?: string }> };
    const url = data.results?.[0]?.artworkUrl100;
    return url ? url.replace('100x100', '300x300') : undefined;
  } catch {
    return undefined;
  }
}
