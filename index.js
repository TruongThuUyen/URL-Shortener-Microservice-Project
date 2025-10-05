require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const mongoose = require('mongoose');
const dns = require('dns');
const { error } = require('console');

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Basic Configuration
const port = process.env.PORT || 3000;
let urls = [];
let counter = 1;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function (req, res) {
  res.json({ greeting: 'hello API' });
});

app.post('/api/shorturl', (req, res) => {
  let inputUrl = req.body.url;
  if (!inputUrl) return res.json({ error: 'invalid url' });

  let hostname;
  try {
    const urlObj = new URL(inputUrl);
    hostname = urlObj.hostname;
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  // Check is domain valid?
  dns.lookup(hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    // Condition: Is url exists?
    const found = urls.find((u) => u.original_url === inputUrl);
    if (found) return res.json(found);

    // If not exists
    const newEntry = { original_url: inputUrl, short_url: counter++ };
    urls.push(newEntry);

    return res.json(newEntry);
  });
});

app.get('/api/shorturl/:short_url', (req, res) => {
  const shortUrl = parseInt(req.params.short_url);
  const found = urls.find((u) => u.short_url === shortUrl);

  if (!found) return res.json({ error: 'No short URL found for the given input' });

  res.redirect(found.original_url);
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
