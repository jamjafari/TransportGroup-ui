# Builds ONE real map image (OpenStreetMap) of the public demo region:
# Tehran, Karaj, Qom, Saveh and the roads between them.
#
# Run on any Windows PC WITH internet access:
#   powershell -ExecutionPolicy Bypass -File build-demo-map-image.ps1
#
# Output (next to this script): demo-region-map.png  (2304 x 1792 px, about 3-4 MB)
# Copy it to:  TransportGroup-ui\public\demo\demo-region-map.png
#
# Map data (c) OpenStreetMap contributors (ODbL); the demo shows this credit.
# Follows the OSM tile usage policy: a one-time download of 63 tiles, one at a time,
# with an identifying User-Agent.
#
# IMPORTANT: Zoom and the tile range below must match DEMO_MAP_TILES in
# src/modules/demo/config/demoMapConfig.js, which places the image on the map.

param([string]$OutFile = (Join-Path $PSScriptRoot 'demo-region-map.png'))

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Drawing

$Zoom = 10
$XMin = 652; $XMax = 660   # longitude 49.22 .. 52.38
$YMin = 401; $YMax = 407   # latitude  36.29 .. 34.31

$tileDir = Join-Path $env:TEMP 'demo-map-tiles'
New-Item -ItemType Directory -Force $tileDir | Out-Null
$headers = @{ 'User-Agent' = 'FleetDemoOfflineMap/1.0 (one-time regional map export)' }

$cols = $XMax - $XMin + 1; $rows = $YMax - $YMin + 1
$bmp = New-Object System.Drawing.Bitmap ($cols * 256), ($rows * 256)
$g = [System.Drawing.Graphics]::FromImage($bmp)

for ($x = $XMin; $x -le $XMax; $x++) {
    for ($y = $YMin; $y -le $YMax; $y++) {
        $file = Join-Path $tileDir "$Zoom-$x-$y.png"
        if (-not (Test-Path $file)) {
            $url = "https://tile.openstreetmap.org/$Zoom/$x/$y.png"
            Write-Host "Downloading $url"
            Invoke-WebRequest -Uri $url -Headers $headers -OutFile $file -UseBasicParsing -TimeoutSec 30
            Start-Sleep -Milliseconds 300
        }
        $tile = [System.Drawing.Image]::FromFile($file)
        $g.DrawImage($tile, ($x - $XMin) * 256, ($y - $YMin) * 256, 256, 256)
        $tile.Dispose()
    }
}

$g.Dispose()
$bmp.Save($OutFile, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Host "Saved $OutFile ($($cols * 256) x $($rows * 256) px)."
Write-Host "Copy it to TransportGroup-ui\public\demo\demo-region-map.png"
