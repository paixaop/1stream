'use strict';
var sqlite3 = require('sqlite3').verbose();
const config = require('../config.js');
var util = require('util');
var fs = require('fs');

module.exports = function FavoritesManager() {
    var self = this;
    
    self.db = new sqlite3.Database(config.favoritesManagerDb);
    
    self.addFavorite = function(table, user, gid, next) {
        if( !self.isValidTable(table) ) {
            return next(new Error('badTable'));
        }
        
        self.db.serialize(function() {
            self.db.get("SELECT COUNT(1) as count FROM " + table + " WHERE user=? AND gid=?", [user, gid], function(err, result) {
                if(err) {
                    next(err);
                }
                
                if(!result || !result.count ) {
                    self.db.run("INSERT INTO " + table + " (user, gid) VALUES (?, ?);", [user, gid], next);
                }
                else {
                    next(null);
                }
            });
        });
    };
    
    self.isFavorite = function(table, user, gid, next) {
        if( !self.isValidTable(table) ) {
            return next(new Error('badTable'));
        }
        
        self.db.serialize(function() {
            self.db.get("SELECT COUNT(1) as count FROM " + table + " WHERE user=? AND gid=?", [user, gid], function(err, result) {
                if(err) {
                    next(err);
                }
                
                if( result ) {
                    return next(null, result.count);
                }
                return next(null, 0);
            });
        });
    };

    self.isValidTable = function(table) {
        return table.search(/^artists|tracks|albums$/) !== -1;
    };
    
    self.delFavorite = function(table, user, gid, next) {
        if( !self.isValidTable(table) ) {
            return next(new Error('badTable'));
        }
        
        self.db.serialize(function() {
            self.db.run("DELETE FROM " + table + " WHERE user=? AND gid=?", [user, gid], next(err)); 
        });
    };
    
    self.delUserFavorites = function(table, user, next) {
        if( !self.isValidTable(table) ) {
            return next(new Error('badTable'));
        }
        
        self.db.serialize(function() {
            self.db.run("DELETE FROM " + table + " WHERE user=?", user, next); 
        });
    };
    
    self.getFavorites = function(table, user, next) {
        if( !self.isValidTable(table) ) {
            return next(new Error('badTable'));
        }
        
        self.db.serialize(function() {
            self.db.all("SELECT gid as id FROM " + table + " WHERE user=?", user, function(err, result) {
                if(err) {
                    return next(err);
                }
                return next(null, result);
            });
        });
    };

    self.getUpdateTime = function() {
        var stats = fs.statSync(config.favoritesManagerDb);
        return new Date(util.inspect(stats.mtime)).getTime();
    };
};