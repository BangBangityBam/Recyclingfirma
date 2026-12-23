"""Run independent suites in fresh processes to avoid accumulated VM state.
Each scenario is executed on the exact current source and built asset version.
"""
from pathlib import Path
import re, subprocess, sys, time, concurrent.futures
root=Path(__file__).resolve().parent.parent
tests=[p.name for p in (root/'tests').glob('*.test.cjs') if p.name!='game.test.cjs']
flags=re.findall(r"^ if\(process\.argv\[2\]==='(--[^']+)'\)\{",(root/'tests/game.test.cjs').read_text(),re.M)
# --pace is a long optional economy measurement, not a finite targeted assertion suite.
steps=[([f'tests/{p}'],p) for p in sorted(tests)]
steps.extend((['tests/game.test.cjs',x],x) for x in dict.fromkeys(flags) if x!='--pace')
if '--quick' in sys.argv or '--remaining' in sys.argv:
    wanted={'--performance-panel','--playtest-qa','--frame-timing','--press-delay','--robot-traffic','--robot-pickup-route','--late-economy','--crafting','--v100-tools','--atmosphere','--helper-detour','--pointer-lock-resume','--audio-lifecycle','--walking-contact','--two-hand-carry','--station-approach','--sorter-queue','--claw-contact','--vehicle-cameras','--hall-controls','--soundtrack-settings'}
    def quick(s): return not s[1].startswith('--') or s[1] in wanted or 'timing' in s[1] or 'frame' in s[1]
    steps=[s for s in steps if quick(s)!=('--remaining' in sys.argv)]
def run(step):
    cmd,label=step;t=time.monotonic()
    try:
        r=subprocess.run(['node',*cmd],cwd=root,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=600)
        return label,r.returncode,time.monotonic()-t,r.stdout
    except subprocess.TimeoutExpired as e:
        return label,124,time.monotonic()-t,str(e.stdout or '')
failed=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    for future in concurrent.futures.as_completed([pool.submit(run,s) for s in steps]):
        label,status,elapsed,out=future.result()
        print(f'{"PASS" if status==0 else "FAIL"} {label} ({elapsed:.2f} s)',flush=True)
        if status:
            failed.append(label); print(out[-5000:],flush=True)
        else:
            print(out[-1000:].strip(),flush=True)
print(f'{len(steps)-len(failed)}/{len(steps)} suites successful; failures={failed}',flush=True)
sys.exit(bool(failed))
