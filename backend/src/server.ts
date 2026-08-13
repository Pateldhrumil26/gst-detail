import app from './app';
import { env } from './config/env';

const server = app.listen(env.port, () => {
  console.log(`==================================================`);
  console.log(`  GST Lookup Express Server Running`);
  console.log(`  Environment: ${env.nodeEnv}`);
  console.log(`  Port       : ${env.port}`);
  console.log(`  Data Mode  : ${env.gstDataMode}`);
  console.log(`  Endpoint   : http://localhost:${env.port}/api/gst/lookup`);
  console.log(`--------------------------------------------------`);
  console.log(`  GST_API_BASE_URL configured: ${!!env.gstApiBaseUrl}`);
  console.log(`  GST_API_KEY configured     : ${!!env.gstApiKey}`);
  console.log(`  GST_API_SECRET configured  : ${!!(env.gstApiSecret || env.gstClientSecret)}`);
  console.log(`  GST_ACCESS_TOKEN configured: ${!!env.gstAccessToken}`);
  console.log(`==================================================`);
});

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[FATAL] Port ${env.port} is already in use. Kill the existing process and try again.`);
    process.exit(1);
  } else {
    console.error('Server startup error:', err);
    process.exit(1);
  }
});
