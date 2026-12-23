"""Reproduce the 23 added CC BY music encodings (run in the project root).

The manifest records the individually checked source track pages, exact
download URLs, license links, and measured media cue points. Existing music
assets are intentionally preserved. No original recording is committed.
"""
import concurrent.futures
import json
import pathlib
import subprocess
import tempfile
manifest=json.loads(pathlib.Path('art/soundtrack-sources.json').read_text())
def import_track(track):
    if track.get('existing'):return
    output=pathlib.Path('dist/audio')/track['src']
    with tempfile.TemporaryDirectory() as work:
        source=pathlib.Path(work)/'original.mp3'
        subprocess.run(['curl','-fsSL','--retry','2','--max-time','60',
                        track['download'],'-o',str(source)],check=True)
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(source),
                        '-af','loudnorm=I=-21:TP=-2:LRA=11','-ar','32000',
                        '-ac','2','-c:a','libmp3lame','-b:a','64k',
                        '-map_metadata','-1',str(output)],check=True)
        duration=float(subprocess.check_output(['ffprobe','-v','error',
            '-show_entries','format=duration','-of','csv=p=0',str(output)]))
        if abs(duration-track['duration'])>.1:
            raise ValueError(f"Duration mismatch for {track['title']}: {duration}")
        print(track['title'],round(duration,2),track['license'])
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(import_track,manifest))
