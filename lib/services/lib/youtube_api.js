'use strict';
var Logger = require('../../logger');
var logger = new Logger('YOUTUBE API');

const config = require('../../../config.js');
var Promise = require("bluebird");
var youtube = require("youtube-api");

Promise.config({
    longStackTraces: true,
    warnings: true
});

youtube.channelSections.listAsync = Promise.promisify(youtube.channelSections.list);
youtube.channels.listAsync = Promise.promisify(youtube.channels.list);
youtube.playlists.listAsync = Promise.promisify(youtube.playlists.list);

module.exports = function YouTubeAPI(youtubeConfig) {
    var self = this;
    self.config = config;
    
    youtube.authenticate({
        type: "key",
        key: config.services.youtube.authToken
    });
    
    self.getChannelInfo = function(channelId) {
        //logger.debug('getChannelInfo(' + channelId + ')');
        return youtube.channels.listAsync( {
            part: 'snippet,contentDetails',
            id: channelId
        }).then(function(result) {
            if( result && result.items && result.items[0]) {
                
                return {
                    id: channelId,
                    title: result.items[0].snippet.title,
                    description: result.items[0].snippet.description,
                    thumb: result.items[0].snippet.thumbnails.default.url,
                    type: 'channel'
                };
                
            }
            //throw new Error('not found');
            return {};
        });
    };
    
    self.getPlayListInfo = function(playListId) {
        //logger.debug('getPlayListInfo(' + playListId + ')');
        return youtube.playlists.listAsync( {
            part: 'snippet,contentDetails',
            id: playListId
        }).then(function(result) {
            if( result && result.items && result.items[0]) {
                
                return {
                    id: playListId,
                    title: result.items[0].snippet.title,
                    description: result.items[0].snippet.description,
                    thumb: result.items[0].snippet.thumbnails.default.url,
                    type: 'playlist'
                };
                
            }
            //throw new Error('not found');
            return { };
        });
    };
    
    self.getChannelSections = function(channelId) {
        logger.debug('getChannelSections(' + channelId + ')');
        return youtube.channelSections.listAsync( {
            part: 'snippet,contentDetails',
            channelId: channelId,
            hl: 'en_us'
        }).then(function(result) {
            if( result && result.items ) {
                
                return result.items;
                
            }
            throw new Error('not found');
        });
    }
    
    self.parseChannelSections = function(items) {
        logger.debug('parseChannelSections called with ' + items.length + ' items');
        var catalog = { };
        catalog.sections = { };
        catalog.playLists = { };
        catalog.channels ={ };
        var listOfPromises = new Array();
        
        for(var i in items) {
            var snip = items[i].snippet;
            var content = items[i].contentDetails;
            
            // Some sections do not have titles only content details
            if( snip.title ) {
                catalog.sections[snip.title] = new Array();   
            }
            
            for(var type in content) {
                
                for(var item in content[type]) {
                    var value = content[type][item];
                    
                    // Push the playlist or channel into the section
                    if( snip.title ) {
                        catalog.sections[snip.title].push(value);
                    }
                    
                    if( type === 'playlists' ) {
                        
                        // If we don't have this playlist lets get it's info
                        if( !catalog.playLists[value] ) {
                            
                            // Create the hash so we don't call the API on this
                            // item again while waiting for the info
                            catalog.playLists[value] = 1;
                            
                            listOfPromises.push(self.getPlayListInfo(value));
                            
                        }
                    }
                    else if( type === 'channels' ) {
                        
                        if( !catalog.channels[value] ) {
                            catalog.channels[value] = 1;
                            listOfPromises.push(self.getChannelInfo(value));
                        }
                    }
                    else {
                        console.log('Unkown type');   
                    }
                }
            }
        }
        
        return Promise.all(listOfPromises).then(function(results) {
            
            for(var i=0; i< results.length; i++) {
                
                if( !results[i] || !results[i].type) continue;
                
                if( results[i].type === 'playlist' ) {
                    
                    catalog.playLists[results[i].id] = results[i];
                }
                else if( results[i].type === 'channel' ) {
                    catalog.channels[results[i].id] = results[i];
                }
            }
            return catalog;
        });
    }
};