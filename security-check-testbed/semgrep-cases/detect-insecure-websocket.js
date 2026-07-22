// EXPECTED: detect-insecure-websocket
const WebSocket = require('ws');

const ws = new WebSocket('ws://example.com');

module.exports = { ws };
