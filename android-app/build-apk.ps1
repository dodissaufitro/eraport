$ErrorActionPreference = "Stop"

$jdk = "C:\Program Files\Java\jdk-17\bin"
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$platform = "$sdk\platforms\android-35\android.jar"
$buildTools = "$sdk\build-tools\35.0.0"
$proj = "c:\laragon\www\eraport\android-app"
$build = "$proj\build"

Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $build
New-Item -ItemType Directory -Force -Path "$build\gen", "$build\obj", "$build\dex", "$build\res-compiled" | Out-Null

# Ensure launcher icon exists as PNG from logo-mahad.png
Add-Type -AssemblyName System.Drawing
$iconDir = "$proj\res\mipmap-xxhdpi"
New-Item -ItemType Directory -Force -Path $iconDir | Out-Null
$srcImg = [System.Drawing.Image]::FromFile("c:\laragon\www\eraport\public\images\logo-mahad.png")
$bmp = New-Object System.Drawing.Bitmap(144, 144)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($srcImg, 0, 0, 144, 144)
$bmp.Save("$iconDir\ic_launcher.png", [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $srcImg.Dispose()

# 1. Compile resources with aapt2
& "$buildTools\aapt2.exe" compile --dir "$proj\res" -o "$build\res-compiled\res.zip"

# 2. Link resources & generate R.java
& "$buildTools\aapt2.exe" link `
    -I $platform `
    --manifest "$proj\AndroidManifest.xml" `
    --java "$build\gen" `
    -o "$build\unaligned.apk" `
    "$build\res-compiled\res.zip"

# 3. Compile Java sources
$javaFiles = @(
    "$build\gen\com\eraport\mahad\R.java",
    "$proj\src\com\eraport\mahad\MainActivity.java"
)
& "$jdk\javac.exe" -source 1.8 -target 1.8 -classpath $platform -d "$build\obj" $javaFiles

# 4. Convert .class to classes.dex using d8
$classFiles = Get-ChildItem -Path "$build\obj" -Filter "*.class" -Recurse | ForEach-Object { $_.FullName }
& "$buildTools\d8.bat" --lib $platform --output "$build\dex" $classFiles

# 5. Add classes.dex into APK using JDK jar
& "$jdk\jar.exe" uvf "$build\unaligned.apk" -C "$build\dex" classes.dex

# 6. Align APK
& "$buildTools\zipalign.exe" -f 4 "$build\unaligned.apk" "$build\aligned.apk"

# 7. Generate release keystore if missing
$keystore = "$proj\eraport-release.keystore"
if (-not (Test-Path $keystore)) {
    & "$jdk\keytool.exe" -genkeypair -v -keystore $keystore -alias eraport -keyalg RSA -keysize 2048 -validity 10000 -storepass eraport123 -keypass eraport123 -dname "CN=E-Rapor Mahad, OU=IT, O=Mahad Shahibul Quran wa Sunnah, L=Jakarta, C=ID"
}

# 8. Sign APK
$outDir = "c:\laragon\www\eraport\public\downloads"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$finalApk = "$outDir\eraport-mahad.apk"
& "$buildTools\apksigner.bat" sign --ks $keystore --ks-pass pass:eraport123 --key-pass pass:eraport123 --out $finalApk "$build\aligned.apk"

Write-Output "APK_BUILT=$finalApk"
(Get-Item $finalApk).Length
