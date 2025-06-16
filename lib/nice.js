'use strict';

var express = require('express');
var http = require('http');
var icecast = require('icy');
var ip = require('ip');
var lame = require('lame');
var StreamQueue = require('streamqueue');
var EventEmitter = require('events').EventEmitter;
var util = require('util');
var stream = require('stream');
var Throttle = require('throttle');

// 16-bit signed samples
var SAMPLE_SIZE = 16;
var CHANNELS = 2;
var SAMPLE_RATE = 44100;

var DESCRIPTION = '1Stream - One stream to rule them all - www.github.com/paixaop/1stream';
var URL = 'https://github.com/paixaop/1stream';

var PassThrough = stream.PassThrough || require('readable-stream').PassThrough;

// If we're getting raw PCM data as expected, calculate the number of bytes
// that need to be read for `1 Second` of audio data.
var BLOCK_ALIGN = SAMPLE_SIZE / 8 * CHANNELS;
var BYTES_PER_SECOND = SAMPLE_RATE * BLOCK_ALIGN;

var Server = function(opts) {
  var self = this;

  EventEmitter.call(self);

  self.opts = {};
  opts = opts || {
    name: 'AudioCast'
  };
  self.opts.name = opts.name;
  self.opts.listenPort = opts.port || 3000;
  self.opts.maxQueueLength = opts.maxQueueLenght || 5;

  self.app = express();
  self.app.disable('x-powered-by');

  self.prevMetadata = 0;
  self.acceptsMetadata = 0;
  self.isPipped = false;

  // List of connected clients
  self.clients = {};

  // Streams
  self.inputStream = new StreamQueue();
  self.throttleStream = PassThrough(); //new Throttle(BYTES_PER_SECOND);

  self.throttleStream.on('data', function(chunk) {
    self.encoder.write(chunk);
  });

  self.inputStream.on('end', function(data) {
    console.log('inputStream ended');
  });

  // LAME Audio Encoder
  self.encoderReady = false;
  console.log('Start MP3 Encoder');
  self.encoder = new lame.Encoder({
    channels: CHANNELS,
    bitDepth: SAMPLE_SIZE,
    sampleRate: SAMPLE_RATE
  });

  self.encoder.on('data', function(chunk) {
    self.writeToAllClients(chunk);
  });

  self.inputStream.on('empty', function() {
    self.emit('empty');
  });

  self.inputStream.on('next-stream', function() {
    console.log('starting next song from queue');
  });

  // stream playlist (points to other endpoint)
  self.rediretToplaylistEndpoint = function(req, res) {
    var addr = ip.address();

    res.status(200);
    res.set('Content-Type', 'audio/x-mpegurl');
    res.send('http://' + addr + ':' + self.opts.listenPort + '/listen');
  };

  self.app.get('/', function(req, res) {
    res.send('Sonos Audio Server<br><a href="http://' + ip.address() + ':' + self.opts.listenPort + '/listen">Listen</a>');
  });

  self.app.get('/listen.m3u', self.rediretToplaylistEndpoint);

  // Audio endpoint
  self.app.get('/listen', function(req, res, next) {
    self.emit('New listen request', req, res);

    var acceptsMetadata = req.headers['icy-metadata'] === '1';

    if (!self.isPipped) {
      console.log('Piping input stream');
      self.emit('need-song');
      self.inputStream.pipe(self.throttleStream);
      self.isPipped = true;
    }

    // generate response header
    var headers = {
      'Content-Type': 'audio/mpeg',
      'Connection': 'close'
    };

    if (acceptsMetadata) {
      console.log('Client accepts metadata!');
      headers['icy-metaint'] = 8192;
      headers['ice-audio-info'] = 'ice-samplerate=' + SAMPLE_RATE + ';ice-bitrate=192;ice-channels=' + CHANNELS;
      headers['icy-br'] = '192, 192';
      headers['icy-description'] = DESCRIPTION;
      headers['icy-name'] = '1Stream';
      headers['icy-pub'] = '1';
      headers['icy-url'] = URL;
    }

    self.prevMetadata = 0;
    res.writeHead(200, headers);

    req.on('error', function(err) {
      if (err.code === 'ECONNRESET') {
        console.log('Timeout occurs');
        // specific error treatment
      }
      console.log('error: ' + err.message);
      // other error treatment
    });

    req.connection.on('error', function(err) {
      console.log('error in connection ' + err.message);
    });

    req.connection.on('close', function() {
      self.emit('silent', req, res);
      self.removeClient(req);
    });

    self.addClient(req, res, acceptsMetadata);
  });

  self.addClient = function(req, res, acceptsMetadata) {
    var client = req.connection.remoteAddress + ':' + req.connection.remotePort;
    if (!self.clients[client]) {
      console.log('Add new client: ' + client);
      self.clients[client] = {};

      if (acceptsMetadata) {
        res = new icecast.IcecastWriteStack(res, 8192);
        res.queueMetadata(self.metadata || self.opts.name);
      }

      self.clients[client].res = res;
      self.clients[client].acceptsMetadata = acceptsMetadata;
    }
  };

  self.removeClient = function(req) {
    var client = req.connection.remoteAddress + ':' + req.connection.remotePort;
    if (self.clients[client]) {
      console.log('Removing client: ' + client);
      self.clients[client].res.end();
      delete self.clients[client];
    }
  };

  self.writeToAllClients = function(chunk) {
    for (var client in self.clients) {
      var res = self.clients[client].res;
      if (self.clients[client].acceptsMetadata && self.prevMetadata !== self.metadata) {
        res.queueMetadata(self.metadata || self.opts.name);
        self.prevMetadata = self.metadata;
      }
      res.write(chunk);
    }
  };

  self.start = function(callback) {
    self.server = http.createServer(self.app).listen(self.opts.listenPort, function() {
      console.log('Audio server started at ' + ip.address() + ':' + self.opts.listenPort + '/listen');

      self.server.on('connection', function(socket) {
        console.log('Socket keepAlive to keep audio flowing');
        socket.setTimeout(0); // now works perfectly...
        // socket.setKeepAlive(true);
      });

      if (callback && typeof callback === 'function') {
        callback(self.opts.listenPort);
      }
    });
  };

  self.setInputStream = function(inputStream) {
    self.inputStream.unpipe();
    self.inputStream = inputStream;
    self.inputStream.pipe(self.throttleStream);
    self.isPipped = true;
  };

  self.setMetadata = function(metadata) {
    self.metadata = metadata;
  };

  self.queue = function(stream) {
    if (self.getQueueLength() > self.opts.maxQueueLength) {
      self.emit('full-queue');
      return;
    }
    self.inputStream.queue(stream);
  };

  self.getQueueLength = function() {
    return self.inputStream.length;
  };

  self.stop = function() {
    try {
      self.inputStream.done();
      self.server.close();
      self.encoderReady = false;
    } catch (err) {

    }
  };
};

util.inherits(Server, EventEmitter);
module.exports = Server;