/**
 * Trainer-kit version names. Version 1 is the original kit and is always the "Standard version"; later versions
 * (made by "Make a copy") can be given their own name, else they're "Version n". Takes a version ({ no, name }).
 */
export const versionName = (v) => (v?.no === 1 ? 'Standard version' : v?.name || `Version ${v?.no}`);
/** The same name mid-sentence: "copied from the Standard version" / "copied from version 3" / "copied from Pilot batch" */
export const versionNameLower = (v) => (v?.no === 1 ? 'the Standard version' : v?.name || `version ${v?.no}`);
