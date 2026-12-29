#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
df -k "$HOME" | tail -1
mkdir -p cache
swiftc -module-cache-path cache/modules -O Film.swift -o cache/kalan
raw=(-nostdin -v error -f rawvideo -pix_fmt bgra -video_size 1920x1080 -r 30 -i -)
if [[ ${1:-} == preview ]]; then
 cache/kalan 1.3 3.3 5 6.3 7.5 8.6 9.7 11.5 13.45 14.8 16.1 18.6 | ffmpeg "${raw[@]}" -vf 'scale=448:252,tile=3x4' -q:v 2 -frames:v 1 -y cache/preview.jpg
 exit
fi
cache/kalan 1.3 | ffmpeg "${raw[@]}" -q:v 2 -frames:v 1 -y kapak.jpg
cache/kalan | ffmpeg "${raw[@]}" -filter:v 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p' -c:v libx264 -threads 3 -preset fast -crf 16 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -map_metadata -1 -metadata title="Kalan · 100 sipariş geldi. Hangileri gerçekten kâr getirdi?" -metadata artist="MaydaLabs" -n film.mp4
ffmpeg -nostdin -v error -i film.mp4 -vf "select='eq(n,39)+eq(n,99)+eq(n,150)+eq(n,189)+eq(n,225)+eq(n,258)+eq(n,291)+eq(n,345)+eq(n,403)+eq(n,444)+eq(n,483)+eq(n,558)',scale=448:252,tile=3x4" -frames:v 1 -q:v 2 -n contact.jpg
