const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3003;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).send('ok');
});

// Route modules are mounted here by later tasks:
// app.use(require('./routes/info-leak'));
// app.use(require('./routes/injection'));
// app.use(require('./routes/xss-content'));
// app.use(require('./routes/sql-ssrf'));
// app.use(require('./routes/xml-based'));
// app.use(require('./routes/template-misc'));

app.listen(PORT, () => {
  console.log(`zap-cases app listening on http://localhost:${PORT}`);
});

module.exports = app;
