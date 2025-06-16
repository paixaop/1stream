'use strict';

var soap = require('soap');
var logger = require('./logger')('SOAPServer');
const config = require('../config.js');
var SonosSoap = require('./sonos_soap');
let ip = require('ip');

module.exports =  function SoapServer() {
    var self = this;
    
    self.soapServer = undefined;
    
    self.soapAPI = {
        Sonos: {
            SonosSoap: new SonosSoap(self)
        }
    };
    
    self.getBaseURL = function() {
        if( !config.serverName ) {
            return "http://" + ip.address() + ":" + config.serverPort;
        }
        return "http://" + config.serverName + ":" + config.serverPort;
    };

    self.getSoapURL = function() {
        return self.getBaseURL() + config.soapBaseURI;
    };
    
    self.getSoapWsdlURL = function() {
        return self.getSoapURL() + '?wsdl';
    };
    
    self.getMediaURL = function() {
        return self.getBaseURL() + '/media';
    };
    
    self.soapError = function(error, str) {
        return {
            Fault: {
                Code: {
                    Value: "soap:Sender",
                    Subcode: { value: error }
                },
                Reason: { Text: str }
            }
        };
    };
    
    self.listen = function(server) {
        if( self.soapServer ) {
            throw new Error('Soap Server has already been initialized');
        }
        
        console.log('WSDL File: ' + config.soapWSDL);
        var wsdl = require('fs').readFileSync(config.soapWSDL, 'utf8');
        
        wsdl = wsdl.replace('1STREAM_SOAP_URL', self.getSoapURL()); 
        
        console.log('Attach SOAP Server at ' + self.getSoapURL());
        console.log('Get WSDL from ' + self.getSoapWsdlURL());
        self.soapServer = soap.listen(server, config.soapBaseURI, self.soapAPI, wsdl);
        
        /*
        self.soapServer.log = function(type, data) {
            console.log('Type: ' + type + ' ' + data);   
        }
        */
        return self;
    }

}
