var soap = require('soap');
var url = 'http://10.153.0.114:3000/1stream?wsdl';
var args = { username: 'user', password: 'password' };
  
soap.createClient(url, function(err, client) {
    console.log('Soap client created');
    console.log('Soap request sent');
    console.log(client.describe());
    client.getSessionId(args, function(err, result, raw, soapHeader) {
        if(err) {
            console.log('Error: ' + err);
        }
        console.log(result);
        
    });
});
