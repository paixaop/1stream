'use strict';
var Logger = require('../logger');
var logger = new Logger('YOUTUBE Service');

var l10n = require('../translate');

const config = require('../../config.js');
const YouTubeAPI = require('./lib/youtube_api');
var Promise = require("bluebird");

module.exports = function YouTubeService(serviceConf) {
    var self = this;
  
    self.config = serviceConf;
    self.youtube = new YouTubeAPI(serviceConf);
    self.catalog = { };
    
    self.getMetadataROOT = function(args, next) {
        logger.args('getMetadataROOT', args);
        
        return self.youtube.getChannelInfo(self.config.rootChannel).then(function(channel) {
            logger.debug(JSON.stringify(channel,null,2));
            return {
                itemType: 'collection',
                id: 'YOUTUBE/MUSIC',
                title: channel.title,
                albumArtURI: channel.thumb,
                canAddToFavorites: false
            };
        });
    };

    self.getMetadataMUSIC = function(args, next) {
        logger.debug("getMetadataMUSIC");
        
        next(null);
    };
    self.getMetadataSEARCH = function(args) {
        logger.args('getMetadataSEARCH',args);
        return [
            {
               id: 'artists',
               itemType: 'search',
               title: 'Artists'
            },
            {
               id: 'albums',
               itemType: 'search',
               title: 'Albums'
            },
            {
               id: 'tracks',
               itemType: 'search',
               title: 'Tracks'
            },
            {
               id: 'playlists',
               itemType: 'search',
               title: 'Playlists'
            },
            {
               id: 'genres',
               itemType: 'search',
               title: 'Genres'
            },
            {
               id: 'people',
               itemType: 'search',
               title: 'People'
            }
        ];
    };
    
    self.search = function(args) {
        logger.args('search', args);
        return {};
    }
    
    self.inits = function() {
        logger.info('Initializing Catalog from YouTube.');
        logger.info('Get Channel Sections');
        
        return self.youtube.getChannelSections(self.config.rootChannel)
        .then(self.youtube.parseChannelSections)
        .then(function(catalog) {
            logger.info('Catalog initialized');
            self.catalog = catalog;
            return true;
        })
        .catch(function(err) {
            logger.debug('Initialization error: ' + err.message);  
        });  
    };
};