'use strict';
var FavoriteManager = require('../lib/favorite_manager');
var assert = require('assert');

var favoritesManager = new FavoriteManager();

describe("FavoritesManager", function () {
    
    it("should add and retrieve a new favorite", function (done) {
        favoritesManager.addFavorite('albums', 'TestUser','album:123123123', function(err) {
            assert.ifError(err);
            
            favoritesManager.isFavorite('albums','TestUser','album:123123123', function(err, count) {
                assert.ifError(err);
                assert(count, 1);
                done();
            });
        });
    });
    
    
    beforeEach(function(done) {
        favoritesManager.delUserFavorites('albums', 'TestUser', done);
    });
    
    afterEach(function(done) {
        favoritesManager.delUserFavorites('albums', 'TestUser', done);
    });

    
    it("should add 3 ratings and retrieve them", function (done) {
        favoritesManager.addFavorite('albums', 'TestUser','alb1', function(err) {
            assert.ifError(err);
            favoritesManager.addFavorite('albums', 'TestUser','alb2', function(err) {
                assert.ifError(err);
                favoritesManager.addFavorite('albums', 'TestUser','alb3', function(err) {
                    assert.ifError(err);
                    favoritesManager.getFavorites('albums', 'TestUser', function(err, result) {
                        assert.ifError(err);
                        assert.equal(result.length, 3);
                        done();
                    });
                });
            });
        });
    });
});