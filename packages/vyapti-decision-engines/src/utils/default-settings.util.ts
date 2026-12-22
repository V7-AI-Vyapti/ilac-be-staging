import type {
    ConfigurationKind,
    EngineConfigurationSettings,
} from '../types/engine.types.js';

function defaultEngineConfigurationSettings(
    kind: ConfigurationKind,
    incoming?: Partial<EngineConfigurationSettings>,
): EngineConfigurationSettings {
    return {
        valueOrder: incoming?.valueOrder ?? ['Mon', 'Tue', 'Wed'],
        ownerLimitPerValue: incoming?.ownerLimitPerValue ?? 1,
        heuristicMode:
            incoming?.heuristicMode ??
            (kind === 'search' ? 'levelClimb' : 'explicit'),
        compare: incoming?.compare ?? kind === 'search',
    };
}

export { defaultEngineConfigurationSettings };
