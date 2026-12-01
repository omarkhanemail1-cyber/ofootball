// Run with Node.js 18+; set MESHY_API_KEY privately and supply a concept image URL.
const key = process.env.MESHY_API_KEY;
const image = process.argv[2];
const endpoint = 'https://api.meshy.ai/openapi/v1/image-to-3d';
if (!key || !image) throw new Error('Set MESHY_API_KEY and provide a concept image URL.');
async function request(url, options = {}) {
  const response = await fetch(url, {...options, headers: {
    Authorization: 'Bearer ' + key, 'Content-Type': 'application/json'
  }, signal: AbortSignal.timeout(30000)});
  if (!response.ok) throw new Error('Meshy HTTP ' + response.status);
  return response.json();
}
async function generate3DFootballPlayer() {
  const task = await request(endpoint, {method: 'POST', body: JSON.stringify({
    image_url: image, enable_pbr: true, should_remesh: true
  })});
  if (!task.result) throw new Error('Missing task ID');
  for (let i = 0; i < 240; i++) {
    await new Promise(r => setTimeout(r, 5000));
    const status = await request(endpoint + '/' + encodeURIComponent(task.result));
    console.log('Progress:', status.progress, status.status);
    if (status.status === 'SUCCEEDED') {
      if (!status.model_urls?.glb) throw new Error('Missing GLB URL');
      console.log('Generated GLB URL:', status.model_urls.glb);
      return;
    }
    if (['FAILED', 'CANCELED', 'CANCELLED', 'EXPIRED'].includes(status.status))
      throw new Error(status.task_error?.message || status.status);
  }
  throw new Error('Meshy polling timed out');
}
generate3DFootballPlayer().catch(error => { console.error(error.message); process.exitCode = 1; });
