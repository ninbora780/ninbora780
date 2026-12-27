param(
    [string]$ReferencePath
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$assets = Join-Path $root 'assets'
[System.IO.Directory]::CreateDirectory($assets) | Out-Null
$artPath = Join-Path $assets 'header-characters.png'

if ($ReferencePath) {
    Add-Type -AssemblyName System.Drawing
    $source = [System.Drawing.Bitmap]::new($ReferencePath)
    try {
        if ($source.Width -ne 1402 -or $source.Height -ne 1122) {
            throw 'The reference must be 1402 by 1122 pixels.'
        }
        $art = [System.Drawing.Bitmap]::new(693, 213, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try {
            for ($y = 0; $y -lt 213; $y++) {
                for ($x = 0; $x -lt 693; $x++) {
                    $pixel = $source.GetPixel(($x + 675), ($y + 70))
                    $distance = [Math]::Max([Math]::Abs($pixel.R - 8), [Math]::Max([Math]::Abs($pixel.G - 10), [Math]::Abs($pixel.B - 22)))
                    $backgroundAlpha = [Math]::Min(1.0, [Math]::Max(0.0, ($distance - 5) / 16.0))
                    $edge = [Math]::Min([Math]::Min($x, 692 - $x), [Math]::Min($y, 212 - $y))
                    $edgeAlpha = [Math]::Min(1.0, $edge / 9.0)
                    $alpha = [int][Math]::Round(255 * $backgroundAlpha * $edgeAlpha)
                    $art.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $pixel.R, $pixel.G, $pixel.B))
                }
            }
            $art.Save($artPath, [System.Drawing.Imaging.ImageFormat]::Png)
        } finally { $art.Dispose() }
    } finally { $source.Dispose() }
}

$encoded = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($artPath))
$svg = @'
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1280" height="232" viewBox="0 0 1280 232" role="img" aria-labelledby="title description">
  <title id="title">Hi there! I'm Bora~</title>
  <desc id="description">Full-stack developer from Phnom Penh, Cambodia. Second-year Software Development student at ISTAD. Building useful web applications.</desc>
  <defs>
    <clipPath id="title-clip"><rect class="typing" x="62" y="21" width="330" height="49"/></clipPath>
    <style>
      .copy { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; }
      .typing { animation: typing 2s steps(19, end) both; }
      @keyframes typing { from { width: 0; } to { width: 330px; } }
      .wave { transform-origin: 29px 43px; animation: wave 3.6s ease-in-out infinite; }
      @keyframes wave { 0%, 45%, 100% { transform: rotate(0deg); } 10%, 30% { transform: rotate(-12deg); } 20%, 38% { transform: rotate(9deg); } }
      .steam { animation: steam 2.8s ease-in-out infinite; transform-origin: center; }
      .steam.two { animation-delay: -1.4s; }
      @keyframes steam { 0%, 100% { opacity: .35; transform: translateY(2px); } 50% { opacity: .95; transform: translateY(-3px); } }
      .art { animation: float 5s ease-in-out infinite; }
      @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
      .star { animation: twinkle 3.4s ease-in-out infinite; }
      .star.two { animation-delay: -1.7s; }
      @keyframes twinkle { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) {
        .typing, .wave, .steam, .art, .star { animation: none; }
        .typing { width: 330px; }
      }
    </style>
  </defs>
  <rect x="1" y="1" width="1278" height="230" rx="16" fill="#0b0b18" stroke="#29243f" stroke-width="2"/>
  <g class="art">
    <image x="621" y="10" width="647" height="199" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,__ART__"/>
  </g>
  <g fill="#b18aff" class="star" aria-hidden="true"><path d="M608 36l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
  <g fill="#a78bfa" class="star two" aria-hidden="true"><path d="M1198 20l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/></g>
  <g class="copy">
    <text class="wave" x="12" y="60" font-size="36">👋</text>
    <text x="62" y="60" font-size="35" font-weight="700" fill="#d8d1ff" textLength="330" lengthAdjust="spacingAndGlyphs" clip-path="url(#title-clip)">Hi there! I'm Bora~</text>
    <g transform="translate(407 30)" aria-hidden="true">
      <g fill="none" stroke="#c4b5fd" stroke-width="1.6" stroke-linecap="round">
        <path class="steam" d="M9 6c-4-3 4-5 0-8"/><path class="steam two" d="M16 6c-4-3 4-5 0-8"/>
      </g>
      <path d="M24 11h3a5 5 0 0 1 0 10h-4" fill="none" stroke="#b8b5d3" stroke-width="3"/>
      <path d="M2 10h23l-2 13c-1 4-5 6-10 6S4 26 3 22z" fill="#d5d2e8"/>
      <ellipse cx="13.5" cy="10" rx="11.5" ry="3.5" fill="#eeebff"/>
      <ellipse cx="13.5" cy="10.5" rx="9" ry="2.1" fill="#684238"/>
    </g>
    <g font-size="21" fill="#e7e2ff">
      <g fill="#c9bdf5"><circle cx="17" cy="101" r="2.6"/><circle cx="17" cy="133" r="2.6"/><circle cx="17" cy="165" r="2.6"/></g>
      <g transform="translate(36 86)" aria-hidden="true">
        <rect x="2" y="1" width="21" height="15" rx="2" fill="#9caec8"/><rect x="4" y="3" width="17" height="11" rx="1" fill="#4b779c"/>
        <path d="M0 17h25l-3 3H3z" fill="#b8c8df"/>
      </g>
      <g transform="translate(36 118)" aria-hidden="true">
        <path d="M0 7l13-6 13 6-13 6z" fill="#a99ccc"/><path d="M5 10v6c5 5 12 5 17 0v-6l-9 4z" fill="#667197"/><path d="M24 8v9" stroke="#e3bf69" stroke-width="2"/>
      </g>
      <g transform="translate(37 149)" aria-hidden="true">
        <path d="M5 17l-4 7 8-4 3-6z" fill="#f59e0b"/><path d="M7 14C10 6 17 2 24 1c-1 8-5 15-13 18z" fill="#d9d9ef"/>
        <path d="M8 10l-5 3-1 5 7-3m6 3-3 6-5 1 3-7" fill="#ef546f"/><circle cx="17" cy="8" r="3" fill="#4c9bfa"/>
      </g>
      <text x="76" y="108">Full-stack developer from Phnom Penh, Cambodia</text>
      <g transform="translate(550 94)" aria-hidden="true"><rect width="22" height="14" rx="1" fill="#164a9a"/><path d="M0 3.5h22v7H0z" fill="#d32f48"/><path d="M7 9h8l-1-3h-2l-1-2-1 2H8z" fill="#fff"/></g>
      <text x="76" y="140">2nd-year Software Development student at ISTAD</text>
      <text x="76" y="172">Building useful web applications.</text>
    </g>
  </g>
</svg>
'@
$svg = $svg.Replace('__ART__', $encoded)
[System.IO.File]::WriteAllText((Join-Path $assets 'header.svg'), $svg, [System.Text.UTF8Encoding]::new($false))
