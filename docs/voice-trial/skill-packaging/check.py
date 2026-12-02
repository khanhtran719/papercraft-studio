"""Static packaging checks; no network, TTS or agent invocation."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tomllib

ROOT = Path(__file__).resolve().parents[3]
skill = ROOT / '.agents/skills/narrative-voice'
front = re.match(r'\A---\n(.*?)\n---', (skill/'SKILL.md').read_text(), re.S).group(1)
parsed = json.loads(subprocess.check_output(['ruby','-ryaml','-rjson','-e',
    'puts JSON.generate(YAML.safe_load(STDIN.read))'], input=front.encode()))
assert parsed['name'] == 'narrative-voice' and set(parsed) == {'name','description'}
assert 0 < len(parsed['description']) < 1024
ui = json.loads(subprocess.check_output(['ruby','-ryaml','-rjson','-e',
    'puts JSON.generate(YAML.safe_load(File.read(ARGV[0])))', str(skill/'agents/openai.yaml')]))
assert 25 <= len(ui['interface']['short_description']) <= 64
assert '$narrative-voice' in ui['interface']['default_prompt']
assert ui.get('policy',{}).get('allow_implicit_invocation',True)
for path in (ROOT/'.codex').rglob('*.toml'):
    tomllib.loads(path.read_text())
docs = ['.agents/skills/narrative-voice/SKILL.md',
        '.agents/skills/script-to-papercraft-film/SKILL.md',
        '.agents/skills/script-to-papercraft-film/references/narration-and-audio.md',
        'profiles/channels/narrative/voice-selection.md','profiles/channels/narrative/creative-bible.md',
        'studio/skill-registry.md','studio/agent-skill-matrix.md','docs/phase-02/README.md',
        'docs/voice-trial/README.md','README.md']
for relative in docs:
    path = ROOT/relative
    for target in re.findall(r'\[[^\]]+\]\(([^)]+)\)', path.read_text()):
        if '://' in target or target.startswith('#'):
            continue
        assert (path.parent/target.split('#')[0]).exists(), (relative,target)
print('PASS skill YAML, metadata, project TOML and routing links (static only)')
unchanged = {
    'profiles/channels/kids-animation/profile.json':'67cea96681b29ce4545fab46bf6c1f1010598c19cc5ba69ec287d07821d8e77d',
    'profiles/studio.json':'1b037543230cdb2a4e4063845ed96193170b4091410b22e6328288b21f8b1afc',
    'scripts/lucylab_voice.py':'77d5da9569bdd8bec81366c0923dddef2b9ca6d02b5d4291ef579cadff8cb4bf',
    'films/validation-retail/runtime-pilot/effective-profile.json':'fca86504e118d289facdb91d9390cda5d799c5f1854bf325ff0cdf11dd2378ca',
    'films/nguoi-viet-phan-tiep-theo/runtime-pilot/effective-profile.json':'6b92d472f60fce9203ce9335d3618ca05bbab817c86835373a512f255be88504'}
for path, digest in unchanged.items():
    assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest() == digest, path
print('PASS preserved Kids, studio defaults, LucyLab CLI and frozen pilot profiles')
