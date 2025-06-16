//const youtube = require("youtube-api");
//var YouTube = require('youtube-node');
var Promise = require("bluebird");
Promise.promisifyAll(require("youtube-node"));

const config = require('./config');
const util = require('util');

/*
youtube.authenticate({
    type: "key",
    key: config.youtubeToken
});
*/


function searchChannel(query, channelId, maxResults, callback) {
    var youtube = new YouTubeAsync();
    youtube.setKey(config.services.youtube.authToken);
    var validate = youtube.validate();

    if (validate !== null) {
        return callback(validate);
    }
  
    youtube.clearParts();
    youtube.addPart('snippet');
    youtube.addParam('part', youtube.getParts());
    youtube.addParam('q', query);
    youtube.addParam('channelId', channelId);
    youtube.addParam('maxResults', maxResults);
    youtube.request(youtube.getUrl('search'), callback);
};

function channel(channelId, callback) {
    var youtube = new YouTube();
    youtube.setKey(config.services.youtube.authToken);
    var validate = youtube.validate();

    if (validate !== null) {
        callback(validate);
    }
    else {
        youtube.clearParts();
        youtube.addPart('snippet');
        youtube.addPart('contentDetails');
        
        youtube.addParam('part', youtube.getParts());
        youtube.addParam('id', channelId);
        //youtube.addParam('maxResults', maxResults);
        youtube.request(youtube.getUrl('channels'), callback);
    }
};


function getChannelSections(channelId, language, maxResults, callback) {
    var youtube = new YouTube();
    youtube.setKey(config.services.youtube.authToken);
    var validate = youtube.validate();

    if (validate !== null) {
        return callback(validate);
    }
  
    youtube.clearParts();
    youtube.addPart('snippet');
    youtube.addPart('contentDetails');
    
    youtube.addParam('part', youtube.getParts());
    youtube.addParam('hl', language);
    youtube.addParam('channelId', channelId);
    //youtube.addParam('maxResults', maxResults);
    youtube.request(youtube.getUrl('channelSections'), callback);
};


function getPlayListInfo(playListId, language, maxResults, callback) {
    var youtube = new YouTube();
    youtube.setKey(config.services.youtube.authToken);
    var validate = youtube.validate();

    if (validate !== null) {
          callback(validate);
    }
    else {
        youtube.clearParts();
        youtube.addPart('snippet');
        youtube.addPart('contentDetails');
        
        youtube.addParam('part', youtube.getParts());
        //youtube.addParam('hl', language);
        youtube.addParam('id', playListId);
        //youtube.addParam('maxResults', maxResults);
        youtube.request(youtube.getUrl('playlists'), callback);
    }
};

function getPlayList(plId, next) {
    getPlayListInfo(plId, 'en_us', 10, function(err, data) {
        
        if (err) {
            throw new Error(err.message);
        }
        
        if( !data || !data.items[0]) {
            return next(new Error('not found'));
        }
        var snippet = data.items[0].snippet;
        var content = data.items[0].contentDetails;
        
        next(null, {
            title: snippet.title,
            thumbnail: snippet.thumbnails.default.url,
            itemCount: content.itemCount
        });
    });
}

// Get YouTube Channel information, like title, thumbnails, etc    
function getChannelInfo(channelId, next) {
    var youtube = new YouTube();
    youtube.setKey(config.services.youtube.authToken);
    var validate = youtube.validate();
    
    if (validate !== null) {
        return callback(validate);
    }
    youtube.clearParts();
    youtube.addPart('snippet');
    youtube.addPart('contentDetails');
    
    youtube.addParam('part', youtube.getParts());
    youtube.addParam('id', channelId);
    
    youtube.request(youtube.getUrl('channels'), function(err, result) {
        if (err) {
            return next(err);
        }
        
        if( result && result.items ) {
            /*
            console.log('Channel: ' + result.items[0].snippet.title +
                        " : " + result.items[0].snippet.description +
                        " - thunbnail: " + result.items[0].snippet.thumbnails.default.url);
            */
            return next(null, {
                id: channelId,
                title: result.items[0].snippet.title,
                description: result.items[0].snippet.description,
                thumb: result.items[0].snippet.thumbnails.default.url
            });
        
        }
    });
};

// thumbnail
//<img alt="" src="https://i.ytimg.com/vi/hT_nvWreIhg/hqdefault.jpg?custom=true&amp;w=120&amp;h=90&amp;jpg444=true&amp;jpgq=90&amp;sp=68&amp;sigh=UolWYNiUlu7LsRsYnK5YOs1_gyI" aria-hidden="true" width="72">


buildCatalog(channelInfo, function(err, data) {
    if(err)  {
         throw err;
    }
   
    console.log(JSON.stringify(data, null, 2));
});


getChannelInfo('UCqNYgtpjETSdQe1_nChFFEw', function(err, data) {
    if(err)  {
         throw err;
    }
   
    console.log(JSON.stringify(data, null, 2));
});

searchChannelSections(channelInfo, 'en_us',5, function(err, result) {
    var self = {};
    
    if (err) {
      throw err;
    }
    
    catalog = { };
    playLists = { };
    channels = { };
    
    for (var item in result.items) {
        var it = result.items[item].snippet;
        var content = result.items[item].contentDetails;
        
        // Do we have a content object
        if( content ) {
            
            if( it.title ) {
                if( !catalog[it.title] ) {
                    catalog[it.title]= { };
                }
            }
        
            
        }
        
            
            for(var type in content) {
                
                for( var value in content[type] ) {
                    var ci = content[type][value];
                    
                    if(!ci) continue;
                    
                    // Get playlist info only if we don't have it yet
                    if( !catalog[it.title][ci] ) {
                        catalog[it.title][ci] = { };
                        
                        //console.log('Type: ' + it.type);
                        if( type !== 'channels') {
                            console.log(it.type + ' - ' + ci + ' we have a play list. Let\'s get it');
                            getPlayListInfo(ci, 'en_us', 10, function(err, data) {
                                if (err) {
                                    throw err;
                                }
                                
                                if( !data || !data.items || !data.items[0]) {
                                    return;
                                }
                                console.log(it.title + ' - ' + data.items[0].snippet.title);
                                catalog[it.title][ci] = {
                                    title: data.items[0].snippet.title,
                                    thumbnail: data.items[0].snippet.thumbnails.default.url,
                                    itemCount: data.items[0].contentDetails.itemCount
                                };
                            });
                        }
                        else {
                            console.log(it.type + ' - ' + ci + ' we have a play list. Let\'s get it');
                            getChannelInfo(ci, function(err, data) {
                                if (err) {
                                    throw err;
                                }
                                
                                if( !data || !data.items ) {
                                    return;
                                }
                                console.log(it.title + ' - ' + data.items[0].snippet.title);
                                catalog[it.title][it.type][ci] = {
                                    title: data.items[0].snippet.title,
                                    thumbnail: data.items[0].snippet.thumbnails.default.url,
                                    itemCount: data.items[0].contentDetails.itemCount
                                };
                            });
                        }
                    }
                }
            }
        }
    }
});

/*
 * itemId
 * service
 * type
 * timestamp
 * data
 * parent Id
 */