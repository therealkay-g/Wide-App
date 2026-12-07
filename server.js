const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'assets', 'public');

app.use(express.static(PUBLIC_DIR, {
    index: 'index.html',
    extensions: ['html']
}));

app.use((req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
    console.log(`WIDE V3 server listening on http://${HOST}:${PORT}`);
});
