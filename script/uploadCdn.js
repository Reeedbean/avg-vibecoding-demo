const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

const DIST_DIR = path.resolve(__dirname, '../dist');
const DEFAULT_FILENAME = 'index';
const CDN_UPLOAD_URL = 'https://ife.bytedance.net/cdn/unzipUpload';
const CDN_UPLOAD_EMAIL = process.env.CDN_UPLOAD_EMAIL || 'zhaiyujia.js@bytedance.com';

function resolveZipPath() {
  const inputName = process.argv[2] || DEFAULT_FILENAME;
  const zipFileName = inputName.endsWith('.zip') ? inputName : `${inputName}.zip`;
  const zipPath = path.join(DIST_DIR, zipFileName);

  if (!fs.existsSync(zipPath)) {
    throw new Error(`Zip file not found: ${zipPath}`);
  }

  return zipPath;
}

function buildMultipartRequestBody(pageName, zipPath, isOnline = false) {
  const boundary = `----TraeUpload${Date.now().toString(16)}`;
  const zipBuffer = fs.readFileSync(zipPath);
  const lineBreak = '\r\n';
  const textFields = [
    ['dir', isOnline ? `ljhwZthlaukjlkulzlp/douyin_avatar/douyin_avatar_interactive_works/new/${pageName}` : `ljhwZthlaukjlkulzlp/ai_fenshen_fe/${pageName}`],
    ['filename', pageName],
    ['type', 'ZIP'],
    ['region', isOnline ? 'CN' : 'INTERNAL'],
    ['email', CDN_UPLOAD_EMAIL],
    ['autoRefresh', 'true'],
  ];
  const chunks = [];

  for (const [fieldName, fieldValue] of textFields) {
    chunks.push(
      Buffer.from(
        `--${boundary}${lineBreak}Content-Disposition: form-data; name="${fieldName}"${lineBreak}${lineBreak}${fieldValue}${lineBreak}`,
      ),
    );
  }

  // node-fetch@2 does not understand Node's built-in FormData, so build the multipart payload explicitly.
  chunks.push(
    Buffer.from(
      `--${boundary}${lineBreak}Content-Disposition: form-data; name="file"; filename="${path.basename(zipPath)}"${lineBreak}Content-Type: application/zip${lineBreak}${lineBreak}`,
    ),
  );
  chunks.push(zipBuffer);
  chunks.push(Buffer.from(`${lineBreak}--${boundary}--${lineBreak}`));

  return {
    body: Buffer.concat(chunks),
    boundary,
  };
}

async function uploadOutlineCdn(pageName, zipPath) {
  const { body, boundary } = buildMultipartRequestBody(pageName, zipPath);

  const response = await fetch(CDN_UPLOAD_URL, {
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': String(body.length),
    },
    body,
  });
  const responseText = await response.text();
  const responseData = JSON.parse(responseText);

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status} ${response.statusText}\n${responseText}`);
  }

  if (responseData.code !== 0) {
    throw new Error(`Upload failed with business code ${responseData.code}: ${responseText}`);
  }
  console.log(`Upload outline success: ${responseText}`);
}
async function uploadOnlineCdn(pageName, zipPath) {
  const { body, boundary } = buildMultipartRequestBody(pageName, zipPath, true);

  const response = await fetch(CDN_UPLOAD_URL, {
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': String(body.length),
    },
    body,
  });
  const responseText = await response.text();
  const responseData = JSON.parse(responseText);

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status} ${response.statusText}\n${responseText}`);
  }

  if (responseData.code !== 0) {
    throw new Error(`Upload failed with business code ${responseData.code}: ${responseText}`);
  }
  console.log(`Upload online success: ${responseText}`);
}
async function main() {
  const zipPath = resolveZipPath();
  const pageName = path.basename(zipPath, '.zip');
  // 上传内网cdn
  // await uploadOutlineCdn(pageName, zipPath);
  // 上传线上cdn
  await uploadOnlineCdn(pageName, zipPath);

}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
