import io
import json
import unittest
from contextlib import redirect_stdout, redirect_stderr
from unittest.mock import patch
from urllib.error import HTTPError, URLError

from scripts import lucylab_voice as voice

TOKEN = 'fixture-list-secret'


class VoiceListTests(unittest.TestCase):
    def test_request_matches_user_contract_and_preserves_result_shape(self):
        for result in ([], {'voices': [], 'total': 0}, [{'id': 'sample', 'name': 'Mẫu'}],
                       {'page': 1, 'limit': 10, 'total': 0, 'offset': 0, 'hasNext': False,
                        'items': [], 'cursor': 'b2Zmc2V0Oi8vMTA='}):
            client = voice.LucyClient(TOKEN)
            with patch.object(client.opener, 'open', return_value=io.BytesIO(
                    json.dumps({'result': result}).encode())) as call:
                self.assertEqual(client.list_voices(limit=10, page=1), result)
            request = call.call_args.args[0]
            self.assertEqual(request.full_url, 'https://api.lucylab.io/json-rpc')
            self.assertEqual(request.get_method(), 'POST')
            self.assertEqual(json.loads(request.data), {
                'method': 'getUserVoices', 'input': {'limit': 10, 'page': 1}})
            self.assertEqual(request.get_header('Authorization'), 'Bearer ' + TOKEN)
            self.assertEqual(request.get_header('Content-type'), 'application/json')
            self.assertEqual(call.call_count, 1)

    def test_pagination_and_invalid_values_fail_before_network(self):
        client = voice.LucyClient(TOKEN)
        with patch.object(client.opener, 'open') as call:
            for field in ('limit', 'page'):
                for value in (0, -1, True, 1.5, '2', None):
                    with self.subTest(field=field, value=value), self.assertRaises(voice.TrialError) as caught:
                        client.list_voices(**{field: value})
                    self.assertEqual(caught.exception.code, 'INPUT')
            call.assert_not_called()
        with patch.object(client.opener, 'open', return_value=io.BytesIO(b'{"result": []}')) as call:
            client.list_voices(limit=1, page=3)
        self.assertEqual(json.loads(call.call_args.args[0].data)['input'], {'limit': 1, 'page': 3})

    def test_errors_auth_and_response_bounds_are_redacted_without_retry(self):
        for status in (401, 403, 429, 500, 307):
            client = voice.LucyClient(TOKEN)
            error = HTTPError(voice.ENDPOINT, status, TOKEN, {}, io.BytesIO(TOKEN.encode()))
            with patch.object(client.opener, 'open', side_effect=error) as call:
                with self.assertRaises(voice.TrialError) as caught:
                    client.list_voices()
                self.assertEqual(caught.exception.code, 'AUTH_REQUIRED' if status in (401, 403) else 'LIST_FAILED')
                self.assertNotIn(TOKEN, str(caught.exception))
                self.assertEqual(call.call_count, 1)
        for error in (URLError(TOKEN), TimeoutError(TOKEN)):
            client = voice.LucyClient(TOKEN)
            with patch.object(client.opener, 'open', side_effect=error) as call:
                with self.assertRaises(voice.TrialError) as caught:
                    client.list_voices()
                self.assertEqual(caught.exception.code, 'LIST_FAILED')
                self.assertNotIn(TOKEN, str(caught.exception))
                self.assertEqual(call.call_count, 1)
        client = voice.LucyClient(TOKEN)
        for raw in (b'invalid', b'{}', b'{"result":null}', b'{"result":3}',
                    b'{"result":[],"error":{"message":"secret"}}',
                    json.dumps({'result': {'nested': [TOKEN]}}).encode(),
                    b'{"result":{"n": NaN}}', b'x' * (1024 * 1024 + 1)):
            with self.subTest(size=len(raw)), patch.object(client.opener, 'open', return_value=io.BytesIO(raw)):
                with self.assertRaises(voice.TrialError) as caught:
                    client.list_voices()
                self.assertEqual(caught.exception.code, 'LIST_FAILED')
                self.assertNotIn(TOKEN, str(caught.exception))

    def test_cli_listing_dry_run_and_pagination_do_not_need_token(self):
        for flags, expected in (([], {'limit': 10, 'page': 1}),
                                (['--page-size', '2', '--page', '3'], {'limit': 2, 'page': 3})):
            with patch.object(voice, 'LucyClient') as client, redirect_stdout(io.StringIO()) as out:
                self.assertEqual(voice.main(['--list-voices', *flags]), 0)
                self.assertEqual(json.loads(out.getvalue()), {'method': 'getUserVoices', 'input': expected})
                client.assert_not_called()

    def test_cli_live_lists_one_page_without_synthesis_or_output_directory(self):
        with patch.dict(voice.os.environ, {'LUCYLAB_TOKEN': TOKEN}), patch.object(voice, 'LucyClient') as client:
            client.return_value.list_voices.return_value = {'items': []}
            with redirect_stdout(io.StringIO()) as out:
                self.assertEqual(voice.main(['--list-voices', '--page', '2', '--run']), 0)
            client.assert_called_once_with(TOKEN)
            client.return_value.list_voices.assert_called_once_with(limit=10, page=2)
            client.return_value.synthesize.assert_not_called()
            self.assertEqual(json.loads(out.getvalue()), {'result': {'items': []}})
            self.assertNotIn(TOKEN, out.getvalue())

    def test_cli_rejects_mixed_modes_and_bad_pagination(self):
        for flags in (['--list-voices', '--limit', '2'], ['--list-voices', '--output', '/tmp/no-write'],
                      ['--list-voices', '--voice-id', 'other'], ['--list-voices', '--speed', '.9'],
                      ['--list-voices', '--page', '0'], ['--list-voices', '--page-size', '-2'],
                      ['--text', 'Câu.', '--page', '2']):
            with self.subTest(flags=flags), patch.object(voice, 'LucyClient') as client, redirect_stderr(io.StringIO()):
                self.assertEqual(voice.main(flags), 2)
                client.assert_not_called()


if __name__ == '__main__':
    unittest.main()
