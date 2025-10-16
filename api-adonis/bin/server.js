import http from 'node:http';
import app from '../index.js';

const PORT = Number(process.env.PORT || 3333);
const server = http.createServer(app);
server.listen(PORT, () => {
  console.log(`API on http://localhost:${PORT}`);
});
