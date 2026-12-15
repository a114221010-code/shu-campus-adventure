param([ValidateRange(1024,65535)][int]$Port = 8000)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$index = Join-Path $repo 'index.html'
if (!(Test-Path -LiteralPath $index -PathType Leaf)) { throw "index.html missing at $repo" }

$url = "http://127.0.0.1:$Port/"
$expected = (Get-FileHash -LiteralPath $index).Hash
$listener = ([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties()).GetActiveTcpListeners() |
    Where-Object Port -eq $Port
if (!$listener) {
    $python = (Get-Command python -ErrorAction Stop).Source
    Start-Process -FilePath $python -ArgumentList "-m http.server $Port --bind 0.0.0.0" -WorkingDirectory $repo -WindowStyle Hidden
    Start-Sleep -Milliseconds 850
}

$client = New-Object Net.WebClient
$client.Proxy = $null
$sha = [Security.Cryptography.SHA256]::Create()
try {
    $actual = [BitConverter]::ToString($sha.ComputeHash($client.DownloadData($url + 'index.html'))).Replace('-','')
} catch {
    throw "Cannot verify $url. Check the listener or try -Port 8001. $($_.Exception.Message)"
} finally {
    $client.Dispose()
    $sha.Dispose()
}
if ($actual -ne $expected) { throw "Port $Port serves another directory. Leave that process running and try -Port 8001." }

Write-Host "Desktop  http://localhost:$Port/"
$addresses = [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
    Where-Object OperationalStatus -eq Up |
    ForEach-Object { $_.GetIPProperties().UnicastAddresses } |
    Where-Object { $_.Address.AddressFamily -eq 'InterNetwork' -and !$_.Address.ToString().StartsWith('127.') -and !$_.Address.ToString().StartsWith('169.254.') } |
    Select-Object -ExpandProperty Address -Unique
$qr = Get-Command qrencode -ErrorAction SilentlyContinue
foreach ($address in $addresses) {
    $phone = "http://${address}:$Port/"
    Write-Host "Phone    $phone"
    if ($qr) { & $qr.Source -t ANSIUTF8 $phone }
}
if (!$qr) { Write-Host 'Local qrencode was not found. Enter the phone URL manually. No package was installed.' }
$active = ([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties()).GetActiveTcpListeners() |
    Where-Object Port -eq $Port
Write-Host ('Listeners  ' + ($active -join ', '))
if (!($active | Where-Object { !$_.Address.ToString().StartsWith('127.') -and $_.Address.ToString() -ne '::1' })) {
    Write-Warning 'The current server only listens on loopback. Start this tool with an unused port such as -Port 8001.'
}
Write-Host 'No homepage: use the same Wi-Fi, verify LAN binding, firewall and client isolation.'
Write-Host 'Homepage only: check browser WebGL and jsDelivr access. The text list should appear on 3D failure.'
Write-Host '3D loads but controls fail: log browser/device, orientation and input order.'
