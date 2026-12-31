# Bundles lib/, src/ and the two .md documents into one standalone index.html (no server or network needed)
$root = $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false
$worker = 'lib/three.min.js','src/core.js','src/creature.js','src/sculpt.js','src/avatar.js','src/cast.js'
$files = $worker + @('src/hero.js','src/hands.js','src/figure.js','src/closet.js','src/hair.js','src/people.js','src/wear.js','src/layout.js','src/ground.js','src/world.js','src/kit.js','src/night.js','src/nav.js','src/items.js','src/gear.js','src/bass.js','src/talk.js','src/state.js','src/audio.js','src/emoji.js','src/ui.js','src/campus.js','src/interior.js','src/grand.js','src/office.js','src/interview.js','src/rooms.js','src/main.js','src/dance.js','src/dance2.js','src/work.js','src/farm.js','src/pets.js','src/shop.js','src/needs.js','src/zones.js','src/roof.js','src/days.js','src/talk_new.js','src/stories.js','src/love.js','src/festival.js','src/grip.js','src/friends.js','src/zoo.js','src/mess.js','src/juyeon.js','src/cloud.js','src/net.js','src/spots.js','src/chores.js','src/shows.js','src/paint.js','src/share.js','src/cine.js','src/tale.js','src/sports.js','src/cheer.js','src/tale_day.js','src/theft.js','src/casting.js','src/tale_dongs.js','src/bond.js','src/touch.js','src/admin.js','src/story.js','src/dev.js')
$parts = foreach ($f in $files) { $p = Join-Path $root $f; if (Test-Path -LiteralPath $p) { $tag = if ($worker -contains $f) { '<script data-w>' } else { '<script>' }; $tag + "`n" + [IO.File]::ReadAllText($p, $utf8) + "`n</script>" } }
$html = [IO.File]::ReadAllText((Join-Path $root 'src/index.html'), $utf8)
foreach ($m in [regex]::Matches($html, '<!--MD:(.+?)-->')) { $md = [IO.File]::ReadAllText((Join-Path $root $m.Groups[1].Value), $utf8).Replace('</script', '<\/script'); $html = $html.Replace($m.Value, "`n" + $md + "`n") }
# Small item pictures in src/pics become data: links (PICS.superCarrot etc.)
$pics = foreach ($p in Get-ChildItem -LiteralPath (Join-Path $root 'src/pics') -Filter *.jpg | Sort-Object Name) { "$($p.BaseName): 'data:image/jpeg;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes($p.FullName)))'" }
$pics = @($pics) + "emoji: 'data:image/webp;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root 'src/emoji.webp'))))'"
# Characters baked from the sheets: src/figs/<id>.json (cross-sections) + <id>.webp (surface picture)
$figs = foreach ($p in Get-ChildItem -LiteralPath (Join-Path $root 'src/figs') -Filter *.json | Sort-Object Name) { $j = [IO.File]::ReadAllText($p.FullName, $utf8); "$($p.BaseName): " + $j.Substring(0, $j.Length - 1) + ",""img"":""data:image/webp;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes(($p.FullName -replace 'json$', 'webp'))))""}" }
$parts = @("<script>`nwindow.FIG = { $($figs -join ",`n") };`n</script>") + $parts
$parts = @("<script>`nconst PICS = { $($pics -join ",`n") };`n</script>") + $parts
$html = $html.Replace('%TITLEFONT%', [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root 'src/title-font.woff2'))))
$html = $html.Replace('%FAVICON%', 'data:image/png;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root 'src/favicon.png'))))
$html = $html.Replace('<!--SCRIPTS-->', ($parts -join "`n"))
[IO.File]::WriteAllText((Join-Path $root 'index.html'), $html, $utf8)
"index.html: {0:N0} KB" -f ((Get-Item -LiteralPath (Join-Path $root 'index.html')).Length / 1KB)
