# Posting a finished reel (Zernio REST)

Post only after the owner's OK for that exact video and caption. Keys live in the project's `.env` (`ZERNIO_API_KEY`); never print or commit them. A separate Zernio workspace has its own key, and the Zernio MCP only sees the workspace it was signed into, so use REST for any other workspace.

Base: `https://zernio.com/api/v1/`, header `Authorization: Bearer $ZERNIO_API_KEY`. Find account ids with `GET /accounts`.

## 1. Upload the video

1. `POST /media/presign` with `{"filename": "day-2.mp4", "contentType": "video/mp4", "size": <bytes>}`. It returns `uploadUrl` and `publicUrl`.
2. `PUT` the file to `uploadUrl` (`Content-Type: video/mp4`, `--data-binary @file`).
3. `GET publicUrl` should return 200 with the same size.

## 2. Create the post (Instagram Reel + YouTube Short in one call)

```json
{
  "content": "<Instagram caption>",
  "mediaItems": [{"url": "<publicUrl>", "type": "video"}],
  "publishNow": true,
  "platforms": [
    {"platform": "instagram", "accountId": "<ig id>",
     "platformSpecificData": {"shareToFeed": true, "thumbOffset": 500}},
    {"platform": "youtube", "accountId": "<yt id>", "customContent": "<YouTube description>",
     "platformSpecificData": {"title": "Day 2: ... #shorts", "visibility": "public",
       "categoryId": "28", "madeForKids": false, "containsSyntheticMedia": true}}
  ]
}
```

- **Build the body with Python `json.dumps(body)`** (ASCII escapes by default) and send it with `--data-binary @body.json`. Emoji typed straight into a shell string reached Instagram as mojibake ("ðŸ‘‡").
- `thumbOffset` is the cover frame in ms. Pick a frame where the hook text is fully on screen.
- `customContent` gives YouTube its own description; `content` is the Instagram caption.
- YouTube: put `#shorts` in the title. Set `containsSyntheticMedia: true` for an AI voice or an animated AI character (YouTube's altered/synthetic disclosure). `categoryId` 28 = Science & Technology, 27 = Education.
- Instagram's "AI info" label has no API field. Turn it on by hand in the app after posting.

## 3. Confirm

Poll `GET /posts/<id>` every ~15 s until the post `status` is `published`, `failed` or `partial`. Each entry in `platforms[]` carries `status`, `platformPostUrl` and `errorMessage`. Report both URLs, and write them into the project's `post.md`.
