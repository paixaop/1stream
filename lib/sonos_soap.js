'use strict';
const config = require('../config.js');
var l10n = require('./translate');
var UserManager = require('./user_manager');
var RatingsManager = require('./ratings_manager');
var FavoriteManager = require('./favorite_manager');
const Services = require('./services');
var Logger = require('./logger');
var logger = new Logger('SonosSoap');
var Promise = require('bluebird');

module.exports = function SonosSoap(server) {
    var self = this;
    
    self.server = server;
    
    self.userManager = new UserManager();
    self.ratingsManager = new RatingsManager();
    self.favoriteManager = new FavoriteManager();
    
    self.services = new Services();
    
    self.getSessionId = function(args, next) {
        logMsg(0,"getSessionId: username=" + args.username);
        self.userManager.getSessionId(args.username, args.password, function(err, sessionId) {
            if(err) {
                self.server.soapError('Server.LoginUnauthorized',
                    l10n("MSG_SOAPFAULT_LOGIN_UNAUTHORIZED"));
            }
            if (!sessionId) {
                throw self.server.soapError('Client.LoginUnauthorized', l10n('MSG_SOAPFAULT_LOGIN_UNAUTHORIZED'));
            }
               
            logMsg(0,"getSessionId:  sid=" + sessionId);
        
            next({
                getSessionIdResult: sessionId
            });
        });
    };
    
    self.getMetadata = function(args, next) {
        logger.args('getMetadata', args);
        
        self.services.getMetadata(args).then(function(data) {
            if( !data ) {
                throw self.server.soapError('Server.ItemNotFound',
                        l10n("MSG_SOAPFAULT_ITEM_NOT_FOUND") + ': ' + args.id);
            }
            
            logger.debug('All services returned their meta data');
            var result = {};
            result.index = 0;
            result.total = data.length;
            result.count = data.length;
            result.mediaCollection = data;
            return next(null, { getMetadataResult: result });
        })
        .catch(function(err) {
            if(err) {
                self.server.soapError('Server.BadMetaData',
                            l10n("MSG_SOAPFAULT_SERVICE_ERROR") + ':' + err.message);
            }
        });
    };
    
    self.search = function(args, next) {
        logger.args('search', args);
        self.services.search(args).then(function(data) {
            if( !data ) {
                throw self.server.soapError('Server.ItemNotFound',
                        l10n("MSG_SOAPFAULT_ITEM_NOT_FOUND") + ': ' + args.id);
            }
            
            logger.debug('All services returned their search data');
            var result = {};
            result.index = 0;
            result.total = data.length;
            result.count = data.length;
            result.mediaCollection = data;
            return next(null, { getMetadataResult: result });
        })
        .catch(function(err) {
            if(err) {
                self.server.soapError('Server.BadMetaData',
                            l10n("MSG_SOAPFAULT_SERVICE_ERROR") + ':' + err.message);
            }
        });
    };
    
    self.getMediaMetadata = function(args) {
        logger.args('getMediaMetadata', args);
    };
    
    self.getMediaURI = function(args, next) {
        logger.args('getMediaURI', args);
        next({
            getMediaURIResult: self.server.getMediaURL() + 'music.mp3'
        });
    };
    
    self.getLastUpdate = function(args, next) {
        logger.args('getLastUpdate', args);
        
        var favTime = +new Date() -  100000;//self.favoriteManager.getUpdateTime();
        var rateTime = +new Date() -  100000;//self.ratingsManager.getUpdateTime();
        var result = { };
        if( favTime > rateTime ) {
            result.favorite = favTime;
        }
        else {
            result.favorites = rateTime;
        }
        result.pollInterval = 60;
        
        // TODO: this should change with the service
        result.catalog = +new Date() -  100000; //self.favoriteManager.getUpdateTime();
        
        logMsg(0,"FavTime: " + result.favorites + " CatalogTime: " + result.catalog + " PollInterval: " + result.pollInterval);
        
        next({ getLastUpdateResult: result });
    };
    
    self.getExtendedMetadata = function(args) {
        logger.args('getExtendedMetadata', args);
    };
    
    self.getExtendedMetadataText = function(args) {
        logger.args('getExtendedMetadataText', args);
    };
    
    self.getDeviceLinkCode = function(args) {
        logger.args('getDeviceLinkCode', args);
    };
    
    self.getDeviceAuthToken = function(args) {
        logger.args('getDeviceLinkCode', args);
    };
    
    self.createContainer = function(args) {
        logger.args('createContainer', args);
    };
    
    self.deleteContainer = function(args) {
        logger.args('deleteContainer', args);
    };
    
    self.renameContainer = function(args) {
        logger.args('renameContainer', args);
    };

    self.addToContainer = function(args) {
        logger.args('addToContainer', args);
    };
    
    self.reorderContainer = function(args) {
        logger.args('reorderContainer', args);
    };
    
    self.removeFromContainer = function(args) {
        logger.args('removeFromContainer', args);
    };
    
    self.createItem = function(args) {
        logger.args('createItem', args);
    };
    
    self.deleteItem = function(args) {
        logger.args('deleteItem', args);
    };
    
    self.getScrollIndices = function(args) {
        logger.args('getScrollIndices', args);
    };
    
    self.rateItem = function(args) {
        logger.args('rateItem', args);
    };
    
    self.setPlayedSeconds = function(args) {
        logger.args('setPlayedSeconds', args);
    };
    
    self.reportAccountAction = function(args) {
        logger.args('reportAccountAction', args);
    };
    
    self.reportPlaySeconds = function(args) {
        logger.args('reportPlaySeconds', args);
    };
    
    self.reportPlayStatus = function(args) {
        logger.args('reportPlayStatus', args);
    };
    
    self.reportStatus = function(args) {
        logger.args('reportStatus', args);
    };
};

function getId(idStr) {
    var arr = idStr.split(':');
    return { prefix: arr[0].toUpperCase(), id: arr[1] };
}


function getMD_SEARCH(args) {
    var result = {};
    result.index = 0;

    // This media collection is the root browse menu.
    var rootMenu = [
        {
            itemType: 'search',
            id: 'SART',
            title: l10n("MSG_ARTISTS")
        },
        {
            itemType: 'search',
            id: 'SALB',
            title: l10n("MSG_ALBUMS")
        },
        {
            itemType: 'search',
            id: 'STRK',
            title: l10n("MSG_TRACKS")
        }
    ];
    
    result.total = rootMenu.length;
    result.count = rootMenu.length;
    result.mediaCollection = rootMenu;
    return  result;
}

function getMD_CATALOG(args) {
    var result = {};
    result.index = 0;

    // This media collection is the root browse menu.
    var rootMenu = [
        {
            itemType: 'collection',
            id: 'CATALOG_ARTISTS',
            title: l10n("MSG_ARTISTS")
        },
        {
            itemType: 'collection',
            id: 'CATALOG_ALBUMS',
            title: l10n("MSG_ALBUMS")
        },
        {
            itemType: 'collection',
            id: 'CATALOG_TRACKS',
            title: l10n("MSG_TRACKS"),
            canEmumerate: true,
            canPlay: true
        }
    ];
    
    result.total = rootMenu.length;
    result.count = rootMenu.length;
    result.mediaCollection = rootMenu;
    return result;
}

function getMD_CATALOG_ARTISTS(args) {
    artists = catalog.searchArtist("",args.index,args.count);
    return "mcFromArtists(artists);"
}

function getMD_CATALOG_ALBUMS(args) {
    albums = catalog.searchAlbum("",args.index,args.count);
    return "mcFromAlbums(albums);"
}

function getMD_CATALOG_TRACKS(args) {
    tracks = catalog.searchTrack("",args.index,args.count);
    return "mmdFromTracks($tracks);"
}

function logMsg(level, msg) {
    if (level <= config.logLevel) {
        console.log(msg);
    }
}