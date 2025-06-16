'use strict';
var youtubeStream = require('./tube-stream');
var Nicercast = require('./nice');
var lame = require('lame');

var playlist = [
  'https://www.youtube.com/watch?v=ynMPpTU_VuI',
  'http://youtube.com/watch?v=aGlg3S1noU8',
  'https://www.youtube.com/watch?v=cMTAUr3Nm6I',
  'http://youtube.com/watch?v=F-RK7AdKwas',
  'https://youtu.be/kfchvCyHmsc',
  'https://youtu.be/FGXDKrUoVrw',
  'https://youtu.be/8HlqSrCazqo',
  'https://youtu.be/6xncCLKC7gY'
];

var options = {
  info: metadata,
  finish: finishStream,
  end: endStream
};

var currentSong = 0;
var icecastServer = null;

function metadata(metadata) {
  metadata.album = 'Album 1';
  console.log('Metadata called');
  var currentTrack = metadata.title +
    (metadata.artist ? ' - ' + metadata.artist : '') +
    (metadata.album ? ' - ' + metadata.album : '');

  if (icecastServer) icecastServer.setMetadata(currentTrack);

  // queue next song
  var waitFor = Math.abs(Number(metadata.length_seconds) - 10) || 1;
  console.log('Current song will last ' +
    metadata.length_seconds + 's, load next song in ' +
    waitFor + 's');

  setTimeout(function() {
    console.log('Current song almost over load new song');
    icecastServer.queue(
      youtubeStream(nextSong(), options)
      .pipe(new lame.Decoder())
    );
  }, waitFor * 1000);
}

function nextSong() {
  if (currentSong >= playlist.length) currentSong = 0;
  console.log(icecastServer.getQueueLength() + ': Queue Song: ' + currentSong);
  return playlist[currentSong++];
}


// Called when video is fully downloaded from youtube
function finishStream() {
  console.log('finish stream');
}

function endStream() {
  console.log('end stream');
}

function startNicercast(url) {
  console.log('start nicercast');

  // icecastServer = new Nicercast(youtubeStream(nextSong(), options).pipe(lameStream), {
  icecastServer = new Nicercast();

  icecastServer.on('listen', function(require, res) {
    console.log('----> New client connected <----');
    /*
    if (icecastServer.getQueueLength() === 0) {
      console.log('Queue is empty: load new song');
      var ytstream = youtubeStream(nextSong(), options);
      var audioStream = ytstream.pipe(new lame.Decoder());
      icecastServer.queue(audioStream);
    }*/
  });

  icecastServer.on('need-song', function(require, res) {
    console.log('Need a new song');
    var ytstream = youtubeStream(nextSong(), options);
    var audioStream = ytstream.pipe(new lame.Decoder());
    icecastServer.queue(audioStream);
  });

  icecastServer.on('empty', function(require, res) {
    console.log('Server queue is empty');
  });

  icecastServer.on('silent', function(req, res) {
    console.log('/listen closed');
  });

  icecastServer.on('stop', function() {
    icecastServer.stopStream();
  });

  try {
    icecastServer.start();
  } catch (e) {
    console.log('Error: ' + e.message);
  }
}

startNicercast();