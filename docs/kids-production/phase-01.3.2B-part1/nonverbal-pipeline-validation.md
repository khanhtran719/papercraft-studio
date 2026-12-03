# Nonverbal delivery

PASS cho delivery kỹ thuật trong scope đã kiểm. Actual HEAD khi nhận task là `02e1e0c`, đã có optional-subtitle support từ công việc trước; task này không sửa shared runtime. Truyền `subtitle=None`, timeline cues rỗng, metadata audio English. Không tạo SRT, narration hoặc overlay giả. Voice/music stems im lặng là đầu vào mixer hiện có, không được gọi là nội dung giọng đọc.

Fixture `films/exp-av01-part1/check_delivery.py` dùng video testsrc 1 giây và chính procedural ambience/SFX cục bộ. Sáu test qua real FFmpeg boundary: nonverbal không subtitles + no-overwrite; Narrative giữ và kiểm subtitle; thiếu/unwanted subtitle bị từ chối; thiếu audio bị từ chối; thiếu video bị từ chối; final master sai endpoint bị từ chối. Fixture không phải trial thứ ba. RED ban đầu giả định sai rằng source stem ngắn phải fail; mixer vốn pad stem. Test đã sửa để kiểm sai endpoint ở final master, giữ log RED.

Cả MT1/MT2 thực: H.264 + AAC stereo 48kHz, 8.000000s mỗi stream, 240 frame, 30fps, 960×540; không subtitle; full decode PASS; PTS error tối đa 0.333 microseconds; master và decoded audio đều 384000 samples/channel, AAC tail 0. Correlation AAC/PCM từng kênh >0.9988. Đây là đồng bộ/sample integrity, không thay nghe sync cảm nhận.

Sound provenance: pinned Papercraft synthStep/synthFlap, seeded local low-pass breeze, event schedule từ authored landings và leaf/contact beats. Không mua asset/gọi provider, không music/voice. Hai sounds “bite/crunch” là stylized paper cues, chưa được nghe để xác nhận thuyết phục. Audio measurement đầy đủ ở media `encoded-diagnostics/<trial>/audio-measurement.log`; không chấm AV coherence nếu chưa nghe.

Tất cả capture/post input manifests và hashes giữ nguyên dưới dedicated workspace. Hai entry wrappers/timelines/audio được chuẩn bị trước freeze. `profiles/schemas/creative-profile.json` cũng được copy nguyên byte và bind sau khi phát hiện thiếu ở staging đầu tiên; không sửa validator để bỏ check.
