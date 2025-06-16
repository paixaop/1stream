const config = require('../config.js');
var winston = require('winston');

var logger;

module.exports = function Logger(name) {
    var self = this;
    
    self.prefix = '[' + name + '] ';
    self.winston = winston;
    self.level = config.logLevel;
    
    self.logFile = config.logFile;
    
    var transports = [ new (winston.transports.Console)({ level: self.level }) ];
    if( self.logFile ) {
        transports.push(new (winston.transports.File)({
            filename: self.logFile,
            level: self.level
          }));   
    }
    
    self.args = function(funcName, args) {
        if(args) {
            var str = funcName + '(';
            for( var key in args ) {
                str += key + ': ' + args[key] + ', ';
            }
            str = str.slice(0, -2);
            self.debug(str + ')');
        }
    };
    
    self.winston = new (winston.Logger)({
        transports: transports
    });
    
    self.log = function(level, msg) {
        self.winston.log(level, self.prefix + msg);
        return self.winston;
    };
    
    self.debug = function(msg) {
        self.winston.debug(self.prefix + msg);
        return self.winston;
    };
    
    self.info = function(msg) {
        self.winston.info(self.prefix + msg);
        return self.winston;
    };
    
    self.error = function(msg) {
        self.winston.error(self.prefix + msg);
        return self.winston;
    };
    
    self.silly = function(msg) {
        self.winston.silly(self.prefix + msg);
        return self.winston;
    };
    
    self.warn = function(msg) {
        self.winston.warn(self.prefix + msg);
        return self.winston;
    };
    
    self.get = function() {
        return self.winston;
    }
    
    
    //logger.add(logger.transports.File, { filename: '1stream.log' });
    return logger;
};