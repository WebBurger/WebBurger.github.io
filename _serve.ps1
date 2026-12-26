$root = "C:\Users\Никита\Documents\Проект по умолчанию\FinPokras"
$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:8765/"
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Output "LISTENING"
for ($i=0; $i -lt 30; $i++) {
  $contextTask = $listener.GetContextAsync()
  if (-not $contextTask.Wait(10000)) { break }
  $ctx = $contextTask.Result
  $req = $ctx.Request
  $res = $ctx.Response
  $path = [Uri]::UnescapeDataString($req.Url.AbsolutePath.TrimStart('/'))
  if ([string]::IsNullOrWhiteSpace($path)) { $path = 'index.html' }
  $full = Join-Path $root $path
  if (Test-Path $full -PathType Leaf) {
    $bytes = [System.IO.File]::ReadAllBytes($full)
    $ext = [System.IO.Path]::GetExtension($full).ToLower()
    $mime = switch ($ext) {
      '.html' {'text/html; charset=utf-8'}
      '.css'  {'text/css; charset=utf-8'}
      '.js'   {'application/javascript; charset=utf-8'}
      '.png'  {'image/png'}
      '.jpg'  {'image/jpeg'}
      '.jpeg' {'image/jpeg'}
      '.svg'  {'image/svg+xml'}
      '.webp' {'image/webp'}
      default {'application/octet-stream'}
    }
    $res.ContentType = $mime
    $res.OutputStream.Write($bytes,0,$bytes.Length)
  } else {
    $res.StatusCode = 404
    $bytes = [System.Text.Encoding]::UTF8.GetBytes('not found')
    $res.OutputStream.Write($bytes,0,$bytes.Length)
  }
  $res.OutputStream.Close()
}
$listener.Stop()
