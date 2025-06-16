var sqlite3 = require('sqlite3').verbose();
var uuid = require('uuid');
const crypto = require('crypto');
const config = require('../config.js');
var util = require('util');
var fs = require('fs');

module.exports = function UserManager() {
    var self = this;
    
    self.db = new sqlite3.Database(config.userManagerDb);
    
    self.isValidUserName = function(user) {
        return 1;
    };
    
    self.deleteUser = function(user, next) {
        self.db.serialize(function() {
            // if the user is already in the db don't add anything
            self.db.get("DELETE FROM users WHERE user=?", [user], function(err) {
                if(err) {
                    return next(err);
                }
                
                next(null, user);
            });
        });
    };
    
    self.addUser = function(user, password, next) {
        
        if (! self.isValidUserName(user)) {
            return next(new Error('invalidUserName'));
        }
        
        self.db.serialize(function() {
            
            // if the user is already in the db don't add anything
            self.db.get("SELECT gid FROM users WHERE user=?", [user], function(err, row) {
                if(err) {
                    return next(err);
                }
                
                if(row && row.gid) {
                    return next(new Error('existingUser'));   
                }
                
                var gid = uuid.v1();
                self.passwordHash(password, function(err, key) {
                    if( err ) {
                        return next(err);
                    }
                    
                    self.db.run('INSERT INTO users(gid,user,password) VALUES (?, ?, ?)', [gid, user, key], function(err) {
                        if( err ) {
                            return next(err);
                        }
                        return next(undefined, gid);
                    });
                });
            });
        });
    };
    
    self.changePassword = function(user, password, next) {
        self.db.serialize(function() {
            self.passwordHash(password, function(err, key) {
                if( err ) {
                    return next(err);
                }
                
                self.db.run('UPDATE users SET password = ? WHERE user = ?', [key, user], function(err) {
                    if( err ) {
                        return next(err);
                    }
                    return next(null);
                });
            });
        });
    };
    
    self.getSessionId = function(user, password, next) {

        if (!self.isValidUserName(user)) {
            return next(new Error("notvalid"));
        }

        self.db.serialize(function() {
            // Get the user
            $results = self.db.get("SELECT gid, password FROM users WHERE user=?", user, function(err, row) {
                if(err) {
                    return next(err);
                }
                
                if(!row || !row.gid || !row.password) {
                    return next(new Error('userNotFound'));
                }
                
                self.passwordHash(password, function(err, key) {
                    if( err ) {
                        throw err;
                    }
                    
                    if( row.password != key ) {
                        return next(new Error("errorLogin"));
                    }

                    return next(null, row.gid + ":" + (+new Date));
                });
            });
        });
    };
    
    self.getUser = function(sessionId) {
        
        // sessionIds should be gid:time
        var parts = sessionId.split(':');
        var gid = parts[0];
        var timeStamp ="";
        if( parts.length === 2 ) { 
            timeStamp = parts[1];
        }
        else {
            return "";
        }
        
        // Check if the session expired
        var now = +new Date();
        var diffMinutes = Math.round((((now - timeStamp) % 86400000) % 3600000) / 60000);
        
        if( diffMinutes > config.sessionExpiration ) {
            return "";
        }
        return gid;
    };
    
    self.passwordHash = function(password, next) {
        crypto.pbkdf2(password, config.pwSalt, config.pwIterations, config.pwLength, 'sha512', function(err, key) {
            if( err ) {
                throw err;
            }
            
            key = key.toString('hex');
            return next(null, key);
        });
    };
    
    self.getUpdateTime = function() {
        var stats = fs.statSync(config.userManagerDb);
        return new Date(util.inspect(stats.mtime)).getTime();
    };
};