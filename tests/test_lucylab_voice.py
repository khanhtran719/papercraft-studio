import io
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import pty
import select
import subprocess
import sys
import tempfile
import threading
import unittest
import wave
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from urllib.request import Request

from scripts import lucylab_voice as voice

ROOT = Path(__file__).resolve().parents[1]
TOKEN = 'fixture-secret-only'
URL = 'https://pub.ttsapi.app/files/fixture.wav'


def wav_bytes():
    data = io.BytesIO()
    with wave.open(data, 'wb') as stream:
        stream.setparams((1, 2, 24000, 0, 'NONE', 'not compressed'))
        stream.writeframes(b'\x01\x00' * 12000)
    return data.getvalue()


class VoiceTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.out = Path(self.tmp.name) / 'trial'
        self.plan = voice.make_plan('Một câu. Câu thứ hai!', limit=2)

    def test_sentence_order_quotes_decimal_and_source_offsets(self):
        source = '  TS. An ở TP. HCM mua 1.5 lít.\n“Đúng không? Tôi hỏi thôi!”\n\nAn im lặng… rồi đáp: “Ừ.”  '
        cues = voice.split_sentences(source)
        self.assertEqual([c['text'] for c in cues], [
            'TS. An ở TP. HCM mua 1.5 lít.', '“Đúng không?', 'Tôi hỏi thôi!”',
            'An im lặng… rồi đáp: “Ừ.”'])
        previous = 0
        for cue in cues:
            self.assertFalse(source[previous:cue['start']].strip())
            self.assertEqual(source[cue['start']:cue['end']], cue['text'])
            previous = cue['end']
        self.assertFalse(source[previous:].strip())

    def test_abbreviations_paragraphs_and_no_comma_split(self):
        self.assertEqual([x['text'] for x in voice.split_sentences(
            'PGS. TS. Lan dùng v.v. trong ghi chú, vẫn cùng câu.\n\nĐoạn chưa có dấu')],
            ['PGS. TS. Lan dùng v.v. trong ghi chú, vẫn cùng câu.', 'Đoạn chưa có dấu'])
        self.assertEqual(voice.split_sentences(' \n\t'), [])

    def test_plan_identity_and_invalid_settings(self):
        original = self.plan['identity']
        for kwargs in ({'speed': .9}, {'voice_id': 'other'}, {'limit': 1}):
            self.assertNotEqual(voice.make_plan('Một câu. Câu thứ hai!', **kwargs)['identity'], original)
        for kwargs in ({'speed': float('nan')}, {'speed': 0}, {'limit': 0}, {'voice_id': ''}):
            with self.subTest(kwargs=kwargs), self.assertRaises(voice.TrialError):
                voice.make_plan('Câu.', **kwargs)

    def test_exact_screenshot_payload_and_cdn_has_no_authorization(self):
        requests = []
        def fake_open(request, timeout):
            requests.append(request)
            if request.get_method() == 'POST':
                return io.BytesIO(json.dumps({'result': {'url': URL, 'creditsUsed': 0, 'creditsRemaining': 84}}).encode())
            return io.BytesIO(wav_bytes())
        client = voice.LucyClient(TOKEN)
        with patch.object(client.opener, 'open', side_effect=fake_open):
            result = client.synthesize('Một câu.', voice.DEFAULT_VOICE, 1)
            audio = client.download(result['url'])
        self.assertEqual(json.loads(requests[0].data), {'method': 'tts', 'input': {
            'text': 'Một câu.', 'userVoiceId': 'vobfq29MDccJJPpsVLHZxV', 'speed': 1,
            'blockVersion': 0, 'model': 'lucyV1'}})
        self.assertEqual(requests[0].get_header('Authorization'), 'Bearer ' + TOKEN)
        self.assertEqual(requests[0].get_header('User-agent'), 'PapercraftStudio-VoiceTrial/1.0')
        self.assertIsNone(requests[1].get_header('Authorization'))
        self.assertEqual(audio, wav_bytes())

    def test_network_errors_are_redacted_and_auth_distinguished(self):
        for error, code in [(HTTPError(voice.ENDPOINT, 401, TOKEN, {}, io.BytesIO(TOKEN.encode())), 'AUTH_REQUIRED'),
                            (URLError(TOKEN), 'UNKNOWN'), (TimeoutError(TOKEN), 'UNKNOWN')]:
            client = voice.LucyClient(TOKEN)
            with patch.object(client.opener, 'open', side_effect=error) as request:
                with self.assertRaises(voice.TrialError) as caught:
                    client.synthesize('Câu.', voice.DEFAULT_VOICE, 1)
                self.assertEqual(caught.exception.code, code)
                self.assertNotIn(TOKEN, str(caught.exception))
                self.assertEqual(request.call_count, 1)

    def test_untrusted_url_and_redirect_are_rejected(self):
        for url in ['http://pub.ttsapi.app/files/a.wav', 'https://evil.test/a.wav',
                    'https://pub.ttsapi.app.evil.test/files/a.wav', 'https://u:p@pub.ttsapi.app/files/a.wav']:
            with self.assertRaises(voice.TrialError):
                voice.checked_audio_url(url)
        self.assertIsNone(voice.NoRedirect().redirect_request(None, None, 302, '', {}, 'https://evil.test'))

    def test_real_http_redirect_does_not_forward_credential_or_repost(self):
        seen = []
        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                self.read_body()
                self.send_response(307)
                self.send_header('Location', '/redirect-target')
                self.end_headers()
            def do_GET(self):
                self.read_body()
                self.send_response(200)
                self.end_headers()
            def read_body(self):
                seen.append((self.command, self.path))
                self.rfile.read(int(self.headers.get('Content-Length', 0)))
            def log_message(self, *args):
                pass
        with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                req = Request(f'http://127.0.0.1:{server.server_port}/tts', data=b'{}',
                              headers={'Authorization': 'Bearer ' + TOKEN})
                with self.assertRaises(voice.TrialError):
                    voice.LucyClient(TOKEN)._fetch(req, maximum=1024, synthesis=True)
                self.assertEqual(seen, [('POST', '/tts')])
            finally:
                server.shutdown()
                thread.join()

    def test_json_errors_and_untrusted_response_are_not_saved(self):
        client = voice.LucyClient(TOKEN)
        for response in [b'invalid', json.dumps({'error': {'message': TOKEN}}).encode(),
                         json.dumps({'result': {'url': 'https://evil.test/' + TOKEN}}).encode()]:
            with patch.object(client.opener, 'open', return_value=io.BytesIO(response)):
                with self.assertRaises(voice.TrialError) as caught:
                    client.synthesize('Câu.', voice.DEFAULT_VOICE, 1)
                self.assertNotIn(TOKEN, str(caught.exception))

    def client(self):
        from unittest.mock import Mock
        client = Mock()
        client.synthesize.return_value = {'url': URL, 'creditsUsed': 0, 'creditsRemaining': 84}
        client.download.return_value = wav_bytes()
        return client

    def test_measured_audio_resume_and_changed_input_rejected(self):
        client = self.client()
        result = voice.run_trial(self.plan, self.out, client)
        self.assertEqual([c['audio']['samples'] for c in result['cues']], [12000, 12000])
        self.assertEqual([c['duration_seconds'] for c in result['cues']], [.5, .5])
        self.assertEqual(client.synthesize.call_count, 2)
        voice.run_trial(self.plan, self.out, client)
        self.assertEqual(client.synthesize.call_count, 2)
        with self.assertRaises(voice.TrialError):
            voice.run_trial(voice.make_plan('Lời khác.'), self.out, client)
        with (self.out / 'c0001.wav').open('ab') as stream:
            stream.write(b'changed')
        with self.assertRaises(voice.TrialError):
            voice.run_trial(self.plan, self.out, client)
        self.assertNotIn(TOKEN, (self.out / 'trial.json').read_text())

    def test_timeout_blocks_resume_without_second_post(self):
        client = self.client()
        client.synthesize.side_effect = voice.TrialError('UNKNOWN', 'Kết quả chưa rõ.')
        for _ in range(2):
            with self.assertRaises(voice.TrialError):
                voice.run_trial(self.plan, self.out, client)
        self.assertEqual(client.synthesize.call_count, 1)
        self.assertEqual(json.loads((self.out / 'trial.json').read_text())['cues'][0]['status'], 'UNKNOWN')

    def test_download_failure_resumes_without_new_synthesis(self):
        client = self.client()
        client.download.side_effect = [voice.TrialError('DOWNLOAD_FAILED', 'Không tải được.'), wav_bytes(), wav_bytes()]
        with self.assertRaises(voice.TrialError):
            voice.run_trial(self.plan, self.out, client)
        self.assertEqual(client.synthesize.call_count, 1)
        voice.run_trial(self.plan, self.out, client)
        self.assertEqual(client.synthesize.call_count, 2)

    def test_auth_rejection_can_resume_and_preserves_attempts(self):
        client = self.client()
        client.synthesize.side_effect = voice.TrialError('AUTH_REQUIRED', 'HTTP 401')
        with self.assertRaises(voice.TrialError):
            voice.run_trial(self.plan, self.out, client)
        client.synthesize.side_effect = None
        result = voice.run_trial(self.plan, self.out, client)
        self.assertEqual([a['status'] for a in result['cues'][0]['attempts']],
                         ['AUTH_REQUIRED', 'AUDIO_READY'])
        self.assertEqual(client.synthesize.call_count, 3)

    def test_interrupted_request_and_existing_files_fail_closed(self):
        client = self.client()
        client.synthesize.side_effect = KeyboardInterrupt()
        with self.assertRaises(KeyboardInterrupt):
            voice.run_trial(self.plan, self.out, client)
        with self.assertRaises(voice.TrialError):
            voice.run_trial(self.plan, self.out, client)
        self.assertEqual(client.synthesize.call_count, 1)
        other = self.out.parent / 'existing'
        other.mkdir()
        (other / 'c0001.wav').write_bytes(wav_bytes())
        with self.assertRaises(voice.TrialError):
            voice.run_trial(self.plan, other, client)

    def test_invalid_audio_is_kept_and_not_submitted_again(self):
        client = self.client()
        client.download.return_value = b'not audio'
        for _ in range(2):
            with self.assertRaises(voice.TrialError):
                voice.run_trial(self.plan, self.out, client)
        self.assertEqual(client.synthesize.call_count, 1)
        self.assertEqual(client.download.call_count, 1)
        self.assertEqual((self.out / 'c0001.download.wav').read_bytes(), b'not audio')

    def test_directory_lock_excludes_another_process(self):
        with voice.trial_lock(self.out):
            result = subprocess.run([sys.executable, '-c',
                'from scripts.lucylab_voice import trial_lock; import sys\nwith trial_lock(sys.argv[1]): pass',
                str(self.out)], cwd=ROOT, capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('BUSY', result.stderr)

    def test_cli_plan_needs_no_token_or_output_directory(self):
        result = subprocess.run([sys.executable, str(ROOT / 'scripts/lucylab_voice.py'),
            '--text', 'Một. Hai. Ba. Bốn.'], capture_output=True, text=True, cwd=self.tmp.name)
        self.assertEqual(result.returncode, 0, result.stderr)
        plan = json.loads(result.stdout)
        self.assertEqual(len(plan['cues']), 3)
        self.assertEqual(plan['total_sentences'], 4)
        self.assertFalse(self.out.exists())

    def test_long_token_prompt_never_echoes_or_truncates(self):
        master, slave = pty.openpty()
        process = subprocess.Popen([sys.executable, '-c',
            'from scripts.lucylab_voice import hidden_token; print("LENGTH", len(hidden_token()))'],
            cwd=ROOT, stdin=slave, stdout=slave, stderr=slave, start_new_session=True)
        try:
            output = b''
            while b'(hidden): ' not in output:
                self.assertTrue(select.select([master], [], [], 5)[0], 'prompt timeout')
                output += os.read(master, 8192)
            os.write(master, b'z' * 3000 + b'\n')
            while b'LENGTH 3000' not in output:
                self.assertTrue(select.select([master], [], [], 5)[0], 'read timeout')
                output += os.read(master, 8192)
            self.assertEqual(process.wait(timeout=5), 0)
            self.assertNotIn(b'zzzz', output)
        finally:
            if process.poll() is None:
                process.kill()
                process.wait()
            os.close(master)
            os.close(slave)


if __name__ == '__main__':
    unittest.main()
