'use server';

// Export Server Action wrapper for front-end component
import { generateMacroScenario } from '@/ai/flows/generate-macro-scenario';
import type { MacroScenarioInput, MacroScenarioOutput } from '@/lib/types';

export async function runMacroScenarioAction(input: MacroScenarioInput): Promise<MacroScenarioOutput> {
  return await generateMacroScenario(input);
}
