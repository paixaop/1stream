'use strict';

var soap = require('soap');
var http = require('http');
var SoapServer = require('./lib/soap_server');
var morgan = require('morgan');
let ip = require('ip');

const config = require('./config.js');
var l10n = require('./lib/translate.js');

var express = require('express');
var app = express();

app.get('/', function (req, res) {
  res.send(l10n('MSG_SERVER_FOR_USE_BY_SONOS_PRODUCTS_ONLY'));
});

app.use(morgan('dev'));
app.use(express.static('web'));


var server = http.createServer(app);

server.listen(config.serverPort, function () {
    console.log('1Stream listening on ' + ip.address() + ':' + config.serverPort);
    var soapServer = new SoapServer();
    soapServer.listen(server);
});
