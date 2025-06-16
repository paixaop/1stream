// Register services
'use strict';

var Promise = require('bluebird');
const config = require('../config.js');

var Logger = require('./logger');
var logger = new Logger('Services');

module.exports = function Services() {
    var self = this;
    
    self.servicesRegister = {};
    self.services = {};
    self.registeredServices = 0;
    
    self.registerServices = function() {
        logger.info('Registering Services:');
        var promises = new Array();
        for( var name in config.services ) {
            var serviceConf = config.services[name];
            if( !serviceConf.require ) {
                throw new Error('The "require" field is mandatory in a service definition');
            }
            
            var serviceName = name.toUpperCase();
            self.servicesRegister[serviceName] = require('./services/' + serviceConf.require);
            self.services[serviceName] = new self.servicesRegister[serviceName](serviceConf);
            logger.info(serviceName + ' registered.');
            
            if(typeof self.services[serviceName].init !== 'function') {
                logger.debug(serviceName + ' does not have an init() function definition skip initialization');
                continue;
            }
            
            promises.push(self.services[serviceName].init());
        }
        
        logger.info('Initializing Services');
        return Promise.all(promises)
        .then(function(results) {
           logger.info('All services initialized'); 
        })
        .catch(function(err) {
            logger.error(err.message);
            process.exit(1);
        });
    };
    
    self.parseId = function(idStr) {
        var arr = idStr.split(':');
        
        var prefixArr = arr[0].toUpperCase().split('/');
        if( prefixArr.length > 1) {
            return { service: prefixArr[0], prefix: prefixArr[1], id: arr[1] };
        }
        
        return { service: null, prefix: arr[0].toUpperCase(), id: arr[1] };
    }

    self.getMetadata = function(args) {
        logger.args('getMetadata', args);
        var p = self.parseId(args.id);
        
        logger.debug("parseId - Service: " + p.service + ", Prefix: " + p.prefix + ", Id: " + p.id);
        
        args.service = p.service;
        args.prefix = p.prefix;
        args.id = p.id;
        
        var func = 'getMetadata' + p.prefix;
        
        var promises = new Array();
        
        if( p.service ) {
            if( typeof self.services[p.service][func] === 'function' ) {
                logger.debug(p.service + 'Service calling ' + func);
                promises.push(self.services[p.service][func](args));
            }
            else {
                logger.debug(s + ' does not have a ' + func + ' function definition skipping');
                // FIX: There might be a bug here because we don't return a promise in this case
                return;
            }
        }
        else {
            logger.debug('No particular service specified so calling all registered services');
            
            for(var s in self.services) {
                
                if( typeof self.services[s][func] !== 'function' ) {
                    logger.debug(s + ' does not have a ' + func + ' function definition skipping');
                    continue;
                }

                promises.push(self.services[s][func](args));
            }
        }
        
        return Promise.all(promises)
        .then(function(results) {
            logger.debug('All services responded');
            return results;
        })
        .catch(function(err) {
            logger.debug('Error: ' + err.message);
        });
    };
    
    self.search = function(args) {
        logger.args('search', args);
        
        var func = 'search';
        
        var promises = new Array();
        
    
        logger.debug('Searching all registered services');
        
        for(var s in self.services) {
            
            if( typeof self.services[s][func] !== 'function' ) {
                logger.debug(s + ' does not have a ' + func + ' function definition skipping');
                continue;
            }
            
            promises.push(self.services[s][func](args));
        }
        
        return Promise.all(promises)
        .then(function(results) {
            logger.debug('Search Complete for all services');
            return results;
        });
    };
    
    self.getMD_ROOT = function(next) {
        var root = new Array();
        var countServicesResponded = 0;
        
        logger.debug('Services getMD_ROOT called');
        for(var s in self.services) {
            self.services[s].getMD_ROOT(function(err, result) {
                if(err) {
                    return  next(err);   
                }
                
                if( result ) {
                    root.push(result);  
                }
                
                countServicesResponded += 1;
                logger.debug(s +'Service getMD_ROOT() returned. Service ' + countServicesResponded + '/' + self.registeredServices);
                if( countServicesResponded === self.registeredServices ) {
                    logger.debug('All services getMD_ROOT() returned. Service ' + countServicesResponded + '/' + self.registeredServices);
                    return next(null, root);
                }
            });   
        }
    };
    
    self.registerServices();
}
