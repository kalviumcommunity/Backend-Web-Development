const fs = require('node:fs');
const path = require('node:path');

const INPUT = path.join(__dirname, 'sample-data.txt');
const OUTPUT = path.join(__dirname, 'sample-copy.txt');

function readWholeFile() {
  fs.readFile(INPUT, (error, buffer) => {
    if (error) {
      console.error('readFile failed:', error.code ?? error.message);
      return;
    }
    console.log(`readFile: loaded ${buffer.length} bytes into memory at once`);
  });
}

function streamFile() {
  const readable = fs.createReadStream(INPUT);
  const writable = fs.createWriteStream(OUTPUT);

  readable.on('error', (error) => {
    console.error('read stream failed:', error.code ?? error.message);
  });

  writable.on('error', (error) => {
    console.error('write stream failed:', error.code ?? error.message);
  });

  writable.on('finish', () => {
    console.log('stream: finished copying via 64KB chunks (peak memory stays flat)');
  });

  readable.pipe(writable);
}

/*
PART 3:
fs.readFile() loads the entire file into a single Buffer in memory at once, so
memory usage scales directly with file size and can spike under large or
concurrent reads. By contrast, streaming with createReadStream() and pipe()
moves data in smaller chunks while backpressure regulates the pace, keeping
peak memory flat regardless of file size.
*/

readWholeFile();
streamFile();
