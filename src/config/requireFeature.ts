import { features, type Feature } from './features';

/** Call at the top of a page/layout. Throws when the feature is disabled. */
export function requireFeature(feature: Feature): void {
    if (!features[feature]) {
        throw new Error(`Feature ${feature} is disabled.`);
    }
}

