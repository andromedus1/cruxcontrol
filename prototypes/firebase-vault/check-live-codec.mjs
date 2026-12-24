import { compareLiveCodec } from './codec-identity.mjs';

const result = await compareLiveCodec();
console.log('Vault library codec', result);
if (result.status !== 'match') process.exitCode = 1;
