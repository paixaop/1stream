'use strict';

var l10n = require('../translate');
var Logger = require('../logger');
var logger = new Logger('FAVORITES Service');

const config = require('../../config.js');

module.exports = function FavoritesService(serviceConf) {
    var self = this;
  
    self.config = serviceConf;
    
    self.getMetadataROOT = function(args) {
        logger.args('getMetadataROOT', args);
        
        return {
            itemType: 'favorites',
            id: 'FAVORITES/FAVS',
            title: l10n("MSG_BROWSE_FAVORITES"),
            canAddToFavorites: false
        };
    };
    
    self.getMetadataFAVS = function(args) {
        logger.args('getMetadataFAVS', args);
        var result = {};
        result.index = 0;
    
        // This media collection is the root browse menu.
        var rootMenu = [
            {
                itemType: 'collection',
                id: 'FAV_ARTISTS',
                title: l10n("MSG_ARTISTS")
            },
            {
                itemType: 'collection',
                id: 'FAV_ALBUMS',
                title: l10n("MSG_ALBUMS")
            },
            {
                itemType: 'collection',
                id: 'FAV_TRACKS',
                title: l10n("MSG_TRACKS"),
                canEmumerate: true,
                canPlay: true
            }
        ];
        return rootMenu;
    };
    
    self.inits = function() {
        logger.log('Initializing');
        return true;
    }
};