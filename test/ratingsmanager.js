'use strict'
var RatingsManager = require('../lib/ratings_manager');
var assert = require('assert');

var ratingsManager = new RatingsManager();

describe("RatingsManager", function () {
    it("should add and retrieve a new rating", function (done) {
        ratingsManager.addRating('TestUser','track:123123123', 5, function(err) {
            assert.ifError(err);
            
            ratingsManager.getRating('TestUser','track:123123123', function(err, rating) {
                assert.ifError(err);
                assert(rating, 5);
                
                ratingsManager.delRating('TestUser','track:123123123', function(err) {
                    assert.ifError(err);
                    done();
                });
            });
        });
    });
    
    beforeEach(function(done) {
        ratingsManager.delUserRatings('TestUser', done);
    });
    
    afterEach(function(done) {
        ratingsManager.delUserRatings('TestUser', done);
    });
    
    it("should add 3 ratings and retrieve them", function (done) {
        ratingsManager.addRating('TestUser','track1', 5, function(err) {
            assert.ifError(err);
            ratingsManager.addRating('TestUser','track2', 5, function(err) {
                assert.ifError(err);
                ratingsManager.addRating('TestUser','track3', 5, function(err) {
                    assert.ifError(err);
                    ratingsManager.getRatingsForUser('TestUser', function(err, ratings) {
                        assert.ifError(err);
                        assert.equal(ratings.length, 3);
                        done();
                    });
                });
            });
        });
    });
});