const config = require('../config.js');
var logger = require('../lib/logger')('Cache');
var sqlite3 = require('sqlite3').verbose();

module.exports = function Services() {
    var self = this;
    
    self.db = new sqlite3.Database(config.cacheDb);
    
    self.get = function(gid, next) {
        self.db.serialize(function() {
            self.db.all('SELECT * FROM cache WHERE gid=?', gid, function(err) {
                if( err ) {
                    return next(err);
                }
                
                self.db.run('INSERT OR IGNORE INTO tracks(rating,user,gid) VALUES (?, ?, ?)', [rating, user, gid], function(err) {
                    if( err ) {
                        return next(err);
                    }
                    return next(null);
                }); 
            });
        });
    }
    
    self.set = function(gid, data, next) {
        
    }
};