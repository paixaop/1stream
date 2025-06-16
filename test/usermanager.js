var UserManager = require('../lib/user_manager');
var assert = require('assert');

describe("UserManager", function () {
    it("should return 'user' as a valid username", function (done) {
        var userManager = new UserManager();
        assert(userManager.isValidUserName('user'), 1);
        done();
    });
    
    it("should not add an existing user", function (done) {
        var userManager = new UserManager();
        userManager.addUser('test','password', function(err, gid) {
            assert.ifError(!err);
            done();
        });
    });
    
    it("should add newuser", function (done) {
        var userManager = new UserManager();
        var result = userManager.addUser('newuser','password', function(err, user) {
            assert.ifError(err);
            done();
        });
    });
    
    it("should getSessionId", function (done) {
        var userManager = new UserManager();
        var result = userManager.getSessionId('newuser','password', function(err, session) {
            assert.ifError(err);
            done();
        });
    });
    
    it("should change the user's password", function (done) {
        var userManager = new UserManager();
        var result = userManager.changePassword('newuser', 'newPassword', function(err) {
            assert.ifError(err);
            done();
        });
    });
    
    it("should delete newuser", function (done) {
        var userManager = new UserManager();
        var result = userManager.deleteUser('newuser', function(err, user) {
            assert.ifError(err);
            assert(user, 'newuser');
            done();
        });
    });
    
    
});