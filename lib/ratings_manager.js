'use strict';
var sqlite3 = require('sqlite3').verbose();
const config = require('../config.js');
var util = require('util');
var fs = require('fs');

module.exports = function RatingsManager() {
    var self = this;
    
    self.db = new sqlite3.Database(config.ratingsManagerDb);
    
     self.addRating = function(user, gid, rating, next) {
        //0 rating means that we want to "unrate" the item, e.g remove it from the table
        if(rating == 0) {
            self.delRating(user, gid, next);
        }
        else {
            self.db.serialize(function() {
                self.db.run('UPDATE tracks SET rating=? WHERE user=? AND gid=?', [rating, user, gid], function(err) {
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
    };

    self.delRating = function(user, gid, next) {
        self.db.serialize(function() {
            self.db.run("DELETE FROM tracks WHERE user=? AND gid=?", [user, gid], function(err) {
                if(err) {
                    return next(err);
                }
                return next(null);
            });
        });
    };
    
    self.delUserRatings = function(user, next) {
        self.db.serialize(function() {
            self.db.run("DELETE FROM tracks WHERE user=?", user, function(err) {
                if(err) {
                    return next(err);
                }
                return next(null);
            });
        });
    };

    self.getRating = function(user, gid, next) {
        self.db.serialize(function() {
            self.db.get("SELECT rating FROM tracks WHERE user=? AND gid=?", [user, gid], function(err, rating) {
                if(err) {
                    return next(err);
                }
                return next(null, rating);
            });
        });
    };
   
    self.getRatingsForUser = function(user, next) {
        self.db.serialize(function() {
            self.db.all("SELECT gid, rating FROM tracks WHERE user=?", user, function(err, result) {
                if(err) {
                    return next(err);
                }
                return next(null, result);
            });
        });
    }

    self.getUpdateTime = function() {
        var stats = fs.statSync(config.ratingsManagerDb);
        return new Date(util.inspect(stats.mtime)).getTime();
    };
};