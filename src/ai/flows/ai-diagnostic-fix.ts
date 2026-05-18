'use server';
/**
 * @fileOverview An AI diagnostic tool that analyzes runtime logs and terminal state to suggest code fixes.
 *
 * - aiDiagnosticFix - A function that handles the AI-driven diagnostic and fix suggestion process.
 * - AiDiagnosticFixInput - The input type for the aiDiagnosticFix function.
 * - AiDiagnosticFixOutput - The return type for the aiDiagnosticFix function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiDiagnosticFixInputSchema = z.object({
  runtimeLogs: z
    .string()
    .describe('Concatenated stdout and stderr logs from the runtime process.'),
  terminalState: z
    .string()
    .describe('The current visible state of the terminal, including recent outputs and prompts.'),
  codeContext: z
    .string()
    .optional()
    .describe('Relevant code snippets or file content related to the error, if available.'),
});
export type AiDiagnosticFixInput = z.infer<typeof AiDiagnosticFixInputSchema>;

const AiDiagnosticFixOutputSchema = z.object({
  hasError: z
    .boolean()
    .describe('True if an error or issue was detected, false otherwise.'),
  errorMessage: z
    .string()
    .optional()
    .describe('A brief summary of the error or issue found.'),
  suggestedFix: z
    .string()
    .describe('A detailed suggestion for fixing the detected issue, including code examples if applicable.'),
  confidenceScore: z
    .number()
    .min(0)
    .max(1)
    .describe('A confidence score (0-1) for the suggested fix.'),
});
export type AiDiagnosticFixOutput = z.infer<typeof AiDiagnosticFixOutputSchema>;

export async function aiDiagnosticFix(
  input: AiDiagnosticFixInput
): Promise<AiDiagnosticFixOutput> {
  return aiDiagnosticFixFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiDiagnosticFixPrompt',
  input: {schema: AiDiagnosticFixInputSchema},
  output: {schema: AiDiagnosticFixOutputSchema},
  prompt: `You are an expert software engineer and a diagnostic AI tool for a development environment. Your task is to analyze runtime logs and the current terminal state to identify issues and propose precise code fixes.

Analyze the following information:

Runtime Logs:
{{runtimeLogs}}

Terminal State:
{{terminalState}}

{{#if codeContext}}
Relevant Code Context:
{{codeContext}}
{{/if}}

Based on this analysis, determine if an error or issue exists. If so, provide a clear, actionable suggested fix. Your output MUST be a JSON object conforming to the specified schema, including 'hasError', 'errorMessage', 'suggestedFix', and 'confidenceScore'. Pay close attention to error messages, stack traces, and any indicators of misconfiguration or incorrect code.

If no clear error is detected, set 'hasError' to false, 'errorMessage' to an empty string, and 'suggestedFix' to 'No immediate issues detected based on the provided logs and terminal state.'`,
});

const aiDiagnosticFixFlow = ai.defineFlow(
  {
    name: 'aiDiagnosticFixFlow',
    inputSchema: AiDiagnosticFixInputSchema,
    outputSchema: AiDiagnosticFixOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
