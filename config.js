module.exports = {
    //serverName : '10.153.0.105',
    serverPort : 3000,
    soapBaseURI: '/1stream',   // MUST have a trailing '/' or it wont work!!!
    soapWSDL: 'Sonos.wsdl',
    logLevel: 'debug',
    logFile: '1stream.log',
    
    pwSalt: 'YouShoulChangeThisInProduction!!',
    pwIterations: 1000,
    pwLength: 32,
    defaultLocale: 'en_us',
    sessionExpiration: 60, // minutes
    
    userManagerDb: './database/users.sqlite',
    ratingsManagerDb: './database/ratings.sqlite',
    favoritesManagerDb: './database/favorites.sqlite',
    cacheDb: './database/cache.sqlite',
    cacheAging: 60,  // minutes
    
    // Streaming Service Configuration
    services: {
        youtube: {
            require: 'youtube',
            authToken: 'AIzaSyDmVkC4o-Is_o1PdKlqsl7F3Sm5zIL7hcE',
            rootChannel: 'UC-9-kyTW8ZkZNDHQJ6FgpwQ'
        },
        
        favorites: {
            require: 'favorites',  
        }
    }
};