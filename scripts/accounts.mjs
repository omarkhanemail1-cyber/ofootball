import {createServer} from 'node:http';
import {accounts} from '../src/online/accounts.mjs';
import {rosterPhrases} from '../src/online/roster.mjs';
const env=process.env;
const handler=accounts({
 origin:env.OF_ORIGIN,secret:env.OF_SESSION_SECRET,
 phrases:rosterPhrases(env.OF_MATCH_ROSTER),
 clients:{
  facebook:{id:env.FACEBOOK_APP_ID,secret:env.FACEBOOK_APP_SECRET},
  instagram:{id:env.INSTAGRAM_APP_ID,secret:env.INSTAGRAM_APP_SECRET},
  google:{id:env.GOOGLE_CLIENT_ID,secret:env.GOOGLE_CLIENT_SECRET},
  apple:{id:env.APPLE_SERVICE_ID,secret:env.APPLE_CLIENT_SECRET}
 }
});
// Without a trusted roster, both messaging routes stay closed.
createServer(handler).listen(Number(env.PORT||8091),'127.0.0.1');
