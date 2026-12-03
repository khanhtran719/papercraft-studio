#!/usr/bin/env python3
"""Explicit LucyLab sentence trials and voice listing; no implicit film calls."""
import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
import fcntl
import getpass
import hashlib
import http.client
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile
import termios
import warnings
import wave
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from runtime.audio.production import measure_pcm, voice_key

ENDPOINT = 'https://api.lucylab.io/json-rpc'
DEFAULT_VOICE = 'vobfq29MDccJJPpsVLHZxV'
MODEL = 'lucyV1'
ABBREVIATIONS = re.compile(r'(?:^|\s)(?:TP|PGS|TS|ThS|BS|GS|Mr|Mrs|Ms|Dr|Prof|v\.v|v\.d|etc)\.$', re.I)


class TrialError(Exception):
    def __init__(self, code, message):
        self.code = code
        super().__init__(f'{code}: {message}')


def split_sentences(source):
    """Exact Unicode offsets; punctuation/paragraph heuristic, no rewriting."""
    cues = []
    start = 0
    def emit(end):
        nonlocal start
        left, right = start, end
        while left < right and source[left].isspace():
            left += 1
        while right > left and source[right - 1].isspace():
            right -= 1
        if left < right:
            cues.append({'id': f'c{len(cues) + 1:04d}', 'start': left, 'end': right,
                         'text': source[left:right]})
        start = end
    for match in re.finditer(r'[.!?…]+[”’»\"\u0027)\]}]*(?=\s|$)|\n[ \t\r]*\n', source):
        token = match.group()
        if token == '.' and ABBREVIATIONS.search(source[:match.end()]):
            continue
        remainder = source[match.end():].lstrip()
        if token in ('…', '...') and remainder and remainder[0].islower():
            continue
        emit(match.end())
    emit(len(source))
    return cues


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                    separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def make_plan(source, *, voice_id=DEFAULT_VOICE, speed=1, limit=3, language='vi'):
    if language not in ('vi', 'en'):
        raise TrialError('INPUT', 'Language metadata phải là vi hoặc en.')
    if not isinstance(voice_id, str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,128}', voice_id):
        raise TrialError('INPUT', 'Voice ID không hợp lệ.')
    if type(speed) not in (float, int) or not math.isfinite(speed) or speed <= 0:
        raise TrialError('INPUT', 'Speed phải là số hữu hạn dương.')
    if type(limit) is not int or limit <= 0:
        raise TrialError('INPUT', 'Limit phải là số nguyên dương.')
    sentences = split_sentences(source)
    if not sentences:
        raise TrialError('INPUT', 'Không có câu để đọc.')
    cues = sentences[:limit]
    for cue in cues:
        cue['key'] = voice_key(dict(text=cue['text'], language=language, provider='lucylab',
            voice_id=voice_id, model_version=MODEL, rate=speed, pitch=0,
            processing={'blockVersion': 0}, pronunciation={}, output={'format': 'wav', 'encoding': 'provider-native'}))
    plan = dict(schema='lucylab-trial-v1', endpoint=ENDPOINT, model=MODEL, block_version=0,
                voice_id=voice_id, speed=speed, source_sha256=hashlib.sha256(source.encode()).hexdigest(),
                total_sentences=len(sentences), cues=cues)
    # Keep historical Vietnamese plan/cache identity byte-for-byte compatible.
    # English is explicit cache metadata; the existing provider API autodetects text.
    if language != 'vi':
        plan['language'] = language
    plan['identity'] = digest(plan)
    return plan


def voice_list_request(*, limit=10, page=1):
    if any(type(value) is not int or value <= 0 for value in (limit, page)):
        raise TrialError('INPUT', 'Page và page-size phải là số nguyên dương.')
    return {'method': 'getUserVoices', 'input': {'limit': limit, 'page': page}}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def checked_audio_url(url):
    try:
        parsed = urlsplit(url)
        valid = (isinstance(url, str) and parsed.scheme == 'https' and
                 parsed.hostname == 'pub.ttsapi.app' and parsed.port in (None, 443) and
                 not parsed.username and not parsed.password and not parsed.fragment and
                 parsed.path.startswith('/files/'))
    except (ValueError, TypeError):
        valid = False
    if not valid:
        raise TrialError('UNKNOWN', 'URL audio không khớp CDN trong mẫu; không tự tải hay gọi lại TTS.')
    return url


class LucyClient:
    def __init__(self, token, timeout=45):
        if not token or any(c.isspace() for c in token):
            raise TrialError('AUTH_REQUIRED', 'Cần token hợp lệ; chỉ nhập giá trị, không thêm Bearer.')
        self.token = token
        self.timeout = timeout
        self.opener = build_opener(NoRedirect())

    def _fetch(self, request, *, maximum, synthesis, listing=False):
        code = 'LIST_FAILED' if listing else ('UNKNOWN' if synthesis else 'DOWNLOAD_FAILED')
        try:
            with self.opener.open(request, timeout=self.timeout) as response:
                data = response.read(maximum + 1)
            if len(data) > maximum:
                raise TrialError(code, 'Response quá lớn; đã dừng.')
            return data
        except HTTPError as exc:
            status = exc.code
            kind = 'JSON' if 'json' in exc.headers.get('Content-Type', '') else 'non-JSON'
            exc.close()
            if (synthesis or listing) and status in (401, 403):
                raise TrialError('AUTH_REQUIRED', f'HTTP {status} ({kind}); cần kiểm tra token/quyền hoặc lớp chặn HTTP.') from None
            raise TrialError(code, f'HTTP {status}; không tự retry.') from None
        except (URLError, OSError, http.client.HTTPException):
            raise TrialError(code, 'Lỗi mạng/timeout; không tự retry.') from None

    def list_voices(self, *, limit=10, page=1):
        body = voice_list_request(limit=limit, page=page)
        request = Request(ENDPOINT, data=json.dumps(body).encode(),
                          headers={'Authorization': 'Bearer ' + self.token,
                                   'Content-Type': 'application/json', 'Accept': 'application/json',
                                   'User-Agent': 'PapercraftStudio-VoiceTrial/1.0'}, method='POST')
        raw = self._fetch(request, maximum=1024 * 1024, synthesis=False, listing=True)
        try:
            payload = json.loads(raw)
            if not isinstance(payload, dict) or payload.get('error') is not None:
                raise ValueError()
            result = payload['result']
            # Preserve provider fields: no guessed voice-name/ID schema.
            if not isinstance(result, (dict, list)):
                raise ValueError()
            serialized = json.dumps(result, ensure_ascii=False, allow_nan=False)
            if self.token in serialized:
                raise ValueError()
            return result
        except (ValueError, TypeError, KeyError, UnicodeError, RecursionError):
            raise TrialError('LIST_FAILED', 'Response JSON lỗi/không đúng mẫu; không in nội dung lỗi hay tự retry.') from None

    def synthesize(self, text, voice_id, speed):
        body = {'method': 'tts', 'input': {'text': text, 'userVoiceId': voice_id,
                'speed': speed, 'blockVersion': 0, 'model': MODEL}}
        request = Request(ENDPOINT, data=json.dumps(body, ensure_ascii=False).encode(),
                          headers={'Authorization': 'Bearer ' + self.token,
                                   'Content-Type': 'application/json', 'Accept': 'application/json',
                                   'User-Agent': 'PapercraftStudio-VoiceTrial/1.0'}, method='POST')
        raw = self._fetch(request, maximum=1024 * 1024, synthesis=True)
        try:
            payload = json.loads(raw)
            if not isinstance(payload, dict) or payload.get('error') is not None:
                raise ValueError()
            result = payload['result']
            url = checked_audio_url(result['url'])
            if self.token in url:
                raise ValueError()
            clean = {'url': url}
            for field in ('creditsUsed', 'creditsRemaining'):
                value = result.get(field)
                if type(value) in (int, float) and math.isfinite(value):
                    clean[field] = value
            return clean
        except (ValueError, TypeError, KeyError, UnicodeError):
            raise TrialError('UNKNOWN', 'Response JSON lỗi/không đúng mẫu; không lưu nội dung lỗi hay tự retry.') from None

    def download(self, url):
        # A fresh request: never forward API Authorization to the audio host.
        request = Request(checked_audio_url(url), headers={'Accept': 'audio/wav',
                          'User-Agent': 'PapercraftStudio-VoiceTrial/1.0'}, method='GET')
        return self._fetch(request, maximum=32 * 1024 * 1024, synthesis=False)


@contextmanager
def trial_lock(directory):
    directory = Path(directory)
    directory.mkdir(parents=True, exist_ok=True)
    with (directory / '.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise TrialError('BUSY', 'Thư mục trial đang có tiến trình khác ghi.') from None
        try:
            yield
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)


def save_state(path, state):
    fd, name = tempfile.mkstemp(prefix='.trial-', dir=path.parent)
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as stream:
            json.dump(state, stream, ensure_ascii=False, indent=2, allow_nan=False)
            stream.write('\n')
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(name, path)
    finally:
        if os.path.exists(name):
            os.unlink(name)


def measured(path):
    try:
        return measure_pcm(path)
    except (OSError, ValueError, EOFError, wave.Error):
        raise TrialError('AUDIO_INVALID', 'WAV không phải PCM 16-bit đầy đủ; giữ file để kiểm tra, không gọi lại TTS.') from None


def run_trial(plan, directory, client):
    directory = Path(directory)
    with trial_lock(directory):
        manifest = directory / 'trial.json'
        if manifest.exists():
            state = json.loads(manifest.read_text(encoding='utf-8'))
            if state.get('plan') != plan:
                raise TrialError('STALE', 'Input khác trial hiện có; chọn thư mục khác sau khi kiểm tra nội dung.')
            if len(state.get('cues', [])) != len(plan['cues']):
                raise TrialError('STALE', 'Danh sách cue đã thay đổi.')
        else:
            if any(directory.iterdir()) and set(x.name for x in directory.iterdir()) != {'.lock'}:
                raise TrialError('EXISTS', 'Thư mục có dữ liệu nhưng chưa có trial.json; không ghi đè.')
            state = {'plan': plan, 'started_at': datetime.now(timezone.utc).isoformat(),
                     'cues': [{**cue, 'status': 'PENDING'} for cue in plan['cues']]}
            save_state(manifest, state)
        for expected, cue in zip(plan['cues'], state['cues']):
            if any(cue.get(key) != value for key, value in expected.items()):
                raise TrialError('STALE', 'Nội dung cue không còn khớp plan.')
            audio_path = directory / (expected['id'] + '.wav')
            if cue['status'] == 'COMPLETE':
                if measured(audio_path) != cue.get('audio'):
                    raise TrialError('STALE', 'Audio đã thay đổi; không tự tạo lại.')
                continue
            if cue['status'] in ('REQUESTING', 'UNKNOWN'):
                raise TrialError('UNKNOWN', 'Request trước chưa rõ kết quả; đối chiếu trên LucyLab trước khi làm lại.')
            if cue['status'] in ('PENDING', 'AUTH_REQUIRED'):
                cue['status'] = 'REQUESTING'
                attempt = {'started_at': datetime.now(timezone.utc).isoformat(), 'status': 'REQUESTING'}
                cue.setdefault('attempts', []).append(attempt)
                save_state(manifest, state)
                try:
                    cue['provider_result'] = client.synthesize(cue['text'], plan['voice_id'], plan['speed'])
                except TrialError as exc:
                    cue['status'] = 'AUTH_REQUIRED' if exc.code == 'AUTH_REQUIRED' else 'UNKNOWN'
                    cue['error_code'] = exc.code
                    attempt['status'] = cue['status']
                    save_state(manifest, state)
                    raise
                cue.pop('error_code', None)
                cue['status'] = 'AUDIO_READY'
                attempt['status'] = 'AUDIO_READY'
                save_state(manifest, state)
            if cue['status'] != 'AUDIO_READY':
                raise TrialError('STALE', 'Trạng thái cue không hợp lệ.')
            downloaded = directory / (expected['id'] + '.download.wav')
            if audio_path.exists():
                # Crash between final rename and receipt: inspect the already downloaded file.
                meta = measured(audio_path)
            else:
                if not downloaded.exists():
                    data = client.download(cue['provider_result']['url'])
                    with downloaded.open('xb') as stream:
                        stream.write(data)
                        stream.flush()
                        os.fsync(stream.fileno())
                meta = measured(downloaded)
                downloaded.rename(audio_path)
            cue.update(status='COMPLETE', audio=meta, file=audio_path.name,
                       duration_seconds=meta['samples'] / meta['sample_rate'])
            save_state(manifest, state)
        return state


def hidden_token():
    # macOS canonical terminal input can truncate long JWTs (~1 KiB). Keep
    # echo off and read non-canonically; restore the exact original tty mode.
    fd = sys.stdin.fileno()
    original = termios.tcgetattr(fd)
    mode = termios.tcgetattr(fd)
    mode[3] &= ~(termios.ECHO | termios.ICANON)
    try:
        termios.tcsetattr(fd, termios.TCSAFLUSH, mode)
        with warnings.catch_warnings():
            warnings.simplefilter('error', getpass.GetPassWarning)
            return getpass.getpass('LucyLab token (hidden): ').strip()
    finally:
        termios.tcsetattr(fd, termios.TCSAFLUSH, original)


def read_token():
    token = os.environ.pop('LUCYLAB_TOKEN', '').strip()
    if not token:
        if not sys.stdin.isatty():
            raise TrialError('AUTH_REQUIRED', 'Đặt LUCYLAB_TOKEN hoặc chạy từ terminal để nhập ẩn.')
        token = hidden_token()
    return token


def main(argv=None):
    parser = argparse.ArgumentParser(description='LucyLab: thử từng câu hoặc liệt kê giọng; mặc định dry-run, không gọi API.')
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--input', type=Path, help='Văn bản UTF-8 để đọc, không phải toàn bộ hồ sơ Markdown.')
    source.add_argument('--text', help='Văn bản ngắn; token không được đặt tại đây.')
    source.add_argument('--list-voices', action='store_true', help='Liệt kê một trang giọng của tài khoản.')
    parser.add_argument('--page', type=int, help='Trang giọng, mặc định 1; chỉ dùng với --list-voices.')
    parser.add_argument('--page-size', type=int, help='Số giọng/trang, mặc định 10; chỉ dùng với --list-voices.')
    parser.add_argument('--voice-id', default=DEFAULT_VOICE)
    parser.add_argument('--language', choices=['vi', 'en'], default='vi',
                        help='Ngôn ngữ nội dung/cache; không thêm field chưa được provider hỗ trợ.')
    parser.add_argument('--speed', type=float, default=1)
    parser.add_argument('--limit', type=int, help='Số câu đầu tối đa; mặc định 3.')
    parser.add_argument('--output', type=Path, help='Thư mục riêng; chạy lại cùng input để resume.')
    parser.add_argument('--run', action='store_true', help='Thực sự gọi API, có thể dùng credits.')
    args = parser.parse_args(argv)
    try:
        if args.list_voices:
            if args.limit is not None or args.output is not None or args.voice_id != DEFAULT_VOICE or args.speed != 1 or args.language != 'vi':
                raise TrialError('INPUT', '--list-voices không dùng limit/output/voice-id/speed của TTS.')
            request = voice_list_request(limit=10 if args.page_size is None else args.page_size,
                                         page=1 if args.page is None else args.page)
            if not args.run:
                print(json.dumps(request, ensure_ascii=False, indent=2))
                return 0
            token = read_token()
            result = LucyClient(token).list_voices(**request['input'])
            print(json.dumps({'result': result}, ensure_ascii=False, indent=2, allow_nan=False))
            return 0
        if args.page is not None or args.page_size is not None:
            raise TrialError('INPUT', '--page/--page-size chỉ dùng với --list-voices.')
        if args.input:
            # newline='' keeps original CRLF offsets and source digest.
            with args.input.open(encoding='utf-8', newline='') as stream:
                text = stream.read()
        else:
            text = args.text
        plan = make_plan(text, voice_id=args.voice_id, speed=args.speed, limit=3 if args.limit is None else args.limit, language=args.language)
        if not args.run:
            print(json.dumps(plan, ensure_ascii=False, indent=2))
            return 0
        if args.output is None:
            raise TrialError('INPUT', '--run cần --output là thư mục trial riêng.')
        token = read_token()
        result = run_trial(plan, args.output, LucyClient(token))
        for cue in result['cues']:
            print(f'{cue["id"]}: {cue["duration_seconds"]:.3f}s → {(args.output / cue["file"]).resolve()}')
        print(f'Manifest: {(args.output / "trial.json").resolve()}')
        return 0
    except TrialError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    except (OSError, ValueError, getpass.GetPassWarning):
        print('LOCAL_ERROR: Không đọc/ghi được dữ liệu hoặc không nhập token ẩn được.', file=sys.stderr)
        return 2
    except (KeyboardInterrupt, EOFError):
        print('STOPPED: Đã dừng; kiểm tra trial.json trước khi thử lại.', file=sys.stderr)
        return 130


if __name__ == '__main__':
    sys.exit(main())
