import {createServer} from 'node:http';
import {accounts} from '../src/online/accounts.mjs';
const env=process.env;
const handler=accounts({
 origin:env.OF_ORIGIN,secret:env.OF_SESSION_SECRET,
 clients:{
  google:{id:env.GOOGLE_CLIENT_ID,secret:env.GOOGLE_CLIENT_SECRET},
  apple:{id:env.APPLE_SERVICE_ID,secret:env.APPLE_CLIENT_SECRET}
 }
});
// No verified multiplayer pairings yet. All chat routes remain closed.
createServer(handler).listen(Number(env.PORT||8091),'127.0.0.1');
